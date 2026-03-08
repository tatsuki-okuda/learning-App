'use server';

import { apiClient } from '@/api/client';
import { ActionResponse, Quiz, QuizResult } from '@/types';

export async function generateQuiz(topic?: string): Promise<ActionResponse<Quiz>> {
  try {
    const params = topic ? { topic: topic.trim() } : undefined;
    const data = await apiClient.get<Quiz>('/quiz', params);
    return { success: true, data };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to generate quiz';
    return { success: false, error: errMsg };
  }
}

export async function submitQuizAnswer(
  quizId: number,
  selectedIdx: number
): Promise<ActionResponse<QuizResult>> {
  try {
    const res = await apiClient.post<QuizResult>('/quiz/answer', {
      quiz_id: quizId,
      selected_idx: selectedIdx,
    });
    return { success: true, data: res };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to submit quiz answer';
    return { success: false, error: errMsg };
  }
}
