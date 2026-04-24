import { useRef, useCallback } from 'react';

function getCtx(ref) {
  if (!ref.current) {
    try {
      ref.current = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return ref.current;
}

function tone(ctx, freq, startTime, duration, gainPeak = 0.3, type = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

export function useSound() {
  const ctxRef = useRef(null);

  // 答对：清脆上升三和弦
  const playCorrect = useCallback(() => {
    const ctx = getCtx(ctxRef);
    if (!ctx) return;
    const t = ctx.currentTime;
    tone(ctx, 523.25, t,        0.35, 0.25);
    tone(ctx, 659.25, t + 0.05, 0.35, 0.25);
    tone(ctx, 783.99, t + 0.10, 0.45, 0.30);
  }, []);

  // 答错：低沉短促
  const playWrong = useCallback(() => {
    const ctx = getCtx(ctxRef);
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.25);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.start(t);
    osc.stop(t + 0.25);
  }, []);

  // 掌握：欢快上行琶音
  const playMastered = useCallback(() => {
    const ctx = getCtx(ctxRef);
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      tone(ctx, freq, t + i * 0.10, 0.5, 0.35);
    });
  }, []);

  // 连击：短促激励音
  const playCombo = useCallback(() => {
    const ctx = getCtx(ctxRef);
    if (!ctx) return;
    const t = ctx.currentTime;
    [659.25, 783.99, 1046.5].forEach((freq, i) => {
      tone(ctx, freq, t + i * 0.07, 0.25, 0.22);
    });
  }, []);

  return { playCorrect, playWrong, playMastered, playCombo };
}
