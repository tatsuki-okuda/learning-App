'use client';

import React, { useOptimistic, useState, useTransition } from 'react';

import { replyMentorship, startMentorshipSession } from '@/actions/mentorshipActions';
import { MentorshipMsg, MentorshipSessionData } from '@/types';

import MentorshipChat from './MentorshipChat';

export default function MentorshipContainer() {
  const [session, setSession] = useState<MentorshipSessionData | null>(null);
  const [messages, setMessages] = useState<MentorshipMsg[]>([]);
  const [persona, setPersona] = useState<string>('beginner');
  const [topic, setTopic] = useState('');

  const [isPending, startTransition] = useTransition();

  const [optimisticMessages, addOptimisticMessage] = useOptimistic<MentorshipMsg[], MentorshipMsg>(
    messages,
    (state, newMessage) => [...state, newMessage]
  );

  const handleStartSession = () => {
    startTransition(async () => {
      const res = await startMentorshipSession(persona, topic);
      if (res.success && res.data) {
        setSession(res.data);
        if (res.data.messages) {
          setMessages(res.data.messages);
        }
      } else {
        alert(res.error || 'Failed to start session');
      }
    });
  };

  const handleSendReply = (messageContent: string) => {
    if (!session) return;

    const tempUserMsg: MentorshipMsg = {
      id: Date.now(),
      sender: 'user',
      content: messageContent,
      created_at: new Date().toISOString(),
    };

    startTransition(async () => {
      // 楽観的更新
      addOptimisticMessage(tempUserMsg);

      const res = await replyMentorship(session.session_id, messageContent);
      if (res.success && res.data) {
        setSession(res.data);
        setMessages((prev) => {
          const newMessages = [...prev, tempUserMsg];
          if (res.data?.latest_reply) {
            newMessages.push(res.data.latest_reply);
          }
          return newMessages;
        });
      } else {
        alert(res.error || 'Failed to send message');
      }
    });
  };

  const handleResetSession = () => {
    setSession(null);
    setMessages([]);
    setTopic('');
  };

  return (
    <MentorshipChat
      session={session}
      messages={optimisticMessages}
      isLoading={isPending}
      persona={persona}
      topic={topic}
      onPersonaChange={setPersona}
      onTopicChange={setTopic}
      onStartSession={handleStartSession}
      onSendReply={handleSendReply}
      onResetSession={handleResetSession}
    />
  );
}
