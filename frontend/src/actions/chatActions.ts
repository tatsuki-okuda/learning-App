'use server';

import { apiClient } from '@/api/client';
import { ActionResponse, ChatMessage } from '@/types';

export async function submitChatMessage(prompt: string): Promise<ActionResponse<ChatMessage>> {
  if (!prompt.trim()) {
    return { success: false, error: 'Prompt cannot be empty' };
  }

  try {
    const result = await apiClient.post<ChatMessage>('/chat', { prompt });
    return { success: true, data: result };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to get chat response';
    return { success: false, error: errMsg };
  }
}
