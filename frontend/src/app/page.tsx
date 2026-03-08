'use client';

import React, { useState } from 'react';

import AnalyticsContainer from '@/components/Features/Analytics/AnalyticsContainer';
import ChatContainer from '@/components/Features/Chat/ChatContainer';
import MentorshipContainer from '@/components/Features/Mentorship/MentorshipContainer';
import QuizContainer from '@/components/Features/Quiz/QuizContainer';

export default function Home() {
  const [activeMode, setActiveMode] = useState<'learn' | 'teach'>('learn');

  return (
    <main
      style={{
        padding: '40px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '40px',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '10px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px', color: '#fff' }}>
          Laravel Advanced Learning
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Master Laravel architecture and best practices through interactive AI mentoring.
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          background: 'rgba(0,0,0,0.3)',
          padding: '5px',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
        }}
      >
        <button
          onClick={() => setActiveMode('learn')}
          style={{
            padding: '10px 24px',
            borderRadius: '8px',
            border: 'none',
            background: activeMode === 'learn' ? 'var(--accent)' : 'transparent',
            color: activeMode === 'learn' ? '#fff' : 'var(--text-secondary)',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Learn from AI
        </button>
        <button
          onClick={() => setActiveMode('teach')}
          style={{
            padding: '10px 24px',
            borderRadius: '8px',
            border: 'none',
            background: activeMode === 'teach' ? 'var(--accent)' : 'transparent',
            color: activeMode === 'teach' ? '#fff' : 'var(--text-secondary)',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Teach AI (Mentorship)
        </button>
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: '1400px',
          display: 'flex',
          justifyContent: 'center',
          gap: '40px',
          flexWrap: 'wrap',
        }}
      >
        {activeMode === 'learn' && (
          <>
            <div style={{ flex: '1 1 500px', minWidth: '300px' }}>
              <ChatContainer />
            </div>
            <div
              style={{
                flex: '1 1 500px',
                minWidth: '300px',
                display: 'flex',
                flexDirection: 'column',
                gap: '40px',
              }}
            >
              <QuizContainer />
              <AnalyticsContainer />
            </div>
          </>
        )}
        {activeMode === 'teach' && (
          <div style={{ flex: '1 1 100%' }}>
            <MentorshipContainer />
          </div>
        )}
      </div>
    </main>
  );
}
