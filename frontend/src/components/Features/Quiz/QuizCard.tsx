import React, { ChangeEvent } from 'react';

import { Quiz, QuizResult } from '@/types';

import styles from './Quiz.module.css';

interface QuizCardProps {
  quiz: Quiz | null;
  isLoading: boolean;
  selectedIdx: number | null;
  result: QuizResult | null;
  customTopic: string;
  onTopicChange: (topic: string) => void;
  onSelectOption: (idx: number) => void;
  onGenerate: () => void;
  onSubmit: () => void;
}

export default function QuizCard({
  quiz,
  isLoading,
  selectedIdx,
  result,
  customTopic,
  onTopicChange,
  onSelectOption,
  onGenerate,
  onSubmit,
}: QuizCardProps) {
  const handleTopicChange = (e: ChangeEvent<HTMLInputElement>) => {
    onTopicChange(e.target.value);
  };

  return (
    <div className={`${styles.quizContainer} glass-panel`}>
      <div className={styles.header}>
        <h2>AI Quiz Challenge</h2>
        <p>Test your deeper understanding of Laravel.</p>
      </div>

      <div className={styles.contentArea}>
        {!quiz && !isLoading && (
          <div className={styles.emptyState}>
            <div className={styles.topicInputWrapper}>
              <input
                type="text"
                placeholder="What do you want to learn today? (e.g., PHP 8 Traits, N+1 Problem)"
                value={customTopic}
                onChange={handleTopicChange}
                className={styles.topicInput}
                maxLength={40}
              />
            </div>
            <button onClick={onGenerate} className={styles.primaryBtn}>
              {customTopic.trim() ? 'Generate Custom Quiz' : 'Generate Random Quiz'}
            </button>
          </div>
        )}

        {isLoading && !quiz && (
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>AI is generating a challenge for you...</p>
          </div>
        )}

        {quiz && (
          <div className={styles.quizContent}>
            <div className={styles.categoryBadge}>{quiz.category}</div>
            <h3 className={styles.questionText}>{quiz.question}</h3>

            <div className={styles.optionsList}>
              {quiz.options.map((opt, idx) => (
                <button
                  key={idx}
                  className={`${styles.optionBtn} ${selectedIdx === idx ? styles.selected : ''} ${result && selectedIdx === idx ? (result.is_correct ? styles.correct : styles.incorrect) : ''}`}
                  onClick={() => !result && onSelectOption(idx)}
                  disabled={!!result || isLoading}
                >
                  {opt}
                </button>
              ))}
            </div>

            {result && (
              <div
                className={`${styles.feedbackBox} ${result.is_correct ? styles.feedbackCorrect : styles.feedbackWrong}`}
              >
                <h4>{result.feedback}</h4>
                <p>{result.explanation}</p>
                <div style={{ marginTop: '16px' }}>
                  <button onClick={onGenerate} className={styles.primaryBtn} disabled={isLoading}>
                    Next Challenge
                  </button>
                </div>
              </div>
            )}

            {!result && (
              <button
                onClick={onSubmit}
                className={styles.submitBtn}
                disabled={selectedIdx === null || isLoading}
              >
                {isLoading ? 'Submitting...' : 'Submit Answer'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
