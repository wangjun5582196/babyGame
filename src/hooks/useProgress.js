import { useState, useRef, useCallback } from 'react';

const STORAGE_KEY = 'shengmu_progress_v1';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useProgress() {
  const [progress, setProgress] = useState(loadProgress);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Records an attempt and returns { streak, mastered, justMastered }
  const recordAttempt = useCallback((initialId, correct) => {
    const current = progressRef.current[initialId] || { attempts: 0, streak: 0, mastered: false };
    const newStreak = correct ? current.streak + 1 : 0;
    const justMastered = correct && !current.mastered && newStreak >= 3;
    const updated = {
      attempts: current.attempts + 1,
      streak: newStreak,
      mastered: current.mastered || justMastered,
    };
    const next = { ...progressRef.current, [initialId]: updated };
    progressRef.current = next;
    saveProgress(next);
    setProgress(next);
    return { streak: newStreak, mastered: updated.mastered, justMastered };
  }, []);

  const resetProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    progressRef.current = {};
    setProgress({});
  }, []);

  const getItem = useCallback((initialId) => {
    return progressRef.current[initialId] || { attempts: 0, streak: 0, mastered: false };
  }, []);

  const masteredCount = Object.values(progress).filter(p => p.mastered).length;
  const totalAttempts = Object.values(progress).reduce((sum, p) => sum + p.attempts, 0);

  return { progress, recordAttempt, resetProgress, getItem, masteredCount, totalAttempts };
}
