'use client';

import React, { useEffect, useRef, useState } from 'react';

import { MentorshipMsg, MentorshipSessionData } from '@/types';

import styles from './Mentorship.module.css';

interface MentorshipChatProps {
  session: MentorshipSessionData | null;
  messages: MentorshipMsg[];
  isLoading: boolean;
  persona: string;
  topic: string;
  onPersonaChange: (p: string) => void;
  onTopicChange: (t: string) => void;
  onStartSession: () => void;
  onSendReply: (msg: string) => void;
  onResetSession: () => void;
}

export default function MentorshipChat({
  session,
  messages,
  isLoading,
  persona,
  topic,
  onPersonaChange,
  onTopicChange,
  onStartSession,
  onSendReply,
  onResetSession,
}: MentorshipChatProps) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!inputValue.trim() || !session || isLoading) return;
    onSendReply(inputValue);
    setInputValue('');
  };

  if (!session) {
    return (
      <div className={`${styles.setupContainer} glass-panel`}>
        <div className={styles.header}>
          <h2>AI Mentorship (Teach AI)</h2>
          <p>
            Teach AI to solidify your understanding. The AI will ask you questions based on the
            persona you choose.
          </p>
        </div>
        <div className={styles.setupForm}>
          <div className={styles.formGroup}>
            <label>AI Persona Level:</label>
            <select
              value={persona}
              onChange={(e) => onPersonaChange(e.target.value)}
              className={styles.selectInput}
              disabled={isLoading}
            >
              <option value="beginner">Beginner Developer</option>
              <option value="implementer">Mid-level Implementer</option>
              <option value="senior">Senior Tech Lead</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Specific Topic (Optional):</label>
            <input
              type="text"
              placeholder="e.g., Eloquent Relationships"
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              className={styles.textInput}
              disabled={isLoading}
            />
          </div>
          <button onClick={onStartSession} disabled={isLoading} className={styles.primaryBtn}>
            {isLoading ? 'Initializing...' : 'Start Mentorship Session'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.chatContainer} glass-panel`}>
      <div className={styles.header}>
        <h2>Mentoring: {persona.charAt(0).toUpperCase() + persona.slice(1)} AI</h2>
        {session.topic && <p>Topic: {session.topic}</p>}
      </div>

      <div className={styles.messagesArea}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.messageWrapper} ${msg.sender === 'user' ? styles.userMsgWrapper : ''}`}
          >
            <div
              className={`${styles.messageBubble} ${msg.sender === 'user' ? styles.userBubble : styles.aiBubble}`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className={`${styles.messageWrapper}`}>
            <div className={`${styles.messageBubble} ${styles.aiBubble} ${styles.typing}`}>
              AI is typing...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {session.status === 'resolved' ? (
        <div className={styles.resolvedBox}>
          <h3>Session Resolved!</h3>
          <p>
            <strong>Score:</strong> {session.score}/100
          </p>
          <p>
            <strong>Feedback:</strong> {session.feedback}
          </p>
          <button onClick={onResetSession} className={styles.primaryBtn} disabled={isLoading}>
            Mentor Another AI
          </button>
        </div>
      ) : (
        <div className={styles.inputArea}>
          <textarea
            className={styles.textArea}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Explain the concept or answer the question..."
            disabled={isLoading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <button
            className={styles.sendBtn}
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
}
