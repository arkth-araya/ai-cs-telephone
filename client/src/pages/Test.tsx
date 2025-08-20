import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { questionsApi } from '../services/api';

const Test: React.FC = () => {
  const [query, setQuery] = useState('');
  const [testAnswer, setTestAnswer] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [aiResponse, setAiResponse] = useState('');

  const searchMutation = useMutation({
    mutationFn: (query: string) => questionsApi.searchQuestions(query, 5),
    onSuccess: (response) => {
      setSearchResults(response.data.questions);
    },
  });

  const generateAnswerMutation = useMutation({
    mutationFn: ({ questionContent, existingAnswer }: { questionContent: string; existingAnswer?: string }) =>
      questionsApi.generateAIAnswer(questionContent, existingAnswer),
    onSuccess: (response) => {
      setAiResponse(response.data.answer);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      searchMutation.mutate(query);
    }
  };

  const handleGenerateAnswer = () => {
    if (query.trim()) {
      generateAnswerMutation.mutate({
        questionContent: query,
        existingAnswer: testAnswer || undefined,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">システムテスト</h2>
        <p className="mt-1 text-sm text-gray-600">
          質問検索とAI回答生成のテスト
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">質問入力</h3>
            
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  顧客からの質問
                </label>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md"
                  rows={3}
                  placeholder="例：製品の返品方法を教えてください"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  既存の回答（任意）
                </label>
                <textarea
                  value={testAnswer}
                  onChange={(e) => setTestAnswer(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md"
                  rows={2}
                  placeholder="既存の回答を入力すると、それを改善した回答を生成します"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={!query.trim() || searchMutation.isPending}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {searchMutation.isPending ? '検索中...' : '類似質問を検索'}
                </button>
                
                <button
                  type="button"
                  onClick={handleGenerateAnswer}
                  disabled={!query.trim() || generateAnswerMutation.isPending}
                  className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:opacity-50"
                >
                  {generateAnswerMutation.isPending ? '生成中...' : 'AI回答生成'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">AI生成回答</h3>
            
            {aiResponse ? (
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <h4 className="font-medium text-green-800 mb-2">生成された回答:</h4>
                <p className="text-green-700">{aiResponse}</p>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4 text-center text-gray-500">
                質問を入力してAI回答生成ボタンを押してください
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">類似質問検索結果</h3>
          
          {searchResults.length > 0 ? (
            <div className="space-y-4">
              {searchResults.map((result) => (
                <div key={result.question.id} className="border border-gray-200 rounded-md p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">
                      類似度: {(result.similarity * 100).toFixed(1)}%
                    </h4>
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        result.similarity > 0.8
                          ? 'bg-green-100 text-green-800'
                          : result.similarity > 0.6
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {result.similarity > 0.8 ? '高' : result.similarity > 0.6 ? '中' : '低'}
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <h5 className="font-medium text-gray-700 mb-1">質問:</h5>
                    <p className="text-gray-600">{result.question.content}</p>
                  </div>
                  
                  {result.question.answers && result.question.answers.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-700 mb-1">回答:</h5>
                      {result.question.answers
                        .filter((answer: any) => answer.isApproved)
                        .slice(0, 1)
                        .map((answer: any) => (
                          <p key={answer.id} className="text-gray-600 bg-gray-50 p-2 rounded">
                            {answer.content}
                          </p>
                        ))}
                    </div>
                  )}
                  
                  {result.question.category && (
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                        {result.question.category}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              質問を検索してください
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Test;