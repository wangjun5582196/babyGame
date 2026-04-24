export default function MicButton({ isListening, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-28 h-28 rounded-full flex items-center justify-center
        text-5xl font-bold shadow-xl transition-all duration-200
        active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
        ${isListening
          ? 'bg-red-500 text-white scale-110'
          : 'bg-white text-red-500 hover:bg-red-50 border-4 border-red-400'
        }
      `}
      aria-label={isListening ? '正在聆听' : '点击说话'}
    >
      {isListening ? '🎤' : '🎙️'}
      {isListening && (
        <>
          <span className="absolute inset-0 rounded-full bg-red-400 opacity-40 animate-ping" />
          <span className="absolute inset-[-8px] rounded-full border-4 border-red-300 opacity-60 animate-ping [animation-delay:0.3s]" />
        </>
      )}
    </button>
  );
}
