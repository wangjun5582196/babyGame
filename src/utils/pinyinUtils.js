import { pinyin } from 'pinyin-pro';

/**
 * 从一个汉字获取声母
 * Returns: 'b', 'p', 'zh', 'sh' 等，或 '' (零声母)
 */
export function getInitialFromChar(char) {
  if (!char || !/[\u4e00-\u9fa5]/.test(char)) return null;
  try {
    const result = pinyin(char, { pattern: 'initial', toneType: 'none' }).trim();
    return result || '';
  } catch {
    return null;
  }
}

/**
 * 从语音识别文本提取声母（取第一个汉字的声母）
 */
export function extractInitialFromText(text) {
  if (!text) return null;
  for (const char of text) {
    if (/[\u4e00-\u9fa5]/.test(char)) {
      return getInitialFromChar(char);
    }
  }
  return null;
}

/**
 * 检查识别结果（多个备选）中是否有与目标声母匹配的
 * 返回 { match: boolean, recognized: string, detectedInitial: string }
 */
export function checkMatch(recognizedTexts, targetInitial) {
  for (const text of recognizedTexts) {
    const initial = extractInitialFromText(text);
    if (initial !== null && initial === targetInitial) {
      return { match: true, recognized: text, detectedInitial: initial };
    }
  }
  const first = recognizedTexts[0] || '';
  const detectedInitial = extractInitialFromText(first);
  return { match: false, recognized: first, detectedInitial };
}

/**
 * 用 TTS 朗读文字（普通话）
 */
export function speak(text, rate = 0.85) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = rate;
  window.speechSynthesis.speak(u);
}
