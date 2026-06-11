'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HelpCircle, Loader2 } from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import ProgressBar from '@/components/kiosk/ProgressBar';
import QuestionCard from '@/components/kiosk/QuestionCard';
import { getQuestionsByCategory } from '@/lib/data/questions';
import { Question } from '@/lib/types/question';
import { generateRecommendation } from '@/lib/engine/recommendation-engine';
import { saveRecommendation } from '@/lib/session';
import { logSession } from '@/lib/analytics';
import { saveSession } from '@/lib/persistence';
import { loadInventory } from '@/lib/inventory';
import { SYMPTOM_QUESTION_IDS } from '@/lib/data/rules';
import { useT } from '@/lib/i18n/LanguageProvider';
import type { ClarificationResult } from '@/lib/ai/clarification';

/** Render any answer value as a short readable string for the clarification agent. */
function formatAnswer(value: string | string[] | number | undefined): string {
  if (value === undefined) return '(no answer)';
  if (Array.isArray(value)) return value.join(', ');
  return String(value);
}

export default function QuestionnairePage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useT();
  const category = params.category as string;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string | string[] | number>>({});
  const [isLoading, setIsLoading] = useState(true);
  // Clarification Agent: a one-time, non-blocking follow-up question shown before
  // the engine runs if answers look vague/contradictory. Never loops, never blocks.
  const [clarification, setClarification] = useState<string | null>(null);
  const [clarifying, setClarifying] = useState(false);
  const [clarificationAsked, setClarificationAsked] = useState(false);
  // When this consultation began — persisted alongside the result so the
  // analytics dashboard can report session timestamps and duration. Set on
  // mount (not at render) to keep the render pure.
  const startedAtRef = useRef<number>(0);

  // Load questions on mount
  useEffect(() => {
    startedAtRef.current = Date.now();
    const loadedQuestions = getQuestionsByCategory(category);
    if (loadedQuestions.length === 0) {
      // Invalid category, redirect back
      router.push('/kiosk/categories');
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestions(loadedQuestions);
    setIsLoading(false);
  }, [category, router]);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  // Check if current question is answered
  const isCurrentQuestionAnswered = () => {
    const answer = responses[currentQuestion?.id];
    if (answer === undefined || answer === '') return false;
    if (Array.isArray(answer) && answer.length === 0) return false;
    return true;
  };

  const handleAnswerChange = (value: string | string[] | number) => {
    if (!currentQuestion) return;
    setResponses((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  // Run the rule-based engine and route to the result. The engine remains the
  // single source of truth — the clarification step never alters its input.
  const runEngineAndNavigate = () => {
    // Run the rule-based engine against the kiosk's live inventory so that
    // admin stock changes are reflected in recommendations.
    const recommendation = generateRecommendation(category, responses, loadInventory());
    // Privacy-safe analytics: chief-complaint symptoms + outcome, never PHI.
    const symptoms = SYMPTOM_QUESTION_IDS.flatMap((id) => {
      const answer = responses[id];
      return Array.isArray(answer) ? answer.map(String) : [];
    }).filter((s) => s !== 'None of the above');
    saveRecommendation(category, recommendation, symptoms);
    logSession(category, recommendation, symptoms);
    // Phase 10: persist the full operational record (answers, result,
    // escalation reason, timestamps) for the analytics dashboard.
    saveSession({
      category,
      questions,
      responses,
      recommendation,
      symptoms,
      startedAt: startedAtRef.current,
    });
    if (recommendation.status === 'escalate') {
      router.push('/kiosk/escalation');
    } else {
      router.push('/kiosk/results');
    }
  };

  // Ask the Clarification Agent once, before finishing. Returns a follow-up
  // question or null. Any failure resolves to null (proceed) — never blocks.
  const checkClarification = async (): Promise<string | null> => {
    setClarifying(true);
    try {
      const answers = questions
        .filter((q) => responses[q.id] !== undefined)
        .map((q) => ({ question: q.text, answer: formatAnswer(responses[q.id]) }));
      const res = await fetch('/api/clarify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, answers }),
      });
      const data = res.ok ? ((await res.json()) as ClarificationResult) : null;
      return data?.question ?? null;
    } catch {
      return null;
    } finally {
      setClarifying(false);
      setClarificationAsked(true);
    }
  };

  const handleNext = async () => {
    if (!isCurrentQuestionAnswered()) {
      alert(t('questionnaire.answerPrompt'));
      return;
    }

    if (isLastQuestion) {
      // One-time clarification pass before the engine runs.
      if (!clarificationAsked) {
        const question = await checkClarification();
        if (question) {
          setClarification(question);
          return; // show the nudge; patient decides whether to revise or continue
        }
      }
      runEngineAndNavigate();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  // From the clarification nudge: jump back to review answers from the start.
  const handleReviewAnswers = () => {
    setClarification(null);
    setCurrentQuestionIndex(0);
  };

  const handleBack = () => {
    if (isFirstQuestion) {
      // Ask for confirmation before going back to categories
      if (confirm(t('questionnaire.backConfirm'))) {
        router.push('/kiosk/categories');
      }
    } else {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleStartOver = () => {
    if (confirm(t('questionnaire.startOverConfirm'))) {
      router.push('/kiosk');
    }
  };

  if (isLoading) {
    return (
      <div className="app-bg screen-min flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-[#d6e6f3] border-t-[#0a7ea4]"></div>
          <p className="text-lg font-medium text-[#5b6b80]">{t('questionnaire.loading')}</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  // Get translated category display name
  const getCategoryName = () => {
    switch (category) {
      case 'headache':
        return t('categories.headacheTitle');
      case 'cough-cold':
        return t('categories.coughTitle');
      case 'allergies':
        return t('categories.allergiesTitle');
      default:
        return category;
    }
  };

  return (
    <div className="kiosk-container app-bg">
      {/* Header */}
      <header className="app-header">
        <div className="mx-auto max-w-4xl px-6 py-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-sm font-medium uppercase tracking-wider text-white/70">
                {getCategoryName()}
              </p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t('questionnaire.title')}
              </h1>
              <p className="mt-1 text-white/80">{t('questionnaire.subtitle')}</p>
            </div>
            <Button
              variant="outline"
              size="small"
              onClick={handleStartOver}
              className="!border-white/40 !bg-white/15 !text-white hover:!bg-white/25"
            >
              {t('common.startOver')}
            </Button>
          </div>
          <ProgressBar current={currentQuestionIndex + 1} total={questions.length} />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8">
        <div className="mx-auto max-w-4xl">
          {/* Question Card */}
          <QuestionCard
            question={currentQuestion}
            value={responses[currentQuestion.id]}
            onChange={handleAnswerChange}
          />

          {/* Clarification nudge — one safe follow-up before the engine runs */}
          {clarification && (
            <div className="mb-6 overflow-hidden rounded-2xl border border-[#dfe7ff] bg-gradient-to-br from-[#f3f6ff] to-[#eef7f6]">
              <div className="flex items-center gap-2.5 border-b border-[#e4ebfb] px-5 py-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#0a7ea4] text-white shadow-sm">
                  <HelpCircle className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="text-sm font-semibold text-gray-900">One quick check</span>
              </div>
              <div className="px-5 py-4">
                <p className="text-[15px] leading-relaxed text-gray-800">{clarification}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#7a899c]">
                  You can update your answers or continue — your results are based on the answers
                  you provide.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="outline"
                    size="large"
                    onClick={handleReviewAnswers}
                    className="sm:flex-1"
                  >
                    {t('common.back')} — review answers
                  </Button>
                  <Button
                    variant="primary"
                    size="large"
                    onClick={runEngineAndNavigate}
                    className="sm:flex-[1.5]"
                  >
                    {t('questionnaire.seeResults')} ✓
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          {!clarification && (
            <div className="mb-6 flex gap-4">
              <Button
                variant="outline"
                size="large"
                onClick={handleBack}
                className="flex-1"
                disabled={clarifying}
              >
                ← {t('common.back')}
              </Button>
              <Button
                variant="primary"
                size="large"
                onClick={handleNext}
                disabled={!isCurrentQuestionAnswered() || clarifying}
                className="flex-[1.5]"
              >
                {clarifying ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" strokeWidth={2} />
                    {t('results.preparing')}
                  </>
                ) : isLastQuestion ? (
                  `${t('questionnaire.seeResults')} ✓`
                ) : (
                  `${t('common.next')} →`
                )}
              </Button>
            </div>
          )}

          {/* Disclaimer */}
          <Disclaimer variant="compact" />
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-sm text-[#7a899c]">
        {t('questionnaire.footer')}
      </footer>
    </div>
  );
}
