import express from 'express';
import { QuestionService } from '../services/questionService';
import { AIService } from '../services/aiService';
import { prisma } from '../config/database';
import { CallStatus } from '../../shared/types';

const router = express.Router();

router.get('/questions', async (req, res) => {
  try {
    const questions = await QuestionService.getAllQuestions();
    res.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: '質問の取得に失敗しました' });
  }
});

router.post('/questions', async (req, res) => {
  try {
    const { content, category } = req.body;
    const question = await QuestionService.createQuestion(content, category);
    res.status(201).json(question);
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({ error: '質問の作成に失敗しました' });
  }
});

router.get('/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const question = await QuestionService.getQuestionById(id);
    
    if (!question) {
      return res.status(404).json({ error: '質問が見つかりません' });
    }
    
    res.json(question);
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ error: '質問の取得に失敗しました' });
  }
});

router.delete('/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await QuestionService.deleteQuestion(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ error: '質問の削除に失敗しました' });
  }
});

router.post('/questions/:id/answers', async (req, res) => {
  try {
    const { id: questionId } = req.params;
    const { content, isApproved = false } = req.body;

    const answer = await prisma.answer.create({
      data: {
        content,
        questionId,
        isApproved,
      },
    });

    res.status(201).json(answer);
  } catch (error) {
    console.error('Error creating answer:', error);
    res.status(500).json({ error: '回答の作成に失敗しました' });
  }
});

router.put('/answers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { content, isApproved } = req.body;

    const answer = await prisma.answer.update({
      where: { id },
      data: { content, isApproved },
    });

    res.json(answer);
  } catch (error) {
    console.error('Error updating answer:', error);
    res.status(500).json({ error: '回答の更新に失敗しました' });
  }
});

router.delete('/answers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.answer.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting answer:', error);
    res.status(500).json({ error: '回答の削除に失敗しました' });
  }
});

router.post('/questions/search', async (req, res) => {
  try {
    const { query, limit = 5 } = req.body;
    const results = await QuestionService.findSimilarQuestions(query, limit);
    res.json(results);
  } catch (error) {
    console.error('Error searching questions:', error);
    res.status(500).json({ error: '質問の検索に失敗しました' });
  }
});

router.post('/ai/generate-answer', async (req, res) => {
  try {
    const { questionContent, existingAnswer } = req.body;
    const improvedAnswer = await AIService.improveAnswerWithAI(questionContent, existingAnswer);
    res.json({ answer: improvedAnswer });
  } catch (error) {
    console.error('Error generating AI answer:', error);
    res.status(500).json({ error: 'AI回答の生成に失敗しました' });
  }
});

router.get('/calls', async (req, res) => {
  try {
    const { status, limit = 50 } = req.query;
    
    const where = status ? { status: status as CallStatus } : {};
    
    const calls = await prisma.call.findMany({
      where,
      include: {
        question: true,
        answer: true,
      },
      orderBy: { createdAt: 'desc' },
      take: Number(limit),
    });

    res.json(calls);
  } catch (error) {
    console.error('Error fetching calls:', error);
    res.status(500).json({ error: '通話履歴の取得に失敗しました' });
  }
});

router.get('/calls/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const call = await prisma.call.findUnique({
      where: { id },
      include: {
        question: true,
        answer: true,
      },
    });

    if (!call) {
      return res.status(404).json({ error: '通話が見つかりません' });
    }

    res.json(call);
  } catch (error) {
    console.error('Error fetching call:', error);
    res.status(500).json({ error: '通話の取得に失敗しました' });
  }
});

router.post('/calls/:id/process', async (req, res) => {
  try {
    const { id } = req.params;
    await AIService.processCustomerCall(id);
    res.json({ message: '通話の処理を開始しました' });
  } catch (error) {
    console.error('Error processing call:', error);
    res.status(500).json({ error: '通話の処理に失敗しました' });
  }
});

export default router;