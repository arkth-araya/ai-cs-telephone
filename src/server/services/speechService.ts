import { openai } from '../config/openai';
import fs from 'fs';
import fetch from 'node-fetch';

export class SpeechService {
  static async transcribeAudio(audioUrl: string): Promise<string> {
    try {
      // Twilio録音URLにBasic認証を追加
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      
      const response = await fetch(audioUrl, {
        headers: {
          'Authorization': `Basic ${auth}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.statusText}`);
      }

      const audioBuffer = await response.buffer();
      const tempFilePath = `/tmp/audio_${Date.now()}.wav`;
      fs.writeFileSync(tempFilePath, audioBuffer);

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: 'whisper-1',
        language: 'ja',
      });

      fs.unlinkSync(tempFilePath);

      return transcription.text;
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw new Error('音声の文字起こしに失敗しました');
    }
  }

  static async synthesizeSpeech(text: string): Promise<Buffer> {
    try {
      const mp3 = await openai.audio.speech.create({
        model: 'tts-1',
        voice: 'alloy',
        input: text,
        response_format: 'mp3',
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      return buffer;
    } catch (error) {
      console.error('Error synthesizing speech:', error);
      throw new Error('音声合成に失敗しました');
    }
  }

  static async createEmbedding(text: string): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Error creating embedding:', error);
      throw new Error('埋め込みベクトルの作成に失敗しました');
    }
  }

  static cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('ベクトルの長さが一致しません');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}