'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import ProgressBar from '@/components/kiosk/ProgressBar';
import QuestionCard from '@/components/kiosk/QuestionCard';
import { getQuestionsByCategory } from '@/lib/data/questions';
import { Question } from '@/lib/types/question';
import { generateRecommendation } from '@/lib/engine/recommendation-engine';
import { saveRecommendation } from '@/lib/session';

export default function QuestionnairePage() {
  const router = useRouter();
  const params = useParams();
  const category = params.category as string;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string | string[] | number>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load questions on mount
  useEffect(() => {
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
      alert('Please answer the question before continuing.');
      return;
    }

    if (isLastQuestion) {
      // Run the rule-based engine and route to the right outcome.
      const recommendation = generateRecommendation(category, responses);
      saveRecommendation(category, recommendation);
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
      if (confirm('Are you sure you want to go back? Your progress will be lost.')) {
        router.push('/kiosk/categories');
      }
    } else {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleStartOver = () => {
    if (confirm('Are you sure you want to start over? All your answers will be lost.')) {
      router.push('/kiosk');
    }
  };

  if (isLoading) {
    return (
      <div className="app-bg screen-min flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-[#d6e6f3] border-t-[#0a7ea4]"></div>
          <p className="text-lg font-medium text-[#5b6b80]">Loading questionnaire…</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  // Get category display name
  const getCategoryName = () => {
    switch (category) {
      case 'headache':
        return 'Headache';
      case 'cough-cold':
        return 'Cough / Cold';
      case 'allergies':
        return 'Allergies';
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
                A few quick questions
              </h1>
              <p className="mt-1 text-white/80">
                Your answers help us recommend a safe product.
              </p>
            </div>
            <Button
              variant="outline"
              size="small"
              onClick={handleStartOver}
              className="!border-white/40 !bg-white/15 !text-white hover:!bg-white/25"
            >
              Start Over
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
              ← Back
            </Button>
            <Button
              variant="primary"
              size="large"
              onClick={handleNext}
              disabled={!isCurrentQuestionAnswered()}
              className="flex-[1.5]"
            >
              {isLastQuestion ? 'See My Results ✓' : 'Next →'}
            </Button>
          </div>

          {/* Disclaimer */}
          <Disclaimer variant="compact" />
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-sm text-[#7a899c]">
        SwiftCare OTC Kiosk · Step 2 of 3 · Questionnaire
      </footer>
    </div>
  );
}
