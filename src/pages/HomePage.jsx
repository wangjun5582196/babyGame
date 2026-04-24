import { useState } from 'react';
import { INITIALS_DATA, INITIAL_GROUPS } from '../data/initials';
import { useProgress } from '../hooks/useProgress';
import MiniCard from '../components/MiniCard';

export default function HomePage({ onStartGame }) {
  const { progress, masteredCount, resetProgress } = useProgress();
  const [showReset, setShowReset] = useState(false);
  const total = INITIALS_DATA.length;
  const pct = Math.round((masteredCount / total) * 100);

  function handleStart(filter) {
    const available = filter === 'unmastered'
      ? INITIALS_DATA.filter(item => !progress[item.id]?.mastered)
      : INITIALS_DATA;
    if (available.length === 0) {
      onStartGame({ filter: 'all' });
    } else {
      onStartGame({ filter });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-purple-100 px-4 py-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-2">🐾</div>
          <h1 className="text-4xl font-black text-purple-700 mb-1">声母游戏</h1>
          <p className="text-gray-500 text-lg">和小动物一起学拼音！</p>
        </div>

        {/* Progress bar */}
        <div className="bg-white rounded-3xl p-5 shadow-lg mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold text-gray-700">学习进度</span>
            <span className="font-black text-purple-600">{masteredCount} / {total}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-center text-sm text-gray-400 mt-2">
            {masteredCount === 0
              ? '开始你的第一个声母吧！'
              : masteredCount === total
              ? '🎊 全部掌握！厉害！'
              : `还有 ${total - masteredCount} 个声母需要练习`}
          </p>
        </div>

        {/* Start buttons */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => handleStart('unmastered')}
            className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500
                       text-white font-black text-xl shadow-lg
                       hover:from-purple-600 hover:to-pink-600
                       active:scale-95 transition-all duration-200"
          >
            🚀 开始练习
          </button>
          <button
            onClick={() => handleStart('all')}
            className="flex-1 py-4 rounded-2xl bg-white text-purple-600
                       font-bold text-xl shadow-lg border-2 border-purple-200
                       hover:bg-purple-50 active:scale-95 transition-all duration-200"
          >
            🔁 全部练习
          </button>
        </div>

        {/* Progress grid */}
        {INITIAL_GROUPS.map(group => (
          <div key={group.label} className="mb-6">
            <h3 className="text-sm font-bold text-gray-400 mb-2 ml-1">{group.label}</h3>
            <div className="grid grid-cols-4 gap-2">
              {group.initials.map(id => {
                const item = INITIALS_DATA.find(d => d.id === id);
                return (
                  <MiniCard
                    key={id}
                    item={item}
                    progressItem={progress[id]}
                    onClick={() => onStartGame({ filter: 'single', targetId: id })}
                  />
                );
              })}
            </div>
          </div>
        ))}

        {/* Reset */}
        <div className="text-center mt-6">
          {!showReset ? (
            <button
              onClick={() => setShowReset(true)}
              className="text-sm text-gray-300 hover:text-gray-500"
            >
              重置进度
            </button>
          ) : (
            <div className="bg-white rounded-2xl p-4 shadow">
              <p className="text-gray-600 mb-3">确定要清除所有进度吗？</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => { resetProgress(); setShowReset(false); }}
                  className="px-4 py-2 bg-red-500 text-white rounded-xl font-bold"
                >
                  确定清除
                </button>
                <button
                  onClick={() => setShowReset(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl font-bold"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-300 mt-6">
          提示：需要使用 Chrome 浏览器开启语音功能
        </p>
      </div>
    </div>
  );
}
