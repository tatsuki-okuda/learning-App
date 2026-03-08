export interface User {
  id: number;
  name: string;
  email: string;
}

export interface ChatMessage {
  id?: number;
  prompt: string;
  response?: string;
  created_at?: string;
}

export interface QuizOption {
  text: string;
}

export interface Quiz {
  id: number;
  category: string;
  question: string;
  options: string[];
}

export interface QuizResult {
  is_correct: boolean;
  feedback: string;
  explanation: string;
  earned_score: number;
}

export interface AnalyticsData {
  total_score: number;
  category_breakdown: {
    quiz_category_id: number;
    total_attempts: number;
    correct_answers: number;
    total_score: number;
  }[];
}

export interface MentorshipMsg {
  id: number;
  sender: 'user' | 'ai';
  content: string;
  created_at: string;
}

export interface MentorshipSessionData {
  session_id: number;
  persona: string;
  topic?: string;
  messages?: MentorshipMsg[];
  status?: 'active' | 'resolved';
  score?: number | null;
  feedback?: string | null;
  latest_reply?: MentorshipMsg;
}

export interface ActionResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
