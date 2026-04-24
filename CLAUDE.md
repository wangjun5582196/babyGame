# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (Vite HMR)
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run lint       # ESLint check
```

## Architecture

**Tech Stack:** React 19 + Vite 8, Tailwind CSS v4 (via `@tailwindcss/vite`), `pinyin-pro` for pinyin parsing. No router — page switching is managed by a single `useState` in `App.jsx`.

**Two pages, no router:**
- `HomePage` — shows overall progress, a grid of all 23 initials grouped by phonetic category, and start-game buttons
- `GamePage` — the active practice session; also renders an inline `SummaryScreen` at queue end

**Navigation flow:** `App.jsx` holds `page` state (`'home'` | `'game'`) and a `gameConfig` object (`{ filter, targetId? }`). `HomePage` calls `onStartGame(cfg)` → `App` sets both and renders `GamePage`. `GamePage` calls `onBack()` to return.

**Game queue modes** (`GamePage.jsx` → `buildQueue`):
- `filter: 'unmastered'` — shuffled difficulty-1/2 words for un-mastered initials
- `filter: 'all'` — all words sorted by difficulty (1 → 2 → 3), shuffled within each level
- `filter: 'single', targetId: 'zh'` — all examples for one initial, sorted by difficulty

**Data layer** (`src/data/initials.js`):
- `INITIALS_DATA` — array of 23 initial objects, each with `id`, colors (`bgColor`, `darkColor`), emoji, and `examples[]` (word/pinyin/emoji/difficulty 1–3)
- `INITIAL_GROUPS` — phonetic groupings (双唇音/舌尖音/舌根音/舌面音/翘舌音/平舌音/半元音) used for the home page grid

**Key hooks:**
- `useProgress` (`src/hooks/useProgress.js`) — persists to `localStorage` under key `shengmu_progress_v1`. A initial is "mastered" when it reaches 3 consecutive correct answers (`streak >= 3`). Returns `recordAttempt(id, correct)`, `getItem(id)`, `resetProgress()`, `masteredCount`.
- `useSpeechRecognition` (`src/hooks/useSpeechRecognition.js`) — wraps `webkitSpeechRecognition` (Chrome only), `lang: 'zh-CN'`, `maxAlternatives: 5`. Calls `onResult(alternatives[])` with up to 5 transcript candidates.
- `useSound` (`src/hooks/useSound.js`) — synthesizes all audio via Web Audio API (no audio files). Lazy-initializes `AudioContext` on first use.

**Speech matching** (`src/utils/pinyinUtils.js`):
- `checkMatch(alternatives[], targetInitial)` — iterates all SR alternatives; extracts the initial of the first Chinese character via `pinyin-pro`, returns `{ match, recognized, detectedInitial }`. Uses multi-alternative fallback to improve recognition accuracy.
- `speak(text, rate=0.85)` — TTS via `SpeechSynthesisUtterance` at `zh-CN`.

**Mastery logic:**
Correct answers increment `streak`; wrong resets it to 0. `justMastered` fires when `streak` reaches 3 for the first time — triggers confetti, `playMastered()` sound, and a 2.6 s auto-advance.

## Browser Requirement

Speech recognition requires Chrome (or Chromium-based browsers). The app shows a fallback message for unsupported browsers instead of the mic button.
