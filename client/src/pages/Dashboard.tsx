import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { callsApi, questionsApi } from '../services/api';
import { CallStatus } from '../types';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

const Dashboard: React.FC = () => {
  const { data: recentCalls } = useQuery({
    queryKey: ['calls', { limit: 10 }],
    queryFn: () => callsApi.getCalls(undefined, 10).then(res => res.data),
  });

  const { data: questions } = useQuery({
    queryKey: ['questions'],
    queryFn: () => questionsApi.getQuestions().then(res => res.data),
  });

  const getStatusColor = (status: CallStatus) => {
    switch (status) {
      case CallStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      case CallStatus.IN_PROGRESS:
        return 'bg-blue-100 text-blue-800';
      case CallStatus.PROCESSING:
        return 'bg-yellow-100 text-yellow-800';
      case CallStatus.FAILED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: CallStatus) => {
    switch (status) {
      case CallStatus.INITIATED:
        return '開始';
      case CallStatus.IN_PROGRESS:
        return '進行中';
      case CallStatus.PROCESSING:
        return '処理中';
      case CallStatus.COMPLETED:
        return '完了';
      case CallStatus.FAILED:
        return '失敗';
      case CallStatus.CANCELLED:
        return 'キャンセル';
      default:
        return status;
    }
  };

  const callStats = recentCalls ? {
    total: recentCalls.length,
    completed: recentCalls.filter(call => call.status === CallStatus.COMPLETED).length,
    processing: recentCalls.filter(call => call.status === CallStatus.PROCESSING).length,
    failed: recentCalls.filter(call => call.status === CallStatus.FAILED).length,
  } : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">ダッシュボード</h2>
        <p className="mt-1 text-sm text-gray-600">
          システムの概要と最新の状況
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">📞</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    総通話数
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {callStats?.total || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">✓</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    完了済み
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {callStats?.completed || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">⏳</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    処理中
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {callStats?.processing || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">❓</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    登録質問数
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {questions?.length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            最近の通話
          </h3>
          {recentCalls && recentCalls.length > 0 ? (
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      電話番号
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ステータス
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      日時
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      内容
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentCalls.map((call) => (
                    <tr key={call.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {call.customerPhone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(call.status)}`}
                        >
                          {getStatusText(call.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(call.createdAt), 'MM/dd HH:mm', { locale: ja })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {call.transcript || '音声認識待ち'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">通話履歴がありません</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;