/**
 * Small card for the progress grid on home page
 */
export default function MiniCard({ item, progressItem, onClick }) {
  const mastered = progressItem?.mastered ?? false;
  const streak = progressItem?.streak ?? 0;
  const firstWord = item.examples?.[0]?.word ?? item.id;

  return (
    <button
      onClick={onClick}
      className={`
        relative rounded-2xl p-3 flex flex-col items-center gap-1
        transition-all duration-200 hover:scale-105 active:scale-95
        shadow-md border-2
        ${mastered ? 'border-yellow-400' : 'border-transparent'}
      `}
      style={{ backgroundColor: item.bgColor }}
      title={`${item.id} - ${firstWord}`}
    >
      {mastered && (
        <span className="absolute -top-2 -right-2 text-lg">⭐</span>
      )}
      <span className="text-3xl leading-none">{item.emoji}</span>
      <span
        className="text-xl font-black"
        style={{ color: item.darkColor }}
      >
        {item.id}
      </span>
      {!mastered && streak > 0 && (
        <div className="flex gap-0.5">
          {[1, 2, 3].map(i => (
            <span key={i} className={`w-1.5 h-1.5 rounded-full ${i <= streak ? 'bg-orange-400' : 'bg-gray-200'}`} />
          ))}
        </div>
      )}
    </button>
  );
}
