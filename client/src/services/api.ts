import axios from 'axios';
import { CallData, QuestionData, AnswerData, SimilarQuestion } from '../types';

const api = axios.create({
  baseURL: '/api',
});

export const callsApi = {
  getCalls: (status?: string, limit?: number) =>
    api.get<CallData[]>('/calls', { params: { status, limit } }),
  
  getCall: (id: string) =>
    api.get<CallData>(`/calls/${id}`),
  
  processCall: (id: string) =>
    api.post(`/calls/${id}/process`),
};

export const questionsApi = {
  getQuestions: () =>
    api.get<QuestionData[]>('/questions'),
  
  getQuestion: (id: string) =>
    api.get<QuestionData>(`/questions/${id}`),
  
  createQuestion: (data: { content: string; category?: string }) =>
    api.post<QuestionData>('/questions', data),
  
  deleteQuestion: (id: string) =>
    api.delete(`/questions/${id}`),
  
  searchQuestions: (query: string, limit?: number) =>
    api.post<{ questions: SimilarQuestion[] }>('/questions/search', { query, limit }),
  
  createAnswer: (questionId: string, data: { content: string; isApproved?: boolean }) =>
    api.post<AnswerData>(`/questions/${questionId}/answers`, data),
  
  updateAnswer: (id: string, data: { content: string; isApproved?: boolean }) =>
    api.put<AnswerData>(`/answers/${id}`, data),
  
  deleteAnswer: (id: string) =>
    api.delete(`/answers/${id}`),
  
  generateAIAnswer: (questionContent: string, existingAnswer?: string) =>
    api.post<{ answer: string }>('/ai/generate-answer', { questionContent, existingAnswer }),
};