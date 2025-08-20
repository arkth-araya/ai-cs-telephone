import express from 'express';
import { TwilioService } from '../services/twilioService';

const router = express.Router();

router.post('/incoming', TwilioService.handleIncomingCall);

router.post('/recording', TwilioService.handleRecording);

router.post('/recording-status', TwilioService.handleRecordingStatus);

router.post('/play-response', (req, res) => {
  const { audioUrl } = req.query;
  
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Play>${audioUrl}</Play>
  <Say voice="alice" language="ja-JP">
    他にご質問はございますか？
  </Say>
  <Hangup/>
</Response>`;

  res.type('text/xml');
  res.send(twiml);
});

export default router;