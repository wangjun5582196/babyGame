const CORRECT_MSGS = [
  '真棒！👏', '棒极了！🌟', '太厉害了！⚡', '完美！✨',
  '好样的！🎯', '读得真准！🎵', '超级棒！🚀', '答对啦！🎊',
];

const WRONG_MSGS = [
  '再试一次！💪', '没关系，加油！🌈', '继续努力！🔥', '再来一下！😄',
];

const COMBO_LABELS = {
  3: '🔥 3连胜！',
  5: '⚡ 5连胜！',
  7: '🌟 7连胜！',
  10: '👑 10连胜！',
};

function getComboLabel(n) {
  if (n >= 10) return COMBO_LABELS[10];
  if (n >= 7)  return COMBO_LABELS[7];
  if (n >= 5)  return COMBO_LABELS[5];
  if (n >= 3)  return COMBO_LABELS[3];
  return null;
}

let correctIdx = 0;
let wrongIdx = 0;

/**
 * feedbackType: 'correct' | 'wrong' | 'mastered'
 * comboCount: number of consecutive correct answers this session
 */
export default function FeedbackBanner({ feedbackType, recognizedText, targetInitial, comboCount = 0 }) {
  if (!feedbackType) return null;

  if (feedbackType === 'correct') {
    const msg = CORRECT_MSGS[correctIdx++ % CORRECT_MSGS.length];
    const comboLabel = getComboLabel(comboCount);
    return (
      <div className="border-2 border-green-400 rounded-2xl px-6 py-3 text-center shadow-lg bg-green-100 animate-bounce-in w-full">
        <div className="text-3xl mb-0.5">✅</div>
        <div className="text-xl font-bold text-gray-800">{msg}</div>
        {comboLabel && (
          <div className="mt-1 text-sm font-black text-orange-500 animate-pop-in">{comboLabel}</div>
        )}
      </div>
    );
  }

  if (feedbackType === 'wrong') {
    const msg = WRONG_MSGS[wrongIdx++ % WRONG_MSGS.length];
    return (
      <div className="border-2 border-orange-400 rounded-2xl px-6 py-3 text-center shadow-lg bg-orange-100 animate-bounce-in w-full">
        <div className="text-3xl mb-0.5">🔄</div>
        <div className="text-xl font-bold text-gray-800">{msg}</div>
        <div className="text-sm text-gray-600 mt-1">
          {recognizedText
            ? `我听到「${recognizedText}」，声母是 ${targetInitial}`
            : `声母是 ${targetInitial}，再试一次！`}
        </div>
      </div>
    );
  }

  if (feedbackType === 'mastered') {
    return (
      <div className="border-2 border-yellow-400 rounded-2xl px-6 py-3 text-center shadow-lg bg-yellow-100 animate-bounce-in w-full">
        <div className="text-3xl mb-0.5">🎉</div>
        <div className="text-xl font-bold text-gray-800">
          太棒了！掌握声母「{targetInitial}」！
        </div>
        <div className="text-sm text-gray-600 mt-1">连续答对3次，获得小星星！⭐</div>
      </div>
    );
  }

  return null;
}
