/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid3X3,
  Eye,
  EyeOff,
  Lightbulb,
  Shuffle,
  Zap,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Delete,
  CornerDownLeft,
  Trophy,
  Flame,
} from 'lucide-react';
import { playGameSound } from '../../utils/gameAudio.ts';

interface TablesSquaresCubesGameProps {
  userId: string;
  onSprintComplete?: (summary: { focus: string; score: number; accuracy: number }) => void;
}

type MainSection = 'vault' | 'memory-match' | 'recall-sprint';
type VaultKind = 'tables' | 'squares' | 'cubes';
type DeckFocus = 'mixed' | 'tables' | 'squares' | 'cubes';

interface MatchTile {
  uid: string;
  pairId: string;
  label: string;
  kind: 'question' | 'answer';
}

interface RecallQuestion {
  id: string;
  prompt: string;
  answer: number;
  tip: string;
  tag: string;
}

function getTableMemoryTip(n: number): string {
  if (n === 19) return '19×k trick: Multiply 20×k and subtract k (e.g. 19×7 = 140 − 7 = 133).';
  if (n === 18) return '18×k trick: Multiply 20×k and subtract 2×k (e.g. 18×6 = 120 − 12 = 108).';
  if (n === 17) return '17×k trick: Do 10×k + 7×k mentally (17×8 = 80 + 56 = 136).';
  if (n === 15) return '15×k trick: Add half of k to k, then multiply by 10 (15×8 = (8+4)×10 = 120).';
  if (n === 25) return '25×k trick: Divide k by 4 and attach 00 (25×16 = 400).';
  if (n >= 21 && n <= 29) return `${n}×k trick: Split as (${Math.floor(n / 10) * 10}×k) + (${n % 10}×k).`;
  if (n === 11) return '11×k trick: Double digit for 1–9; for 2 digits add neighbors in the middle.';
  return `Build speed by anchoring ×5 (${n * 5}) and ×10 (${n * 10}), then stepping ±${n}.`;
}

function buildMemoryDeck(focus: DeckFocus): MatchTile[] {
  const pairs: Array<{ id: string; q: string; a: string }> = [];
  const usedQ = new Set<string>();

  const addPair = (q: string, a: string) => {
    if (usedQ.has(q) || usedQ.has(a)) return false;
    usedQ.add(q);
    usedQ.add(a);
    pairs.push({ id: `pair_${pairs.length}_${q}`, q, a });
    return true;
  };

  let guard = 0;
  while (pairs.length < 8 && guard < 200) {
    guard++;
    const pickKind =
      focus === 'mixed'
        ? (['tables', 'squares', 'cubes'][guard % 3] as Exclude<DeckFocus, 'mixed'>)
        : focus;

    if (pickKind === 'tables') {
      const n = 12 + Math.floor(Math.random() * 18); // 12..29
      const m = 3 + Math.floor(Math.random() * 7); // 3..9
      addPair(`${n} × ${m}`, String(n * m));
    } else if (pickKind === 'squares') {
      const n = 11 + Math.floor(Math.random() * 25); // 11..35
      addPair(`${n}²`, String(n * n));
    } else {
      const n = 4 + Math.floor(Math.random() * 15); // 4..18
      addPair(`${n}³`, String(n * n * n));
    }
  }

  const tiles: MatchTile[] = [];
  pairs.forEach((p) => {
    tiles.push({ uid: `${p.id}_q`, pairId: p.id, label: p.q, kind: 'question' });
    tiles.push({ uid: `${p.id}_a`, pairId: p.id, label: p.a, kind: 'answer' });
  });

  return tiles.sort(() => Math.random() - 0.5);
}

