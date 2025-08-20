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
  createdAt: Date;
  updatedAt: Date;
  question?: QuestionData;
  answer?: AnswerData;
}

export interface QuestionData {
  id: string;
  content: string;
  category?: string | null;
  embedding?: string | null;
  createdAt: Date;
  updatedAt: Date;
  answers?: AnswerData[];
}

export interface AnswerData {
  id: string;
  content: string;
  questionId: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminData {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum CallStatus {
  INITIATED = 'INITIATED',
  IN_PROGRESS = 'IN_PROGRESS',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export enum AdminRole {
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR'
}

export interface VoiceProcessingRequest {
  audioBase64: string;
  callId: string;
}

export interface VoiceProcessingResponse {
  transcript: string;
  suggestedAnswer: string;
  confidence: number;
  audioResponse?: string;
}

export interface SimilarQuestionSearchRequest {
  query: string;
  limit?: number;
}

export interface SimilarQuestionSearchResponse {
  questions: Array<{
    question: QuestionData;
    similarity: number;
  }>;
}