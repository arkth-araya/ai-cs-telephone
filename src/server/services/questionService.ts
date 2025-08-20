import { prisma } from '../config/database';
import { SpeechService } from './speechService';
import { QuestionData, SimilarQuestionSearchResponse } from '../../shared/types';

export class QuestionService {
  static async findSimilarQuestions(
    query: string,
    limit: number = 5
  ): Promise<SimilarQuestionSearchResponse> {
    try {
      const queryEmbedding = await SpeechService.createEmbedding(query);
      
      const questions = await prisma.question.findMany({
        include: {
          answers: {
            where: { isApproved: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      const questionsWithSimilarity = questions
        .map(question => {
          if (!question.embedding) {
            return null;
          }

          try {
            const questionEmbedding = JSON.parse(question.embedding);
            const similarity = SpeechService.cosineSimilarity(
              queryEmbedding,
              questionEmbedding
            );

            return {
              question: {
                id: question.id,
                content: question.content,
                category: question.category,
                embedding: question.embedding,
                createdAt: question.createdAt,
                updatedAt: question.updatedAt,
                answers: question.answers,
              },
              similarity,
            };
          } catch (error) {
            console.error('Error parsing embedding for question:', question.id);
            return null;
          }
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, limit);

      return { questions: questionsWithSimilarity };
    } catch (error) {
      console.error('Error finding similar questions:', error);
      throw new Error('類似質問の検索に失敗しました');
    }
  }

  static async createQuestion(content: string, category?: string): Promise<QuestionData> {
    try {
      const embedding = await SpeechService.createEmbedding(content);
      
      const question = await prisma.question.create({
        data: {
          content,
          category,
          embedding: JSON.stringify(embedding),
        },
        include: {
          answers: true,
        },
      });

      return question;
    } catch (error) {
      console.error('Error creating question:', error);
      throw new Error('質問の作成に失敗しました');
    }
  }

  static async updateQuestionEmbedding(questionId: string): Promise<void> {
    try {
      const question = await prisma.question.findUnique({
        where: { id: questionId },
      });

      if (!question) {
        throw new Error('質問が見つかりません');
      }

      const embedding = await SpeechService.createEmbedding(question.content);
      
      await prisma.question.update({
        where: { id: questionId },
        data: {
          embedding: JSON.stringify(embedding),
        },
      });
    } catch (error) {
      console.error('Error updating question embedding:', error);
      throw new Error('質問の埋め込みベクトル更新に失敗しました');
    }
  }

  static async getAllQuestions(): Promise<QuestionData[]> {
    try {
      const questions = await prisma.question.findMany({
        include: {
          answers: {
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return questions;
    } catch (error) {
      console.error('Error getting all questions:', error);
      throw new Error('質問の取得に失敗しました');
    }
  }

  static async getQuestionById(id: string): Promise<QuestionData | null> {
    try {
      const question = await prisma.question.findUnique({
        where: { id },
        include: {
          answers: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      return question;
    } catch (error) {
      console.error('Error getting question by id:', error);
      throw new Error('質問の取得に失敗しました');
    }
  }

  static async deleteQuestion(id: string): Promise<void> {
    try {
      await prisma.question.delete({
        where: { id },
      });
    } catch (error) {
      console.error('Error deleting question:', error);
      throw new Error('質問の削除に失敗しました');
    }
  }
}