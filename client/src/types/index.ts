export interface CallData {
  id: string;
  twilioCallSid?: string;
  customerPhone: string;
  status: CallStatus;
  audioUrl?: string;
  transcript?: string;
  questionId?: string;
  answerId?: string;
  responseAudioUrl?: string;
  duration?: number;
  createdAt: string;
  updatedAt: string;
  question?: QuestionData;
  answer?: AnswerData;
}

export interface QuestionData {
  id: string;
  content: string;
  category?: string;
  embedding?: string;
  createdAt: string;
  updatedAt: string;
  answers?: AnswerData[];
}

export interface AnswerData {
  id: string;
  content: string;
  questionId: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum CallStatus {
  INITIATED = 'INITIATED',
  IN_PROGRESS = 'IN_PROGRESS',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export interface SimilarQuestion {
  question: QuestionData;
  similarity: number;
}