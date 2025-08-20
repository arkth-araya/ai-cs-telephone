import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { questionsApi } from '../services/api';
import { QuestionData, AnswerData } from '../types';

const Questions: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionData | null>(null);
  const [newQuestion, setNewQuestion] = useState({ content: '', category: '' });
  const [newAnswer, setNewAnswer] = useState('');
  const [editingAnswer, setEditingAnswer] = useState<AnswerData | null>(null);

  const queryClient = useQueryClient();

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['questions'],
    queryFn: () => questionsApi.getQuestions().then(res => res.data),
  });

  const createQuestionMutation = useMutation({
    mutationFn: questionsApi.createQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setIsCreateModalOpen(false);
      setNewQuestion({ content: '', category: '' });
    },
  });

  const createAnswerMutation = useMutation({
    mutationFn: ({ questionId, data }: { questionId: string; data: any }) =>
      questionsApi.createAnswer(questionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setNewAnswer('');
    },
  });

  const updateAnswerMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      questionsApi.updateAnswer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setEditingAnswer(null);
    },
  });

  const generateAIAnswerMutation = useMutation({
    mutationFn: questionsApi.generateAIAnswer,
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: questionsApi.deleteQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setSelectedQuestion(null);
    },
  });

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (newQuestion.content.trim()) {
      createQuestionMutation.mutate({
        content: newQuestion.content,
        category: newQuestion.category || undefined,
      });
    }
  };

  const handleCreateAnswer = (questionId: string) => {
    if (newAnswer.trim()) {
      createAnswerMutation.mutate({
        questionId,
        data: { content: newAnswer, isApproved: false },
      });
    }
  };

  const handleGenerateAIAnswer = async (question: QuestionData) => {
    try {
      const response = await generateAIAnswerMutation.mutateAsync(question.content);
      setNewAnswer(response.data.answer);
    } catch (error) {
      console.error('AI回答生成エラー:', error);
    }
  };

  const handleApproveAnswer = (answer: AnswerData) => {
    updateAnswerMutation.mutate({
      id: answer.id,
      data: { ...answer, isApproved: !answer.isApproved },
    });
  };

  if (isLoading) {
    return <div className="flex justify-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">質問管理</h2>
          <p className="mt-1 text-sm text-gray-600">
            カスタマーサポートの質問と回答を管理
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          新しい質問を追加
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">質問一覧</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {questions.map((question) => (
                  <div
                    key={question.id}
                    onClick={() => setSelectedQuestion(question)}
                    className={`p-3 rounded cursor-pointer transition-colors ${
                      selectedQuestion?.id === question.id
                        ? 'bg-blue-50 border-blue-200'
                        : 'bg-gray-50 hover:bg-gray-100'
                    } border`}
                  >
                    <p className="text-sm font-medium text-gray-900 line-clamp-2">
                      {question.content}
                    </p>
                    {question.category && (
                      <span className="inline-block mt-1 px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">
                        {question.category}
                      </span>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      回答数: {question.answers?.length || 0}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedQuestion ? (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">質問詳細</h3>
                    {selectedQuestion.category && (
                      <span className="inline-block mt-1 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                        {selectedQuestion.category}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => deleteQuestionMutation.mutate(selectedQuestion.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    削除
                  </button>
                </div>

                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">質問内容</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded">
                    {selectedQuestion.content}
                  </p>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium text-gray-900">回答</h4>
                    <button
                      onClick={() => handleGenerateAIAnswer(selectedQuestion)}
                      disabled={generateAIAnswerMutation.isPending}
                      className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 disabled:opacity-50"
                    >
                      {generateAIAnswerMutation.isPending ? '生成中...' : 'AI回答生成'}
                    </button>
                  </div>

                  {selectedQuestion.answers?.map((answer) => (
                    <div key={answer.id} className="mb-3 p-3 border rounded">
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`px-2 py-1 text-xs rounded ${
                            answer.isApproved
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {answer.isApproved ? '承認済み' : '未承認'}
                        </span>
                        <div className="space-x-2">
                          <button
                            onClick={() => handleApproveAnswer(answer)}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            {answer.isApproved ? '承認解除' : '承認'}
                          </button>
                          <button
                            onClick={() => setEditingAnswer(answer)}
                            className="text-gray-600 hover:text-gray-800 text-sm"
                          >
                            編集
                          </button>
                        </div>
                      </div>

                      {editingAnswer?.id === answer.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={editingAnswer.content}
                            onChange={(e) =>
                              setEditingAnswer({ ...editingAnswer, content: e.target.value })
                            }
                            className="w-full p-2 border rounded"
                            rows={3}
                          />
                          <div className="space-x-2">
                            <button
                              onClick={() =>
                                updateAnswerMutation.mutate({
                                  id: editingAnswer.id,
                                  data: editingAnswer,
                                })
                              }
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                            >
                              保存
                            </button>
                            <button
                              onClick={() => setEditingAnswer(null)}
                              className="bg-gray-600 text-white px-3 py-1 rounded text-sm"
                            >
                              キャンセル
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-700">{answer.content}</p>
                      )}
                    </div>
                  ))}

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      新しい回答を追加
                    </label>
                    <textarea
                      value={newAnswer}
                      onChange={(e) => setNewAnswer(e.target.value)}
                      className="w-full p-3 border rounded-md"
                      rows={3}
                      placeholder="回答を入力してください..."
                    />
                    <button
                      onClick={() => handleCreateAnswer(selectedQuestion.id)}
                      disabled={!newAnswer.trim() || createAnswerMutation.isPending}
                      className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      回答を追加
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6 text-center text-gray-500">
                質問を選択してください
              </div>
            </div>
          )}
        </div>
      </div>

      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">新しい質問を追加</h3>
            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  質問内容
                </label>
                <textarea
                  value={newQuestion.content}
                  onChange={(e) => setNewQuestion({ ...newQuestion, content: e.target.value })}
                  className="w-full p-3 border rounded-md"
                  rows={3}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  カテゴリ（任意）
                </label>
                <input
                  type="text"
                  value={newQuestion.category}
                  onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={createQuestionMutation.isPending}
                  className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {createQuestionMutation.isPending ? '作成中...' : '作成'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 bg-gray-600 text-white py-2 rounded hover:bg-gray-700"
                >
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Questions;