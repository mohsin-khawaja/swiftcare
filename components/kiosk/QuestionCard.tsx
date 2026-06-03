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
    <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
      {/* Question Text */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 leading-tight">{question.text}</h2>
        {question.required && <span className="text-red-500 text-xl ml-2">*</span>}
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
              className="w-full max-w-md px-6 py-5 text-2xl border-2 border-gray-300 rounded-lg focus:border-[#0066cc] focus:outline-none focus:ring-2 focus:ring-[#0066cc]/20 transition-all"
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
                  className={`px-8 py-6 text-2xl font-medium rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#0066cc] text-white border-[#0066cc] shadow-lg scale-105'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-[#0066cc] hover:bg-blue-50'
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
                  className={`w-full text-left px-6 py-5 text-xl font-medium rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#0066cc] text-white border-[#0066cc] shadow-lg'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-[#0066cc] hover:bg-blue-50'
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
                  className={`w-full text-left px-6 py-5 text-xl font-medium rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#0066cc] text-white border-[#0066cc] shadow-lg'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-[#0066cc] hover:bg-blue-50'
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
