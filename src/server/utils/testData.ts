import { prisma } from '../config/database';
import { SpeechService } from '../services/speechService';

export const seedTestData = async () => {
  try {
    console.log('テストデータを作成中...');

    const questions = [
      {
        content: '商品の返品方法を教えてください',
        category: '返品・交換',
        answers: [
          {
            content: '商品の返品は、購入から30日以内であれば可能です。まず、お客様サポートセンターまでお電話いただき、返品理由をお聞かせください。その後、返品用の伝票をお送りいたします。',
            isApproved: true,
          }
        ]
      },
      {
        content: '配送料はいくらですか？',
        category: '配送',
        answers: [
          {
            content: '配送料は商品の重量とお届け先により異なります。通常、全国一律500円ですが、5,000円以上のご購入で送料無料になります。',
            isApproved: true,
          }
        ]
      },
      {
        content: 'パスワードを忘れてしまいました',
        category: 'アカウント',
        answers: [
          {
            content: 'パスワードをお忘れの場合は、ログイン画面の「パスワードを忘れた方」をクリックし、登録されたメールアドレスを入力してください。パスワード再設定用のリンクをお送りいたします。',
            isApproved: true,
          }
        ]
      },
      {
        content: '会員登録の方法を教えてください',
        category: 'アカウント',
        answers: [
          {
            content: 'ウェブサイトトップページの「新規会員登録」ボタンをクリックし、必要事項（お名前、メールアドレス、パスワード等）を入力してください。確認メールが送信されますので、記載されたリンクをクリックして登録を完了してください。',
            isApproved: true,
          }
        ]
      },
      {
        content: '注文のキャンセルはできますか？',
        category: '注文',
        answers: [
          {
            content: 'ご注文のキャンセルは、商品が発送前であれば可能です。マイページの注文履歴から該当の注文を選択し、「キャンセル」ボタンをクリックしてください。発送後のキャンセルはできませんが、返品として承ることが可能です。',
            isApproved: true,
          }
        ]
      }
    ];

    for (const questionData of questions) {
      const embedding = await SpeechService.createEmbedding(questionData.content);
      
      const question = await prisma.question.create({
        data: {
          content: questionData.content,
          category: questionData.category,
          embedding: JSON.stringify(embedding),
        },
      });

      for (const answerData of questionData.answers) {
        await prisma.answer.create({
          data: {
            content: answerData.content,
            isApproved: answerData.isApproved,
            questionId: question.id,
          },
        });
      }
    }

    console.log('テストデータの作成が完了しました');
  } catch (error) {
    console.error('テストデータの作成に失敗しました:', error);
    throw error;
  }
};