'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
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

export default function QuestionnairePage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useT();
  const category = params.category as string;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string | string[] | number>>({});
  const [isLoading, setIsLoading] = useState(true);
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

  const handleNext = () => {
    if (!isCurrentQuestionAnswered()) {
      alert(t('questionnaire.answerPrompt'));
      return;
    }

    if (isLastQuestion) {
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
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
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

          {/* Navigation Buttons */}
          <div className="mb-6 flex gap-4">
            <Button
              variant="outline"
              size="large"
              onClick={handleBack}
              className="flex-1"
            >
              ← {t('common.back')}
            </Button>
            <Button
              variant="primary"
              size="large"
              onClick={handleNext}
              disabled={!isCurrentQuestionAnswered()}
              className="flex-[1.5]"
            >
              {isLastQuestion ? `${t('questionnaire.seeResults')} ✓` : `${t('common.next')} →`}
            </Button>
          </div>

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
