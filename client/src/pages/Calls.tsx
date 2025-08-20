import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { callsApi } from '../services/api';
import { CallStatus } from '../types';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

const Calls: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<CallStatus | 'ALL'>('ALL');
  
  const { data: calls = [], isLoading } = useQuery({
    queryKey: ['calls', statusFilter],
    queryFn: () => callsApi.getCalls(statusFilter === 'ALL' ? undefined : statusFilter).then(res => res.data),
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

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '-';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return <div className="flex justify-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">通話履歴</h2>
        <p className="mt-1 text-sm text-gray-600">
          すべての顧客との通話記録
        </p>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ステータスフィルタ
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CallStatus | 'ALL')}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="ALL">すべて</option>
              <option value={CallStatus.INITIATED}>開始</option>
              <option value={CallStatus.IN_PROGRESS}>進行中</option>
              <option value={CallStatus.PROCESSING}>処理中</option>
              <option value={CallStatus.COMPLETED}>完了</option>
              <option value={CallStatus.FAILED}>失敗</option>
              <option value={CallStatus.CANCELLED}>キャンセル</option>
            </select>
          </div>

          {calls.length > 0 ? (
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
                      通話時間
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      内容
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {calls.map((call) => (
                    <tr key={call.id} className="hover:bg-gray-50">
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
                        {format(new Date(call.createdAt), 'yyyy/MM/dd HH:mm', { locale: ja })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDuration(call.duration)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                        <div className="space-y-1">
                          {call.transcript && (
                            <div>
                              <span className="font-medium">質問:</span>
                              <p className="truncate">{call.transcript}</p>
                            </div>
                          )}
                          {call.answer && (
                            <div>
                              <span className="font-medium">回答:</span>
                              <p className="truncate">{call.answer.content}</p>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          onClick={() => {
                            // 詳細モーダル表示の実装
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          詳細
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {statusFilter === 'ALL' ? '通話履歴がありません' : `${getStatusText(statusFilter as CallStatus)}の通話がありません`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calls;