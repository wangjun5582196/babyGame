import { useState, useRef, useCallback } from 'react';

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const startListening = useCallback((onResult) => {
    if (!isSupported) {
      setError('请使用 Chrome 浏览器以支持语音识别');
      return;
    }
    setError(null);

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'zh-CN';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 5;

    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onerror = (e) => {
      setIsListening(false);
      if (e.error === 'not-allowed') {
        setError('请允许麦克风权限');
      } else if (e.error !== 'no-speech') {
        setError('识别失败，请重试');
      }
    };
    rec.onresult = (e) => {
      const alternatives = Array.from(e.results[0]).map(r => r.transcript.trim());
      onResult(alternatives);
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  return { isListening, error, isSupported, startListening, stopListening };
}
