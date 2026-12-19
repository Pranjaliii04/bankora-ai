/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SpeedMathMode = 'mixed' | 'add' | 'sub' | 'mul' | 'div' | 'puzzle';

export type GameLifecycleState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

export interface SpeedMathQuestion {
  id: string;
  prompt: string;
  hint?: string;
  answer: number;
  choices?: string[]; // Used for quick puzzle mode
  inputMode: 'numeric' | 'choices';
  explanation: string;
  categoryLabel: string;
}

export interface VedicSutra {
  id: string;
  title: string;
  sanskritName: string;
  shortRule: string;
  bestUsedFor: string;
  exampleProblem: string;
  steps: string[];
  exampleAnswer: string;
}

export interface VedicQuestion {
  id: string;
  sutraId: string;
  prompt: string;
  hintStep: string;
  answer: number;
  explanation: string;
}

export type EnglishArcadeMode = 'vocab' | 'grammar' | 'phrases';

export interface EnglishArcadeQuestion {
  id: string;
  mode: EnglishArcadeMode;
  prompt: string;
  contextSentence?: string;
  options: string[];
  correctIndex: number;
  ruleOrMeaning: string;
}

export interface DailyVocabItem {
  id: string;
  term: string;
  kind: 'word' | 'phrase';
  partOfSpeech: string;
  meaning: string;
  examExample: string;
  memoryTip: string;
  nightQuestion: string;
  nightOptions: string[];
  nightCorrectIndex: number;
}

export interface DailyGameTasksStatus {
  date: string; // YYYY-MM-DD
  speedMathDone: boolean;
  vedicMathsDone: boolean;
  englishArcadeDone: boolean;
  morningWordsLearnedIds: string[]; // IDs of today's 5 words/phrases learned
  nightQuizDone: boolean;
  nightQuizScore: number | null;
  nightQuizTotal: number;
  nightMissedIds: string[];
}

export interface BrainGamesStats {
  totalRoundsPlayed: number;
  bestSpeedMathScore: number;
  bestSpeedMathAccuracy: number;
  vedicBestScore?: number;
  vedicBestAccuracy?: number;
  vedicSutrasCompleted: string[];
  englishBestScore: number;
  englishBestAccuracy?: number;
  dailyVocabStreakDays: number;
  streakDays?: number;
  lastCompletedDate: string | null;
  lastPlayedDate?: string | null;
  daily: DailyGameTasksStatus;
}
