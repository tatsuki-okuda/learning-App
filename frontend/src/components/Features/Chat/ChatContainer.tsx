'use client';

import React, { useOptimistic, useState, useTransition } from 'react';

import { submitChatMessage } from '@/actions/chatActions';
import { ChatMessage } from '@/types';

import ChatWindow from './ChatWindow';

export default function ChatContainer() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPending, startTransition] = useTransition();

  const [optimisticMessages, addOptimisticMessage] = useOptimistic<ChatMessage[], ChatMessage>(
    messages,
    (state, newMessage) => [...state, newMessage]
  );

  const handleSendMessage = async (prompt: string) => {
    if (!prompt.trim()) return;

    const userMsg: ChatMessage = { prompt, response: '' };

    // UIを即座に更新する（サーバーレスポンスを待たない）
    startTransition(() => {
      addOptimisticMessage(userMsg);
    });

    // サーバーとやり取りを行う
    const res = await submitChatMessage(prompt);

    // サーバーから返ってきたら、本当のStateを更新する
    if (res.success && res.data) {
      const validData = res.data;
      setMessages((prev) => [...prev, validData]);
    } else {
      // エラー時
      setMessages((prev) => [
        ...prev,
        { prompt, response: `[Error] ${res.error || 'Failed to submit.'}` },
      ]);
    }
  };

  return (
    <ChatWindow
      messages={optimisticMessages}
      isLoading={isPending}
      onSendMessage={handleSendMessage}
    />
  );
}
