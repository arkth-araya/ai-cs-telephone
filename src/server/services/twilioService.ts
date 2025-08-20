import { Request, Response } from 'express';
import { twilioClient } from '../config/twilio';
import { prisma } from '../config/database';
import { CallStatus } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export class TwilioService {
  static async handleIncomingCall(req: Request, res: Response) {
    const { CallSid, From } = req.body;
    
    try {
      const callId = uuidv4();
      
      await prisma.call.create({
        data: {
          id: callId,
          twilioCallSid: CallSid,
          customerPhone: From,
          status: CallStatus.INITIATED,
        },
      });

      const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="ja-JP">
    カスタマーサポートにお電話いただき、ありがとうございます。
    ご質問をお聞かせください。
  </Say>
  <Record
    timeout="10"
    finishOnKey="#"
    action="/api/voice/recording"
    method="POST"
    recordingStatusCallback="/api/voice/recording-status"
    recordingStatusCallbackMethod="POST"
  />
</Response>`;

      res.type('text/xml');
      res.send(twiml);
    } catch (error) {
      console.error('Error handling incoming call:', error);
      res.status(500).send('Internal Server Error');
    }
  }

  static async handleRecording(req: Request, res: Response) {
    const { CallSid, RecordingUrl } = req.body;
    
    try {
      await prisma.call.update({
        where: { twilioCallSid: CallSid },
        data: {
          audioUrl: RecordingUrl,
          status: CallStatus.PROCESSING,
        },
      });

      // AI処理を実行してから応答
      try {
        // 録音URLの形式を修正（.wavファイルとしてアクセス）
        const actualRecordingUrl = RecordingUrl.replace('.json', '.wav');
        console.log('Accessing recording URL:', actualRecordingUrl);
        
        const { SpeechService } = await import('./speechService');
        const transcript = await SpeechService.transcribeAudio(actualRecordingUrl);
        console.log('Transcript:', transcript);
        
        const { AIService } = await import('./aiService');
        const aiResponseObj = await AIService.generateResponse(transcript);
        console.log('AI Response:', aiResponseObj.response);
        
        const aiResponse = aiResponseObj.response;
        
        // XMLエスケープ関数
        const escapeXml = (text: string) => {
          return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        };
        
        const escapedResponse = escapeXml(aiResponse);
        
        const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="ja-JP">
    ご質問を承りました。
  </Say>
  <Pause length="1"/>
  <Say voice="alice" language="ja-JP">${escapedResponse}</Say>
  <Pause length="1"/>
  <Say voice="alice" language="ja-JP">他にご質問はございますか？</Say>
  <Hangup/>
</Response>`;

        res.type('text/xml');
        res.send(twiml);
        
      } catch (aiError) {
        console.error('AI processing error:', aiError);
        
        const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="ja-JP">
    申し訳ございませんが、処理中にエラーが発生いたしました。
  </Say>
  <Hangup/>
</Response>`;

        res.type('text/xml');
        res.send(twiml);
      }

    } catch (error) {
      console.error('Error handling recording:', error);
      res.status(500).send('Internal Server Error');
    }
  }

  static async handleRecordingStatus(req: Request, res: Response) {
    const { CallSid, RecordingStatus, RecordingUrl } = req.body;
    
    try {
      if (RecordingStatus === 'completed') {
        const call = await prisma.call.findUnique({
          where: { twilioCallSid: CallSid },
        });

        if (call) {
          console.log(`Recording completed for call ${CallSid}: ${RecordingUrl}`);
          
          // AI処理を実行
          await TwilioService.processRecordingWithAI(CallSid, RecordingUrl);
        }
      }

      res.status(200).send('OK');
    } catch (error) {
      console.error('Error handling recording status:', error);
      res.status(500).send('Internal Server Error');
    }
  }


  static async processRecordingWithAI(callSid: string, recordingUrl: string) {
    try {
      console.log('Starting AI processing for call:', callSid);
      
      // 音声認識、AI回答生成、音声合成のロジックをここに実装
      const { AIService } = await import('./aiService');
      
      // 録音URLから音声ファイルを取得してAI処理
      const { SpeechService } = await import('./speechService');
      
      // 録音URLの形式を修正（.wavファイルとしてアクセス）
      const actualRecordingUrl = recordingUrl.replace('.json', '.wav');
      console.log('Accessing recording URL:', actualRecordingUrl);
      
      const transcript = await SpeechService.transcribeAudio(actualRecordingUrl);
      console.log('Transcript:', transcript);
      
      const aiResponse = await AIService.generateResponse(transcript);
      console.log('AI Response:', aiResponse.response);
      
      const audioBuffer = await SpeechService.synthesizeSpeech(aiResponse.response);
      
      // 通話に応答を送信
      await TwilioService.playAIResponse(callSid, aiResponse.response);
      
    } catch (error) {
      console.error('Error processing recording with AI:', error);
    }
  }

  static async playAIResponse(callSid: string, responseText: string) {
    if (!twilioClient) return;
    
    try {
      await twilioClient.calls(callSid).update({
        twiml: `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Say voice="alice" language="ja-JP">${responseText}</Say>
          <Pause length="1"/>
          <Say voice="alice" language="ja-JP">他にご質問はございますか？</Say>
          <Hangup/>
        </Response>`
      });
    } catch (error) {
      console.error('Error playing AI response:', error);
    }
  }

  static async makeOutboundCall(phoneNumber: string, message: string) {
    if (!twilioClient) {
      throw new Error('Twilio not configured');
    }
    try {
      const call = await twilioClient.calls.create({
        url: 'http://demo.twilio.com/docs/voice.xml',
        to: phoneNumber,
        from: process.env.TWILIO_PHONE_NUMBER!,
      });

      return call;
    } catch (error) {
      console.error('Error making outbound call:', error);
      throw error;
    }
  }

  static async playResponse(callSid: string, responseAudioUrl: string) {
    if (!twilioClient) {
      throw new Error('Twilio not configured');
    }
    try {
      await twilioClient.calls(callSid).update({
        url: `/api/voice/play-response?audioUrl=${encodeURIComponent(responseAudioUrl)}`,
        method: 'POST',
      });
    } catch (error) {
      console.error('Error playing response:', error);
      throw error;
    }
  }
}