'use server';

import { apiClient } from '@/api/client';
import { ActionResponse, MentorshipSessionData } from '@/types';

export async function startMentorshipSession(
  persona: string,
  topic?: string
): Promise<ActionResponse<MentorshipSessionData>> {
  try {
    const params = {
      persona,
      topic: topic?.trim() || null,
    };
    const data = await apiClient.post<MentorshipSessionData>('/mentorship/start', params);
    return { success: true, data };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to start mentorship session';
    return { success: false, error: errMsg };
  }
}

export async function replyMentorship(
  sessionId: number,
  message: string
): Promise<ActionResponse<MentorshipSessionData>> {
  try {
    const payload = {
      session_id: sessionId,
      message,
    };
    const data = await apiClient.post<MentorshipSessionData>('/mentorship/reply', payload);
    return { success: true, data };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to reply to mentorship session';
    return { success: false, error: errMsg };
  }
}
