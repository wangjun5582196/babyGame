import { useState, useEffect, useCallback } from 'react';
import { INITIALS_DATA } from '../data/initials';
import { useProgress } from '../hooks/useProgress';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSound } from '../hooks/useSound';
import { checkMatch, speak } from '../utils/pinyinUtils';
import AnimalCard from '../components/AnimalCard';
import MicButton from '../components/MicButton';
import FeedbackBanner from '../components/FeedbackBanner';
import Confetti from '../components/Confetti';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function flatten(initial, examples) {
  return examples.map(ex => ({
    id: initial.id,
    bgColor: initial.bgColor,
    darkColor: initial.darkColor,
    ...ex,
  }));
}

function buildQueue(config, progress) {
  if (config.filter === 'single' && config.targetId) {
    const item = INITIALS_DATA.find(d => d.id === config.targetId);
    if (!item) return [];
    return [...item.examples]
      .sort((a, b) => a.difficulty - b.difficulty)
      .map(ex => ({ id: item.id, bgColor: item.bgColor, darkColor: item.darkColor, ...ex }));
  }

  if (config.filter === 'unmastered') {
    const unmastered = INITIALS_DATA.filter(item => !progress[item.id]?.mastered);
    const source = unmastered.length > 0 ? unmastered : INITIALS_DATA;
    return shuffle(
      source.flatMap(initial =>
        flatten(initial, initial.examples.filter(ex => ex.difficulty <= 2))
      )
    );
  }

  // 全部练习：由浅入深，同难度内随机
  return [1, 2, 3].flatMap(diff => {
    const words = INITIALS_DATA.flatMap(initial =>
      flatten(initial, initial.examples.filter(ex => ex.difficulty === diff))
    );
    return shuffle(words);
  });
}

