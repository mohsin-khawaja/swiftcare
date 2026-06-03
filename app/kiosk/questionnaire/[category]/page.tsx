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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#0066cc] mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading questionnaire...</p>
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
    <div className="kiosk-container bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <div className="bg-[#0066cc] text-white py-6 px-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-1">{getCategoryName()} Questionnaire</h1>
              <p className="text-lg opacity-90">
                Please answer all questions to help us recommend the right product
              </p>
            </div>
            <Button
              variant="outline"
              size="small"
              onClick={handleStartOver}
              className="!bg-white !text-[#0066cc] hover:!bg-gray-100"
            >
              Start Over
            </Button>
          </div>
          <ProgressBar current={currentQuestionIndex + 1} total={questions.length} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Question Card */}
          <QuestionCard
            question={currentQuestion}
            value={responses[currentQuestion.id]}
            onChange={handleAnswerChange}
          />

          {/* Navigation Buttons */}
          <div className="flex gap-4 mb-6">
            <Button
              variant="secondary"
              size="large"
              onClick={handleBack}
              className="flex-1 !text-xl !py-6"
            >
              ← Back
            </Button>
            <Button
              variant="primary"
              size="large"
              onClick={handleNext}
              disabled={!isCurrentQuestionAnswered()}
              className="flex-1 !text-xl !py-6"
            >
              {isLastQuestion ? 'Complete ✓' : 'Next →'}
            </Button>
          </div>

          {/* Disclaimer */}
          <Disclaimer variant="compact" />
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 py-4 px-4 text-center text-sm text-gray-600">
        <p>SwiftCare OTC Kiosk - Step 2 of 3: Questionnaire</p>
      </div>
    </div>
  );
}
