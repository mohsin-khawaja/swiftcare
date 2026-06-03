'use client';

import { Question } from '@/lib/types/question';
import { useState } from 'react';

interface QuestionCardProps {
  question: Question;
  value: string | string[] | number | undefined;
  onChange: (value: string | string[] | number) => void;
}

export default function QuestionCard({ question, value, onChange }: QuestionCardProps) {
  const [numberInput, setNumberInput] = useState<string>(
    typeof value === 'number' ? value.toString() : ''
  );

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNumberInput(val);
    const num = parseInt(val);
    if (!isNaN(num)) {
      onChange(num);
    }
  };

  const handleSingleChoice = (option: string) => {
    onChange(option);
  };

  const handleMultipleChoice = (option: string) => {
    const currentValues = Array.isArray(value) ? value : [];

    // Handle "None of the above" logic
    if (option === 'None of the above') {
      if (currentValues.includes(option)) {
        onChange([]);
      } else {
        onChange([option]);
      }
      return;
    }

    // If "None of the above" is selected, remove it when selecting other options
    let newValues = currentValues.filter((v) => v !== 'None of the above');

    if (newValues.includes(option)) {
      newValues = newValues.filter((v) => v !== option);
    } else {
      newValues = [...newValues, option];
    }

    onChange(newValues);
  };

  const handleYesNo = (answer: string) => {
    onChange(answer);
  };

  return (
    <div className="surface-card p-7 sm:p-9 mb-6">
      {/* Question Text */}
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-gray-900">
          {question.text}
          {question.required && <span className="ml-2 align-top text-lg text-[#e5484d]">*</span>}
        </h2>
      </div>

      {/* Answer Options */}
      <div className="space-y-4">
        {/* Number Input */}
        {question.type === 'number' && (
          <div>
            <input
              type="number"
              value={numberInput}
              onChange={handleNumberChange}
              className="w-full max-w-md rounded-2xl border-2 border-gray-200 bg-[#f9fbfd] px-6 py-5 text-2xl transition-all focus:border-[#0a7ea4] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0a7ea4]/15"
              placeholder="Enter your age"
              min="0"
              max="120"
            />
          </div>
        )}

        {/* Yes/No Options */}
        {question.type === 'yes-no' && (
          <div className="grid grid-cols-2 gap-4 max-w-2xl">
            {['yes', 'no'].map((option) => {
              const isSelected = value === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleYesNo(option)}
                  className={`rounded-2xl border-2 px-8 py-6 text-2xl font-semibold transition-all duration-200 ${
                    isSelected
                      ? 'border-transparent bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] text-white shadow-lg shadow-[#0a7ea4]/25'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-[#0a7ea4] hover:bg-[#f2f8fc]'
                  }`}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              );
            })}
          </div>
        )}

        {/* Single Choice */}
        {question.type === 'single-choice' && question.options && (
          <div className="space-y-3">
            {question.options.map((option, index) => {
              const isSelected = value === option;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSingleChoice(option)}
                  className={`w-full rounded-2xl border-2 px-6 py-5 text-left text-xl font-medium transition-all duration-200 ${
                    isSelected
                      ? 'border-transparent bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] text-white shadow-lg shadow-[#0a7ea4]/25'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-[#0a7ea4] hover:bg-[#f2f8fc]'
                  }`}
                >
                  <div className="flex items-center">
                    <div
                      className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center ${
                        isSelected ? 'border-white' : 'border-gray-400'
                      }`}
                    >
                      {isSelected && <div className="w-3 h-3 rounded-full bg-white" />}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Multiple Choice */}
        {question.type === 'multiple-choice' && question.options && (
          <div className="space-y-3">
            {question.options.map((option, index) => {
              const currentValues = Array.isArray(value) ? value : [];
              const isSelected = currentValues.includes(option);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleMultipleChoice(option)}
                  className={`w-full rounded-2xl border-2 px-6 py-5 text-left text-xl font-medium transition-all duration-200 ${
                    isSelected
                      ? 'border-transparent bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] text-white shadow-lg shadow-[#0a7ea4]/25'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-[#0a7ea4] hover:bg-[#f2f8fc]'
                  }`}
                >
                  <div className="flex items-center">
                    <div
                      className={`w-6 h-6 rounded border-2 mr-4 flex items-center justify-center ${
                        isSelected ? 'border-white bg-white' : 'border-gray-400'
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className="w-5 h-5 text-[#0066cc]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
