/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ALL_STATES_CUTOFFS,
  CUTOFF_CATEGORIES,
  CUTOFF_EXAMS_LIST,
  CutoffCategory,
  CutoffExamId,
  getCutoffMarksForExamAndState,
  getSavedStateCutoffPref,
  saveStateCutoffPref,
} from '../../data/stateCutoffsData.ts';
import { MapPin, Search, CheckCircle2, TrendingUp, Filter } from 'lucide-react';

interface StateCutoffAnalyzerProps {
  onSelectTargetState?: (state: string, category: CutoffCategory, examId: CutoffExamId) => void;
}

export const StateCutoffAnalyzer: React.FC<StateCutoffAnalyzerProps> = ({
  onSelectTargetState,
}) => {
  const initialPref = getSavedStateCutoffPref();
  const [selectedExam, setSelectedExam] = useState<CutoffExamId>(initialPref.examId);
  const [selectedStage, setSelectedStage] = useState<'prelims' | 'mains'>('prelims');
  const [selectedCategory, setSelectedCategory] = useState<CutoffCategory>(initialPref.category);
  const [homeState, setHomeState] = useState<string>(initialPref.state);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const examMeta = useMemo(
    () => CUTOFF_EXAMS_LIST.find((e) => e.id === selectedExam) || CUTOFF_EXAMS_LIST[0],
    [selectedExam]
  );

  const stateRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_STATES_CUTOFFS.filter((row) => {
      const matchRegion = regionFilter === 'All' || row.region === regionFilter;
      const matchQuery = !q || row.state.toLowerCase().includes(q) || row.region.toLowerCase().includes(q);
      return matchRegion && matchQuery;
    }).map((row) => {
      const prelim = getCutoffMarksForExamAndState(selectedExam, row.state, 'prelims', selectedCategory);
      const mains = getCutoffMarksForExamAndState(selectedExam, row.state, 'mains', selectedCategory);
      const active = selectedStage === 'mains' ? mains : prelim;
      const safeTarget = Number(Math.min(active.maxMarks, active.cutoffMarks + Math.max(4, active.maxMarks * 0.04)).toFixed(2));
      return {
        ...row,
        prelimCutoff: prelim.cutoffMarks,
        prelimMax: prelim.maxMarks,
        mainsCutoff: mains.cutoffMarks,
        mainsMax: mains.maxMarks,
        activeCutoff: active.cutoffMarks,
        activeMax: active.maxMarks,
        safeTarget,
      };
    });
  }, [regionFilter, searchQuery, selectedCategory, selectedExam, selectedStage]);

  const homeBenchmark = useMemo(
    () => getCutoffMarksForExamAndState(selectedExam, homeState, selectedStage, selectedCategory),
    [homeState, selectedCategory, selectedExam, selectedStage]
  );

  const handleSetHomeState = (stateName: string) => {
    setHomeState(stateName);
    saveStateCutoffPref({
      state: stateName,
      category: selectedCategory,
      examId: selectedExam,
    });
    setSavedBanner(`${stateName} (${selectedCategory}) saved as your post-mock cutoff benchmark.`);
    onSelectTargetState?.(stateName, selectedCategory, selectedExam);
    window.setTimeout(() => setSavedBanner(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Personal State Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>All-India 32 States &amp; UTs Cutoff Analyzer</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white">
              Per-Exam State Cutoff Explorer &amp; Target Benchmark
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Compare state-wise Prelims &amp; Mains cutoffs across India, check category adjustments, and lock your applying state so every completed mock test calculates your exact gap to cutoff.
            </p>
          </div>

          {/* Highlighted Personal Benchmark Box */}
          <div className="p-4 rounded-2xl bg-[#0c1a30] dark:bg-slate-800 text-white shrink-0 min-w-[240px] space-y-1">
            <div className="text-[11px] font-semibold text-teal-300 uppercase tracking-wider">
              Your Active Cutoff Target
            </div>
            <div className="text-sm font-bold text-white">
              {homeState} · {selectedCategory} ({selectedStage === 'mains' ? 'Mains' : 'Prelims'})
            </div>
            <div className="text-2xl font-extrabold text-teal-300 tabular-nums font-mono">
              {homeBenchmark.cutoffMarks} / {homeBenchmark.maxMarks}
            </div>
            <div className="text-[11px] text-slate-300">
              {examMeta.name} ({examMeta.scope})
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label htmlFor="cutoff-exam" className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
              Exam
            </label>
            <select
              id="cutoff-exam"
              value={selectedExam}
              onChange={(e) => {
                const nextExam = e.target.value as CutoffExamId;
                setSelectedExam(nextExam);
                saveStateCutoffPref({ state: homeState, category: selectedCategory, examId: nextExam });
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
            >
              {CUTOFF_EXAMS_LIST.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.scope})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cutoff-category" className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
              Category
            </label>
            <select
              id="cutoff-category"
              value={selectedCategory}
              onChange={(e) => {
                const nextCat = e.target.value as CutoffCategory;
                setSelectedCategory(nextCat);
                saveStateCutoffPref({ state: homeState, category: nextCat, examId: selectedExam });
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
            >
              {CUTOFF_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
              Exam Stage
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setSelectedStage('prelims')}
                className={`min-h-[34px] rounded-lg font-bold transition-colors cursor-pointer ${
                  selectedStage === 'prelims'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Prelims
              </button>
              <button
                type="button"
                onClick={() => setSelectedStage('mains')}
                className={`min-h-[34px] rounded-lg font-bold transition-colors cursor-pointer ${
                  selectedStage === 'mains'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Mains
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="cutoff-region" className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
              Region
            </label>
            <select
              id="cutoff-region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold"
            >
              <option value="All">All Regions (32 States/UTs)</option>
              <option value="North">North India</option>
              <option value="West">West India</option>
              <option value="South">South India</option>
              <option value="East">East India</option>
              <option value="Central">Central India</option>
              <option value="North-East">North-East India</option>
            </select>
          </div>
        </div>

        {/* Search & Sectional Note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search state or UT (e.g., Uttar Pradesh, Bihar, Maharashtra, Tamil Nadu)..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
            {examMeta.sectionalNote}
          </div>
        </div>

        {savedBanner && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedBanner}</span>
          </div>
        )}
      </div>

      {/* Responsive Mobile Cards (< md) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
        {stateRows.map((row) => {
          const isHome = row.state === homeState;
          return (
            <div
              key={row.state}
              className={`p-4 rounded-2xl border transition-all space-y-3 ${
                isHome
                  ? 'bg-blue-50/70 dark:bg-blue-950/30 border-[#1D4ED8]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white">
                    {row.state}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {row.region} · {row.trend} Cutoff Trend
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSetHomeState(row.state)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    isHome
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {isHome ? 'Active Target' : 'Set Target'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Prelims</div>
                  <div className="text-sm font-extrabold font-mono tabular-nums text-[#0c1a30] dark:text-white">
                    {row.prelimCutoff}
                  </div>
                  <div className="text-[10px] text-slate-400">/{row.prelimMax}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Mains</div>
                  <div className="text-sm font-extrabold font-mono tabular-nums text-[#1D4ED8] dark:text-blue-400">
                    {row.mainsCutoff}
                  </div>
                  <div className="text-[10px] text-slate-400">/{row.mainsMax}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Safe Score</div>
                  <div className="text-sm font-extrabold font-mono tabular-nums text-teal-700 dark:text-teal-400">
                    {row.safeTarget}
                  </div>
                  <div className="text-[10px] text-slate-400">/{row.activeMax}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop State Comparison Table (>= md) */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">State / Union Territory</th>
                <th className="py-3.5 px-4">Region</th>
                <th className="py-3.5 px-4">Prelims Cutoff ({selectedCategory})</th>
                <th className="py-3.5 px-4">Mains Cutoff ({selectedCategory})</th>
                <th className="py-3.5 px-4">Recommended Safe Target</th>
                <th className="py-3.5 px-4">Trend</th>
                <th className="py-3.5 px-4 text-right">Mock Benchmark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {stateRows.map((row) => {
                const isHome = row.state === homeState;
                return (
                  <tr
                    key={row.state}
                    className={`transition-colors ${
                      isHome
                        ? 'bg-blue-50/60 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3.5 px-4 font-bold text-[#0c1a30] dark:text-white">
                      {row.state}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{row.region}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-slate-800 dark:text-slate-200">
                      {row.prelimCutoff} / {row.prelimMax}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-[#1D4ED8] dark:text-blue-400">
                      {row.mainsCutoff} / {row.mainsMax}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-teal-700 dark:text-teal-400">
                      {row.safeTarget} / {row.activeMax}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        {row.trend}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleSetHomeState(row.state)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          isHome
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {isHome ? 'Active Target' : 'Set as My State'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
