'use client';

import React, { useEffect, useRef, useState } from 'react';

import { ChatMessage } from '@/types';

import styles from './Chat.module.css';

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (prompt: string) => void;
}

export default function ChatWindow({ messages, isLoading, onSendMessage }: ChatWindowProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    onSendMessage(input);
    setInput('');
  };

  return (
    <div className={`${styles.chatContainer} glass-panel`}>
      <div className={styles.header}>
        <h2>Senior Laravel Assistant</h2>
        <p>Ask me anything about Laravel best practices.</p>
      </div>

      <div className={styles.messagesArea}>
        {messages.length === 0 && (
          <div className={styles.emptyState}>Send a message to start learning.</div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={styles.messageBlock}>
            <div className={styles.userMessage}>
              <div className={styles.bubble}>{msg.prompt}</div>
            </div>
            {msg.response && (
              <div className={styles.aiMessage}>
                <div className={styles.bubble}>{msg.response}</div>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className={styles.messageBlock}>
            <div className={styles.aiMessage}>
              <div className={styles.typingIndicator}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className={styles.inputArea}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. What is a FormRequest in Laravel?"
          className={styles.inputField}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !input.trim()} className={styles.sendBtn}>
          Send
        </button>
      </form>
    </div>
  );
}
