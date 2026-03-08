'use client';

import React, { useState, useTransition } from 'react';

import { generateQuiz, submitQuizAnswer } from '@/actions/quizActions';
import { Quiz, QuizResult } from '@/types';

import QuizCard from './QuizCard';

export default function QuizContainer() {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [customTopic, setCustomTopic] = useState('');

  const [isPending, startTransition] = useTransition();

  const handleTopicChange = (topic: string) => {
    setCustomTopic(topic);
  };

  const handleSelectOption = (idx: number) => {
    setSelectedIdx(idx);
  };

  const handleGenerate = () => {
    startTransition(async () => {
      setResult(null);
      setSelectedIdx(null);
      const res = await generateQuiz(customTopic);
      if (res.success && res.data) {
        setQuiz(res.data);
      } else {
        alert(res.error || 'Failed to generate quiz');
      }
    });
  };

  const handleSubmit = () => {
    if (selectedIdx === null || !quiz) return;
    startTransition(async () => {
      const res = await submitQuizAnswer(quiz.id, selectedIdx);
      if (res.success && res.data) {
        setResult(res.data);
      } else {
        alert(res.error || 'Failed to submit answer');
      }
    });
  };

  return (
    <QuizCard
      quiz={quiz}
      isLoading={isPending}
      selectedIdx={selectedIdx}
      result={result}
      customTopic={customTopic}
      onTopicChange={handleTopicChange}
      onSelectOption={handleSelectOption}
      onGenerate={handleGenerate}
      onSubmit={handleSubmit}
    />
  );
}