function generateRecallQuestion(focus: DeckFocus): RecallQuestion {
  const id = `rq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const active =
    focus === 'mixed'
      ? (['tables', 'squares', 'cubes'][Math.floor(Math.random() * 3)] as Exclude<DeckFocus, 'mixed'>)
      : focus;

  if (active === 'tables') {
    const n = 12 + Math.floor(Math.random() * 19); // 12..30
    const m = 2 + Math.floor(Math.random() * 8); // 2..9
    return {
      id,
      prompt: `${n} × ${m} = ?`,
      answer: n * m,
      tip: getTableMemoryTip(n),
      tag: `Table of ${n}`,
    };
  }

  if (active === 'squares') {
    const n = 11 + Math.floor(Math.random() * 30); // 11..40
    return {
      id,
      prompt: `${n}² = ?`,
      answer: n * n,
      tip:
        n >= 31
          ? `Near-50 trick: (50−${50 - n})² -> ${25 - (50 - n)} hundreds + ${(50 - n) * (50 - n)} = ${n * n}.`
          : `Anchor nearby squares: ${n - 1}²=${(n - 1) ** 2}, ${n}²=${n * n}, ${n + 1}²=${(n + 1) ** 2}.`,
      tag: `Square (11²–40²)`,
    };
  }

  const n = 3 + Math.floor(Math.random() * 18); // 3..20
  return {
    id,
    prompt: `${n}³ = ?`,
    answer: n * n * n,
    tip: `${n}² = ${n * n}, then multiply by ${n} -> ${n * n * n}. Last digit matches ${n % 10}³ (${(n % 10) ** 3 % 10}).`,
    tag: `Cube (3³–20³)`,
  };
}

export function TablesSquaresCubesGame({
  userId,
  onSprintComplete,
}: TablesSquaresCubesGameProps) {
  const [section, setSection] = useState<MainSection>('vault');
  const [muted, setMuted] = useState<boolean>(false);

  // VAULT STATE
  const [vaultKind, setVaultKind] = useState<VaultKind>('tables');
  const [selectedTable, setSelectedTable] = useState<number>(17);
  const [blindMode, setBlindMode] = useState<boolean>(false);
  const [revealedCells, setRevealedCells] = useState<Record<string, boolean>>({});

  // MEMORY MATCH GAME STATE
  const [matchFocus, setMatchFocus] = useState<DeckFocus>('mixed');
  const [tiles, setTiles] = useState<MatchTile[]>(() => buildMemoryDeck('mixed'));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [matchSeconds, setMatchSeconds] = useState<number>(0);
  const [matchRunning, setMatchRunning] = useState<boolean>(false);
  const [matchWon, setMatchWon] = useState<boolean>(false);
  const matchLockRef = useRef<boolean>(false);

  // RAPID RECALL SPRINT STATE
  const [sprintFocus, setSprintFocus] = useState<DeckFocus>('mixed');
  const [sprintPhase, setSprintPhase] = useState<'MENU' | 'PLAYING' | 'SUMMARY'>('MENU');
  const [sprintQuestion, setSprintQuestion] = useState<RecallQuestion | null>(null);
  const [sprintInput, setSprintInput] = useState<string>('');
  const [sprintTimeLeft, setSprintTimeLeft] = useState<number>(45);
  const [sprintScore, setSprintScore] = useState<number>(0);
  const [sprintStreak, setSprintStreak] = useState<number>(0);
  const [sprintHistory, setSprintHistory] = useState<
    Array<{ q: RecallQuestion; userAns: string; ok: boolean }>
  >([]);
  const sprintFinishedRef = useRef<boolean>(false);

  const toggleRevealCell = (key: string) => {
    if (!blindMode) return;
    playGameSound('tap', muted);
    setRevealedCells((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Memory Match Timer
  useEffect(() => {
    if (section !== 'memory-match' || !matchRunning || matchWon) return;
    const t = window.setInterval(() => setMatchSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [matchRunning, matchWon, section]);

  const startNewMemoryMatch = (focusToUse: DeckFocus = matchFocus) => {
    matchLockRef.current = false;
    setMatchFocus(focusToUse);
    setTiles(buildMemoryDeck(focusToUse));
    setFlippedUids([]);
    setMatchedPairIds([]);
    setMoves(0);
    setMatchSeconds(0);
    setMatchRunning(false);
    setMatchWon(false);
  };

  const handleTileClick = (tile: MatchTile) => {
    if (matchLockRef.current || matchWon) return;
    if (matchedPairIds.includes(tile.pairId) || flippedUids.includes(tile.uid)) return;

    if (!matchRunning) setMatchRunning(true);
    playGameSound('tap', muted);

    const nextFlipped = [...flippedUids, tile.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const firstTile = tiles.find((t) => t.uid === nextFlipped[0]);
      const secondTile = tiles.find((t) => t.uid === nextFlipped[1]);
      if (!firstTile || !secondTile) return;

      if (firstTile.pairId === secondTile.pairId) {
        playGameSound('correct', muted);
        const nextMatched = [...matchedPairIds, firstTile.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedUids([]);
        if (nextMatched.length === 8) {
          setMatchWon(true);
          setMatchRunning(false);
          playGameSound('complete', muted);
        }
      } else {
        matchLockRef.current = true;
        window.setTimeout(() => {
          setFlippedUids([]);
          matchLockRef.current = false;
        }, 650);
      }
    }
  };

  // Sprint Timer
  const finishSprint = useCallback(
    (finalHist: Array<{ q: RecallQuestion; userAns: string; ok: boolean }>, finalScore: number) => {
      if (sprintFinishedRef.current) return;
      sprintFinishedRef.current = true;
      const total = finalHist.length;
      const okCount = finalHist.filter((h) => h.ok).length;
      const acc = total > 0 ? Math.round((okCount / total) * 100) : 0;
      playGameSound('complete', muted);
      onSprintComplete?.({ focus: sprintFocus, score: finalScore, accuracy: acc });
      setSprintPhase('SUMMARY');
    },
    [muted, onSprintComplete, sprintFocus]
  );

  useEffect(() => {
    if (section !== 'recall-sprint' || sprintPhase !== 'PLAYING') return;
    const t = window.setInterval(() => {
      setSprintTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [section, sprintPhase]);

  useEffect(() => {
    if (section === 'recall-sprint' && sprintPhase === 'PLAYING' && sprintTimeLeft === 0) {
      finishSprint(sprintHistory, sprintScore);
    }
  }, [finishSprint, section, sprintHistory, sprintPhase, sprintScore, sprintTimeLeft]);

  const startSprint = () => {
    sprintFinishedRef.current = false;
    setSprintQuestion(generateRecallQuestion(sprintFocus));
    setSprintInput('');
    setSprintTimeLeft(45);
    setSprintScore(0);
    setSprintStreak(0);
    setSprintHistory([]);
    setSprintPhase('PLAYING');
  };

  const submitSprintAnswer = useCallback(() => {
    if (!sprintQuestion || !sprintInput.trim() || sprintPhase !== 'PLAYING') return;
    const ok = Number(sprintInput.trim()) === sprintQuestion.answer;
    const nextStreak = ok ? sprintStreak + 1 : 0;
    const nextScore = sprintScore + (ok ? 10 + Math.min(nextStreak, 5) * 2 : 0);

    playGameSound(ok ? 'correct' : 'wrong', muted);
    setSprintHistory((prev) => [...prev, { q: sprintQuestion, userAns: sprintInput.trim(), ok }]);
    setSprintStreak(nextStreak);
    setSprintScore(nextScore);
    setSprintInput('');
    setSprintQuestion(generateRecallQuestion(sprintFocus));
  }, [muted, sprintFocus, sprintInput, sprintPhase, sprintQuestion, sprintScore, sprintStreak]);

  useEffect(() => {
    if (section !== 'recall-sprint' || sprintPhase !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setSprintInput((prev) => (prev.length < 6 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setSprintInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitSprintAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [section, sprintPhase, submitSprintAnswer]);

  const squaresList = useMemo(
    () => Array.from({ length: 40 }, (_, i) => ({ n: i + 1, val: (i + 1) * (i + 1) })),
    []
  );
  const cubesList = useMemo(
    () => Array.from({ length: 25 }, (_, i) => ({ n: i + 1, val: (i + 1) * (i + 1) * (i + 1) })),
    []
  );

  // Best record helper for localStorage tracking per user
  useEffect(() => {
    if (matchWon) {
      try {
        localStorage.setItem(
          `bankora_tsc_match_${userId}`,
          JSON.stringify({ moves, seconds: matchSeconds, focus: matchFocus })
        );
      } catch {
        // ignore quota errors
      }
    }
  }, [matchFocus, matchSeconds, matchWon, moves, userId]);

  return (
    <div className="space-y-5">
      {/* Top Section Switcher */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0c1a30] dark:text-white">
              Tables (2–30), Squares (1²–40²) &amp; Cubes (1³–25³)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Study all essential numbers with blind tap-to-reveal drills, then lock them in with Memory Match &amp; Lightning Recall games.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />}
            {muted ? 'Sound Off' : 'Sound On'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {[
            { id: 'vault' as const, label: 'Study Vault & Self-Test', icon: Grid3X3 },
            { id: 'memory-match' as const, label: 'Memory Pair Match Game', icon: Shuffle },
            { id: 'recall-sprint' as const, label: '45s Lightning Recall', icon: Zap },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: SMART STUDY VAULT */}
      {section === 'vault' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'tables' as const, label: 'Tables (2–30)' },
                { id: 'squares' as const, label: 'Squares (1²–40²)' },
                { id: 'cubes' as const, label: 'Cubes (1³–25³)' },
              ].map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    setVaultKind(k.id);
                    setRevealedCells({});
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    vaultKind === k.id
                      ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setBlindMode((b) => !b);
                setRevealedCells({});
              }}
              className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                blindMode
                  ? 'border-teal-600 dark:border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {blindMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{blindMode ? 'Blind Recall ON (Tap Tiles)' : 'Blind Recall Mode (Hide Answers)'}</span>
            </button>
          </div>

          {/* TABLES 2-30 */}
          {vaultKind === 'tables' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
                  Pick a Table (12–30 highlighted as High-Yield Banking Priority)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: 29 }, (_, idx) => idx + 2).map((n) => {
                    const active = selectedTable === n;
                    const highYield = n >= 12;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setSelectedTable(n);
                          setRevealedCells({});
                        }}
                        className={`min-w-[40px] h-10 px-2.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1D4ED8] text-white'
                            : highYield
                            ? 'bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-[#0c1a30] dark:text-blue-200 hover:bg-blue-100/70 dark:hover:bg-blue-900/60'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Memory Trick for {selectedTable}:</strong> {getTableMemoryTip(selectedTable)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {Array.from({ length: 10 }, (_, idx) => idx + 1).map((mult) => {
                  const cellKey = `t_${selectedTable}_${mult}`;
                  const revealed = !blindMode || !!revealedCells[cellKey];
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => toggleRevealCell(cellKey)}
                      className={`p-3.5 rounded-xl border text-center transition-all ${
                        blindMode ? 'cursor-pointer hover:border-[#1D4ED8] dark:hover:border-blue-400' : 'cursor-default'
                      } ${
                        revealed
                          ? 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                          : 'bg-[#0c1a30] dark:bg-slate-950 border-[#0c1a30] dark:border-slate-700 text-white'
                      }`}
                    >
                      <div
                        className={`text-xs font-semibold tabular-nums ${
                          revealed ? 'text-slate-500 dark:text-slate-400' : 'text-teal-300'
                        }`}
                      >
                        {selectedTable} × {mult}
                      </div>
                      <div
                        className={`text-xl font-extrabold tabular-nums mt-1 ${
                          revealed ? 'text-[#0c1a30] dark:text-white' : 'text-white/90 text-sm'
                        }`}
                      >
                        {revealed ? selectedTable * mult : 'Tap'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SQUARES 1-40 */}
          {vaultKind === 'squares' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Square Mirror Shortcut:</strong> 21²=441 &amp; 29²=841 (end in 41); 22²=484 &amp; 28²=784 (end in 84); 23²=529 &amp; 27²=729 (end in 29). For 31–40, use (50−x)² = (25−x)|x².
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                {squaresList.map((item) => {
                  const key = `sq_${item.n}`;
                  const revealed = !blindMode || !!revealedCells[key];
                  return (
                    <button
                      key={item.n}
                      type="button"
                      onClick={() => toggleRevealCell(key)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        blindMode ? 'cursor-pointer hover:border-[#1D4ED8] dark:hover:border-blue-400' : 'cursor-default'
                      } ${
                        revealed
                          ? item.n >= 11 && item.n <= 30
                            ? 'bg-blue-50/50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/70'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                          : 'bg-[#0c1a30] dark:bg-slate-950 border-[#0c1a30] dark:border-slate-700 text-white'
                      }`}
                    >
                      <div
                        className={`text-xs font-bold tabular-nums ${
                          revealed ? 'text-slate-500 dark:text-slate-400' : 'text-teal-300'
                        }`}
                      >
                        {item.n}²
                      </div>
                      <div
                        className={`text-lg font-extrabold tabular-nums mt-0.5 ${
                          revealed ? 'text-[#0c1a30] dark:text-white' : 'text-white text-xs'
                        }`}
                      >
                        {revealed ? item.val : 'Tap'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* CUBES 1-25 */}
          {vaultKind === 'cubes' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Cube Root Last-Digit Rule:</strong> 2³ ends in 8 &amp; 8³ ends in 2; 3³ ends in 7 &amp; 7³ ends in 3. Every other digit (1, 4, 5, 6, 9, 0) keeps the exact same last digit in its cube!
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {cubesList.map((item) => {
                  const key = `cb_${item.n}`;
                  const revealed = !blindMode || !!revealedCells[key];
                  return (
                    <button
                      key={item.n}
                      type="button"
                      onClick={() => toggleRevealCell(key)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        blindMode ? 'cursor-pointer hover:border-[#1D4ED8] dark:hover:border-blue-400' : 'cursor-default'
                      } ${
                        revealed
                          ? item.n <= 20
                            ? 'bg-teal-50/50 dark:bg-teal-950/40 border-teal-200/80 dark:border-teal-800/70'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                          : 'bg-[#0c1a30] dark:bg-slate-950 border-[#0c1a30] dark:border-slate-700 text-white'
                      }`}
                    >
                      <div
                        className={`text-xs font-bold tabular-nums ${
                          revealed ? 'text-slate-500 dark:text-slate-400' : 'text-teal-300'
                        }`}
                      >
                        {item.n}³
                      </div>
                      <div
                        className={`text-lg font-extrabold tabular-nums mt-0.5 ${
                          revealed ? 'text-[#0c1a30] dark:text-white' : 'text-white text-xs'
                        }`}
                      >
                        {revealed ? item.val : 'Tap'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: MEMORY PAIR MATCH GAME */}
      {section === 'memory-match' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">Memory Pair Match (Flip &amp; Recall)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Match each Table, Square, or Cube expression with its exact value in as few moves as possible.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold tabular-nums">
              <span className="text-[#1D4ED8] dark:text-blue-400">Matched: {matchedPairIds.length}/8</span>
              <span className="text-slate-700 dark:text-slate-300">Moves: {moves}</span>
              <span className="text-slate-700 dark:text-slate-300">Time: {matchSeconds}s</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'mixed' as const, label: 'Mixed Deck' },
                { id: 'tables' as const, label: 'Tables (12–29)' },
                { id: 'squares' as const, label: 'Squares (11²–35²)' },
                { id: 'cubes' as const, label: 'Cubes (4³–18³)' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => startNewMemoryMatch(d.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    matchFocus === d.id
                      ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startNewMemoryMatch(matchFocus)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-[#0c1a30] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Shuffle New Deck
            </button>
          </div>

          {matchWon && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                <Trophy className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  All 8 pairs matched in {moves} moves ({matchSeconds}s)! Great visual memory workout.
                </span>
              </div>
              <button
                type="button"
                onClick={() => startNewMemoryMatch(matchFocus)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0c1a30] dark:bg-[#1D4ED8] text-white text-xs font-bold hover:bg-[#1D4ED8] dark:hover:bg-blue-600 cursor-pointer whitespace-nowrap shrink-0"
              >
                Play Next Shuffle
              </button>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-2xl mx-auto">
            {tiles.map((tile) => {
              const isMatched = matchedPairIds.includes(tile.pairId);
              const isFlipped = isMatched || flippedUids.includes(tile.uid);
              return (
                <button
                  key={tile.uid}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleTileClick(tile)}
                  className={`min-h-[68px] sm:min-h-[82px] rounded-xl border-2 font-extrabold text-sm sm:text-base tabular-nums transition-all duration-150 flex flex-col items-center justify-center p-2 cursor-pointer ${
                    isMatched
                      ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                      : isFlipped
                      ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-[#0c1a30] dark:text-white'
                      : 'border-[#0c1a30]/20 dark:border-slate-700 bg-[#0c1a30] dark:bg-slate-800 hover:bg-[#13294B] dark:hover:bg-slate-700 text-teal-300'
                  }`}
                >
                  {isFlipped ? (
                    <>
                      <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-400 mb-0.5">
                        {tile.kind === 'question' ? 'Expr' : 'Value'}
                      </span>
                      <span>{tile.label}</span>
                    </>
                  ) : (
                    <span className="text-base font-black">?</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: 45s LIGHTNING RECALL SPRINT */}
      {section === 'recall-sprint' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7">
          {sprintPhase === 'MENU' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">45-Second Lightning Recall Sprint</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Pick your focus and type or tap the exact value before the clock runs out.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'mixed' as const, label: 'All Combined', desc: 'Tables + Squares + Cubes' },
                  { id: 'tables' as const, label: 'Tables (12–30)', desc: 'Rapid mental products' },
                  { id: 'squares' as const, label: 'Squares (11²–40²)', desc: 'Up to 1600' },
                  { id: 'cubes' as const, label: 'Cubes (3³–20³)', desc: 'Up to 8000' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSprintFocus(opt.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      sprintFocus === opt.id
                        ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-[#1D4ED8]/15 dark:ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0c1a30] dark:text-white">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={startSprint}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Start 45s Recall Sprint
              </button>
            </div>
          )}

          {sprintPhase === 'PLAYING' && sprintQuestion && (
            <div className="max-w-md mx-auto text-center space-y-5">
              <div className="flex items-center justify-between text-xs font-bold border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className={sprintTimeLeft <= 8 ? 'text-rose-600 dark:text-rose-400 tabular-nums text-base' : 'text-[#0c1a30] dark:text-white tabular-nums text-base'}>
                  {sprintTimeLeft}s left
                </span>
                <span className="text-[#1D4ED8] dark:text-blue-400 tabular-nums text-base">Score: {sprintScore}</span>
                {sprintStreak >= 2 && (
                  <span className="text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 tabular-nums">
                    <Flame className="w-4 h-4 fill-current" /> {sprintStreak}x
                  </span>
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  {sprintQuestion.tag}
                </p>
                <div className="text-4xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums mt-2">
                  {sprintQuestion.prompt}
                </div>
              </div>

              <div className="h-14 rounded-xl border-2 border-[#1D4ED8]/30 dark:border-blue-500/40 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums">
                {sprintInput || <span className="text-slate-300 dark:text-slate-500 text-base font-medium">Type answer...</span>}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      playGameSound('tap', muted);
                      setSprintInput((p) => (p.length < 6 ? p + d : p));
                    }}
                    className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSprintInput((p) => p.slice(0, -1))}
                  className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                  aria-label="Backspace"
                >
                  <Delete className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playGameSound('tap', muted);
                    setSprintInput((p) => (p.length < 6 ? p + '0' : p));
                  }}
                  className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={submitSprintAnswer}
                  disabled={!sprintInput.trim()}
                  className="min-h-[48px] rounded-xl bg-[#1D4ED8] hover:bg-[#0c1a30] dark:hover:bg-blue-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-bold flex items-center justify-center gap-1 text-sm cursor-pointer"
                >
                  <CornerDownLeft className="w-4 h-4" /> Go
                </button>
              </div>
            </div>
          )}

          {sprintPhase === 'SUMMARY' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h4 className="text-lg font-bold text-[#0c1a30] dark:text-white">Recall Sprint Complete</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Score: {sprintScore} ·{' '}
                    {sprintHistory.filter((h) => h.ok).length}/{sprintHistory.length} correct
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSprintPhase('MENU')}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Change Focus
                  </button>
                  <button
                    type="button"
                    onClick={startSprint}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                  >
                    Play Again
                  </button>
                </div>
              </div>

              {sprintHistory.filter((h) => !h.ok).length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Zero mistakes on Tables, Squares &amp; Cubes!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {sprintHistory
                    .filter((h) => !h.ok)
                    .map((h, i) => (
                      <div key={i} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                          <span className="text-[#0c1a30] dark:text-white">{h.q.prompt}</span>
                          <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Yours: {h.userAns} · Ans: {h.q.answer}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{h.q.tip}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