// ─── 练习结束总结页 ───────────────────────────────────────────────
function SummaryScreen({ practiceCount, correctCount, masteredIds, maxCombo, onReplay, onBack }) {
  const accuracy = practiceCount > 0 ? Math.round((correctCount / practiceCount) * 100) : 0;
  const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-purple-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-sm w-full bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center gap-5">
        <div className="text-6xl">🎊</div>
        <h2 className="text-3xl font-black text-purple-700">练习完成！</h2>

        {/* 星级 */}
        <div className="flex gap-2 text-4xl">
          {[1, 2, 3].map(i => (
            <span key={i} className={i <= stars ? 'opacity-100' : 'opacity-20'}>⭐</span>
          ))}
        </div>

        {/* 正确率大圆 */}
        <div className="relative w-32 h-32">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#E9D5FF" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15.9" fill="none"
              stroke="#9333EA" strokeWidth="3"
              strokeDasharray={`${accuracy} ${100 - accuracy}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black text-purple-700">{accuracy}%</span>
            <span className="text-xs text-gray-400">正确率</span>
          </div>
        </div>

        {/* 数据卡片行 */}
        <div className="w-full grid grid-cols-3 gap-3">
          <div className="bg-purple-50 rounded-2xl p-3 text-center">
            <div className="text-2xl font-black text-purple-600">{practiceCount}</div>
            <div className="text-xs text-gray-500 mt-0.5">练习词</div>
          </div>
          <div className="bg-green-50 rounded-2xl p-3 text-center">
            <div className="text-2xl font-black text-green-600">{masteredIds.length}</div>
            <div className="text-xs text-gray-500 mt-0.5">新掌握</div>
          </div>
          <div className="bg-orange-50 rounded-2xl p-3 text-center">
            <div className="text-2xl font-black text-orange-500">🔥{maxCombo}</div>
            <div className="text-xs text-gray-500 mt-0.5">最高连击</div>
          </div>
        </div>

        {/* 本次新掌握声母 */}
        {masteredIds.length > 0 && (
          <div className="w-full bg-yellow-50 rounded-2xl p-3 text-center">
            <div className="text-xs text-gray-500 mb-1">本次掌握声母</div>
            <div className="flex flex-wrap gap-2 justify-center">
              {masteredIds.map(id => (
                <span key={id} className="bg-yellow-300 px-3 py-1 rounded-full font-black text-yellow-900">
                  {id} ⭐
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 按钮 */}
        <div className="flex gap-3 w-full">
          <button
            onClick={onReplay}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500
                       text-white font-black text-lg shadow-lg active:scale-95 transition-all"
          >
            🔁 再练一次
          </button>
          <button
            onClick={onBack}
            className="flex-1 py-3 rounded-2xl bg-white text-purple-600 font-bold text-lg
                       shadow-lg border-2 border-purple-200 active:scale-95 transition-all"
          >
            🏠 回首页
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── 主游戏页 ───────────────────────────────────────────────────
export default function GamePage({ config, onBack }) {
  const { progress, recordAttempt, getItem } = useProgress();
  const { isListening, error: speechError, isSupported, startListening } = useSpeechRecognition();
  const { playCorrect, playWrong, playMastered, playCombo } = useSound();

  const [queue] = useState(() => buildQueue(config, progress));
  const [queueIdx, setQueueIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [animState, setAnimState] = useState(null);

  // 本次练习统计
  const [practiceCount, setPracticeCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionCombo, setSessionCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [masteredThisSession, setMasteredThisSession] = useState([]);
  const [confettiActive, setConfettiActive] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const current = queue[queueIdx] ?? null;
  const progressItem = getItem(current?.id);

  // 切换词汇时自动朗读
  useEffect(() => {
    if (current) {
      const t = setTimeout(() => speak(current.word), 400);
      return () => clearTimeout(t);
    }
  }, [current?.id, current?.word]);

  const goNext = useCallback(() => {
    setFeedback(null);
    setAnimState(null);
    if (queueIdx < queue.length - 1) {
      setQueueIdx(i => i + 1);
    } else {
      setShowSummary(true);
    }
  }, [queueIdx, queue.length]);

  const handleMicPress = useCallback(() => {
    if (!current || isListening) return;

    startListening((alternatives) => {
      const { match, recognized } = checkMatch(alternatives, current.id);
      const result = recordAttempt(current.id, match);

      setPracticeCount(c => c + 1);

      if (match) {
        setCorrectCount(c => c + 1);
        const newCombo = sessionCombo + 1;
        setSessionCombo(newCombo);
        setMaxCombo(m => Math.max(m, newCombo));
        if (newCombo >= 3) playCombo();
        else playCorrect();
      } else {
        setSessionCombo(0);
        playWrong();
      }

      setAnimState(match ? 'correct' : 'wrong');

      if (result.justMastered) {
        playMastered();
        setConfettiActive(true);
        setTimeout(() => setConfettiActive(false), 2400);
        setMasteredThisSession(prev =>
          prev.includes(current.id) ? prev : [...prev, current.id]
        );
        setFeedback({ type: 'mastered', recognized, targetInitial: current.id });
        setTimeout(() => goNext(), 2600);
      } else if (match) {
        setFeedback({ type: 'correct', recognized, targetInitial: current.id });
        setTimeout(() => goNext(), 1500);
      } else {
        setFeedback({ type: 'wrong', recognized, targetInitial: current.id });
        setTimeout(() => setAnimState(null), 600);
        setTimeout(() => setFeedback(null), 2500);
      }
    });
  }, [current, isListening, startListening, recordAttempt, goNext,
      sessionCombo, playCorrect, playWrong, playMastered, playCombo]);

  // ── 结束总结页 ──
  if (showSummary) {
    return (
      <>
        <Confetti active={confettiActive} />
        <SummaryScreen
          practiceCount={practiceCount}
          correctCount={correctCount}
          masteredIds={masteredThisSession}
          maxCombo={maxCombo}
          onReplay={() => {
            setShowSummary(false);
            setQueueIdx(0);
            setPracticeCount(0);
            setCorrectCount(0);
            setSessionCombo(0);
            setMaxCombo(0);
            setMasteredThisSession([]);
            setFeedback(null);
            setAnimState(null);
          }}
          onBack={onBack}
        />
      </>
    );
  }

  if (!current) return null;

  const accuracy = practiceCount > 0 ? Math.round((correctCount / practiceCount) * 100) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-purple-100 px-4 py-6">
      <Confetti active={confettiActive} />

      <div className="max-w-sm mx-auto flex flex-col items-center gap-6">

        {/* 顶部栏 */}
        <div className="w-full flex justify-between items-center">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center
                       text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
          >
            ←
          </button>
          <div className="flex items-center gap-3 text-sm font-medium">
            <span className="text-gray-500">{queueIdx + 1} / {queue.length}</span>
            {accuracy !== null && (
              <span className="text-purple-500 font-bold">{accuracy}% 正确</span>
            )}
            {sessionCombo >= 3 && (
              <span className="text-orange-500 font-black animate-pop-in">
                🔥{sessionCombo}
              </span>
            )}
          </div>
          <div className="w-10" />
        </div>

        {/* 进度条 */}
        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-500"
            style={{ width: `${((queueIdx) / queue.length) * 100}%` }}
          />
        </div>

        {/* 词汇卡片 */}
        <AnimalCard
          item={current}
          streakCount={progressItem.streak}
          animState={animState}
        />

        {/* 提示语 */}
        <p className="text-gray-600 font-medium text-center text-lg">
          大声说出这个词吧！👆
        </p>

        {/* 反馈横幅 */}
        {feedback ? (
          <FeedbackBanner
            feedbackType={feedback.type}
            recognizedText={feedback.recognized}
            targetInitial={feedback.targetInitial}
            comboCount={sessionCombo}
          />
        ) : (
          <div className="h-[72px]" />
        )}

        {/* 麦克风按钮 */}
        {!isSupported ? (
          <div className="bg-orange-100 border border-orange-300 rounded-2xl p-4 text-center text-orange-700">
            请使用 Chrome 浏览器开启语音功能
          </div>
        ) : (
          <MicButton
            isListening={isListening}
            onClick={handleMicPress}
            disabled={isListening || feedback?.type === 'correct' || feedback?.type === 'mastered'}
          />
        )}

        {speechError && (
          <p className="text-red-500 text-sm text-center">{speechError}</p>
        )}

        {/* 跳过 */}
        <button
          onClick={goNext}
          className="text-gray-400 text-sm hover:text-gray-600 active:scale-95 transition-all"
        >
          跳过这个 →
        </button>
      </div>
    </div>
  );
}
