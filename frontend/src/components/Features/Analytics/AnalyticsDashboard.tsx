import React from 'react';

import { AnalyticsData } from '@/types';

import styles from './Analytics.module.css';

interface AnalyticsDashboardProps {
  data: AnalyticsData | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export default function AnalyticsDashboard({
  data,
  isLoading,
  onRefresh,
}: AnalyticsDashboardProps) {
  if (isLoading && !data) {
    return (
      <div className={`${styles.container} glass-panel`}>
        <p>Loading your progress...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`${styles.container} glass-panel`}>
        <p>Failed to load analytics data.</p>
        <button className={styles.refreshBtn} style={{ marginTop: '10px' }} onClick={onRefresh}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={`${styles.container} glass-panel`}>
      <div className={styles.header}>
        <h2>Your Progress</h2>
        <p>Review your total score and identify weak points.</p>
        <button className={styles.refreshBtn} disabled={isLoading} onClick={onRefresh}>
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className={styles.scoreBoard}>
        <h3>Total Score</h3>
        <div className={styles.score}>{data.total_score}</div>
      </div>

      <div className={styles.breakdown}>
        <h3>Category Breakdown</h3>
        {data.category_breakdown.length === 0 ? (
          <p className={styles.empty}>Take some quizzes to see your stats!</p>
        ) : (
          <div className={styles.list}>
            {data.category_breakdown.map((cat, idx) => {
              const rate =
                cat.total_attempts > 0
                  ? Math.round((cat.correct_answers / cat.total_attempts) * 100)
                  : 0;
              return (
                <div key={idx} className={styles.categoryItem}>
                  <div className={styles.catInfo}>
                    <span className={styles.catName}>Category #{cat.quiz_category_id}</span>
                    <span className={styles.catStats}>
                      {cat.correct_answers} / {cat.total_attempts} Correct
                    </span>
                  </div>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${rate}%`,
                        backgroundColor: rate < 50 ? '#f85149' : '#3fb950',
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
