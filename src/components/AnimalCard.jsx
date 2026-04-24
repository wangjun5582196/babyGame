import { speak } from '../utils/pinyinUtils';

const DIFF_CONFIG = {
  1: { label: '基础', bg: 'bg-green-400' },
  2: { label: '进阶', bg: 'bg-yellow-400' },
  3: { label: '高级', bg: 'bg-orange-500' },
};

function HighlightedPinyin({ pinyin, initialId, darkColor }) {
  const id = initialId.toLowerCase();
  if (pinyin.toLowerCase().startsWith(id)) {
    return (
      <span>
        <span className="font-black" style={{ color: darkColor }}>
          {pinyin.slice(0, id.length)}
        </span>
        <span className="text-gray-500">{pinyin.slice(id.length)}</span>
      </span>
    );
  }
  return <span className="text-gray-500">{pinyin}</span>;
}

export default function AnimalCard({ item, streakCount = 0, animState }) {
  const handleSpeak = () => speak(item.word);
  const diff = DIFF_CONFIG[item.difficulty] ?? DIFF_CONFIG[1];

  return (
    <div
      className={`
        relative rounded-3xl p-8 shadow-2xl flex flex-col items-center gap-3 w-full
        transition-all duration-300
        ${animState === 'correct' ? 'animate-bounce-in scale-105' : ''}
        ${animState === 'wrong' ? 'animate-shake' : ''}
      `}
      style={{ backgroundColor: item.bgColor }}
    >
      {/* Difficulty badge — top left */}
      <div className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs text-white font-bold ${diff.bg}`}>
        {diff.label}
      </div>

      {/* Streak stars — top right */}
      {streakCount > 0 && (
        <div className="absolute top-3 right-3 flex gap-0.5">
          {[1, 2, 3].map(i => (
            <span
              key={i}
              className={`text-lg transition-all duration-300 ${i <= streakCount ? 'opacity-100' : 'opacity-20'}`}
            >
              ⭐
            </span>
          ))}
        </div>
      )}

      {/* Emoji */}
      <div className="text-9xl leading-none select-none animate-float mt-2">
        {item.emoji}
      </div>

      {/* Chinese word */}
      <div className="text-4xl font-bold" style={{ color: item.darkColor }}>
        {item.word}
      </div>

      {/* Pinyin — initial letter highlighted */}
      <div className="text-xl font-medium tracking-wide">
        <HighlightedPinyin
          pinyin={item.pinyin}
          initialId={item.id}
          darkColor={item.darkColor}
        />
      </div>

      {/* Initial letter box */}
      <div
        className="px-6 py-2 rounded-2xl mt-1"
        style={{ backgroundColor: item.darkColor }}
      >
        <span className="text-4xl font-black text-white tracking-widest">
          {item.id}
        </span>
      </div>

      {/* Speak button */}
      <button
        onClick={handleSpeak}
        className="mt-1 w-10 h-10 rounded-full bg-white/60 hover:bg-white/90
                   flex items-center justify-center text-xl shadow transition-all
                   active:scale-95"
        title="听发音"
      >
        🔊
      </button>
    </div>
  );
}
