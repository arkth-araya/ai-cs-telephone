import { invokeClaude } from '../config/bedrock';
import { QuestionService } from './questionService';
import { prisma } from '../config/database';

export class AIServiceBedrock {
  static async generateResponse(customerQuery: string): Promise<{
    response: string;
    confidence: number;
    usedQuestions: Array<{ id: string; content: string; similarity: number }>;
  }> {
    try {
      const similarQuestions = await QuestionService.findSimilarQuestions(customerQuery, 3);
      
      if (similarQuestions.questions.length === 0) {
        return {
          response: '申し訳ございませんが、お客様のご質問に関する情報が見つかりませんでした。担当者におつなぎいたします。',
          confidence: 0,
          usedQuestions: [],
        };
      }

      const topQuestion = similarQuestions.questions[0];
      const confidence = topQuestion.similarity;

      if (confidence < 0.7) {
        return {
          response: '申し訳ございませんが、お客様のご質問に関する正確な情報を提供できません。担当者におつなぎいたします。',
          confidence,
          usedQuestions: similarQuestions.questions.map(q => ({
            id: q.question.id,
            content: q.question.content,
            similarity: q.similarity,
          })),
        };
      }

      const contextQuestions = similarQuestions.questions
        .slice(0, 3)
        .map(q => `質問: ${q.question.content}\n回答: ${q.question.answers?.[0]?.content || '回答なし'}`)
        .join('\n\n');

      const prompt = `あなたは親切で知識豊富なカスタマーサポート担当者です。
以下の過去の質問と回答を参考にして、お客様の質問に対して丁寧で的確な回答を生成してください。

参考情報:
${contextQuestions}

お客様の質問: ${customerQuery}

回答の要件:
- 丁寧で親しみやすい日本語を使用
- 簡潔で分かりやすい説明
- 参考情報に基づいた正確な内容
- 必要に応じて追加の支援を提案
- 200文字以内で回答

上記の要件に従って、カスタマーサポートとしての適切な回答を生成してください。`;

      const response = await invokeClaude(prompt, 300);

      return {
        response,
        confidence,
        usedQuestions: similarQuestions.questions.map(q => ({
          id: q.question.id,
          content: q.question.content,
          similarity: q.similarity,
        })),
      };
    } catch (error) {
      console.error('Error generating AI response:', error);
      throw new Error('AI回答の生成に失敗しました');
    }
  }

  static async processCustomerCall(callId: string): Promise<void> {
    try {
      const call = await prisma.call.findUnique({
        where: { id: callId },
      });

      if (!call || !call.audioUrl) {
        throw new Error('通話データまたは音声URLが見つかりません');
      }

      // 音声認識はOpenAI Whisperを使用（Bedrockにはない）
      const { SpeechService } = await import('./speechService');
      
      const transcript = await SpeechService.transcribeAudio(call.audioUrl);
      
      await prisma.call.update({
        where: { id: callId },
        data: { transcript },
      });

      // テキスト生成はClaude、音声合成はOpenAI TTS
      const aiResponse = await this.generateResponse(transcript);
      
      const responseAudio = await SpeechService.synthesizeSpeech(aiResponse.response);
      
      const responseAudioPath = `/tmp/response_${callId}_${Date.now()}.mp3`;
      require('fs').writeFileSync(responseAudioPath, responseAudio);

      await prisma.call.update({
        where: { id: callId },
        data: {
          responseAudioUrl: responseAudioPath,
          status: 'COMPLETED',
        },
      });

      if (call.twilioCallSid) {
        const { TwilioService } = await import('./twilioService');
        await TwilioService.playResponse(call.twilioCallSid, responseAudioPath);
      }

    } catch (error) {
      console.error('Error processing customer call:', error);
      
      await prisma.call.update({
        where: { id: callId },
        data: { status: 'FAILED' },
      });
      
      throw error;
    }
  }

  static async improveAnswerWithAI(questionContent: string, existingAnswer?: string): Promise<string> {
    try {
      const prompt = existingAnswer 
        ? `以下の質問と回答を改善してください。より分かりやすく、親切で正確な回答にしてください。

質問: ${questionContent}
既存の回答: ${existingAnswer}

改善された回答を生成してください。丁寧で分かりやすい日本語で、カスタマーサポートとして適切な回答にしてください。`
        : `以下の質問に対して、カスタマーサポートとして適切な回答を生成してください。

質問: ${questionContent}

丁寧で分かりやすい日本語で、親切なカスタマーサポートとしての回答を生成してください。`;

      return await invokeClaude(prompt, 400);
    } catch (error) {
      console.error('Error improving answer with AI:', error);
      throw new Error('AI回答の改善に失敗しました');
    }
  }
}