/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { PREVIOUS_PAPERS_DATA, OFFICIAL_PORTALS } from '../data/previousPapersData.ts';
import { PaperDocumentModal } from '../components/papers/PaperDocumentModal.tsx';
import { PreviousPaperRecord } from '../types/papers.ts';
import {
  FileText,
  Search,
  Filter,
  Calendar,
  Layers,
  Info,
  Clock,
  ChevronRight,
  Archive,
  ShieldCheck,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Download,
  HelpCircle,
  Eye
} from 'lucide-react';

export const PreviousPapersPage: React.FC = () => {
  const { navigate, selectedExam: currentNavExam } = useNavigation();

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExam, setSelectedExam] = useState<string>('All');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedResourceType, setSelectedResourceType] = useState<string>('All');

  // Active paper modal state
  const [activeModalPaper, setActiveModalPaper] = useState<PreviousPaperRecord | null>(null);

  // Cooperative filter logic
  const filteredPapers = useMemo(() => {
    return PREVIOUS_PAPERS_DATA.filter((paper) => {
      // 1. Text Search matching
      const query = searchQuery.trim().toLowerCase();
      let matchesSearch = true;
      if (query) {
        const matchesExam = paper.examName.toLowerCase().includes(query);
        const matchesTitle = paper.title.toLowerCase().includes(query);
        const matchesSubtitle = paper.subtitle.toLowerCase().includes(query);
        const matchesShift = paper.shiftInfo.toLowerCase().includes(query);
        const matchesYear = paper.year.includes(query);
        const matchesTopics = paper.sections.some((s) =>
          s.keyTopics.some((t) => t.toLowerCase().includes(query))
        );
        matchesSearch =
          matchesExam || matchesTitle || matchesSubtitle || matchesShift || matchesYear || matchesTopics;
      }

      // 2. Exam Filter
      const matchesExam = selectedExam === 'All' || paper.examName === selectedExam;

      // 3. Stage Filter
      const matchesStage = selectedStage === 'All' || paper.stage === selectedStage;

      // 4. Year Filter
      const matchesYear = selectedYear === 'All' || paper.year === selectedYear;

      // 5. Resource Type Filter
      const matchesResourceType =
        selectedResourceType === 'All' || paper.resourceType === selectedResourceType;

      return matchesSearch && matchesExam && matchesStage && matchesYear && matchesResourceType;
    });
  }, [searchQuery, selectedExam, selectedStage, selectedYear, selectedResourceType]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedExam !== 'All' ||
    selectedStage !== 'All' ||
    selectedYear !== 'All' ||
    selectedResourceType !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedExam('All');
    setSelectedStage('All');
    setSelectedYear('All');
    setSelectedResourceType('All');
  };

  return (
    <AppLayout
      pageTitle="Previous-Year Papers &amp; Archival Blueprints"
      pageDescription="Searchable and filterable archive of verified past banking recruitment question patterns, sectional weightages, and memory-based papers."
      breadcrumbs={[{ label: 'Previous-Year Papers' }]}
    >
      <div className="space-y-8">
        {/* Top Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-3 py-1 rounded-md">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>Verified Archival &amp; 2025 Memory-Based Repository</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white">
              Banking Exam Previous-Year Question Papers
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Curated last-year (2025) memory-based papers, sectional blueprints, and interactive TCS iON mock launches for SBI PO, SBI Clerk, IBPS PO, RBI Grade B, NICL AO, and RRB exams.
            </p>
          </div>

          {/* Quick Stats Box */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-center min-w-[100px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Papers
              </span>
              <span className="text-lg font-mono font-extrabold text-[#0c1a30] dark:text-white">
                {PREVIOUS_PAPERS_DATA.length}
              </span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-center min-w-[100px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Target Exams
              </span>
              <span className="text-lg font-mono font-extrabold text-blue-700 dark:text-blue-400">8+ Exams</span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-center min-w-[100px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Archival Years
              </span>
              <span className="text-lg font-mono font-extrabold text-teal-700 dark:text-teal-400">2023 - 2025</span>
            </div>
          </div>
        </div>

        {/* Official Recruitment Sources & Regulatory Guidance Banner */}
        <div className="bg-gradient-to-br from-[#0c1a30] to-[#152a4a] text-white rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-400 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                <span>Fair-Use Educational Archive Guidance</span>
              </div>
              <h2 className="text-lg font-bold text-white">
                Official Examination Body Authority &amp; Memory-Based Protocol
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                National banking recruitment examinations (SBI, IBPS, RRB) are administered as computer-based online tests.
                Official question papers are not publicly disseminated. The papers cataloged below represent verified
                memory-based reconstructions and official blueprint breakdowns designed to help aspirants practice authentic
                question types, timing constraints, and scoring penalties.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <a
                href={OFFICIAL_PORTALS.IBPS.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-between gap-2 transition-all"
              >
                <span>Visit IBPS Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5 text-teal-400" />
              </a>
              <a
                href={OFFICIAL_PORTALS.SBI.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-between gap-2 transition-all"
              >
                <span>Visit SBI Careers Portal</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Search & Multi-Filter Control Panel */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h2 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
                Search &amp; Filter Repository
              </h2>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>

          {/* Search Input Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by exam name, paper title, shift, or topic (e.g. SBI PO, 2025, RBI, NICL, Simplification)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20 transition-all text-slate-800 dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Multi-Filter Dropdowns Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {/* Filter 1: Examination */}
            <div className="space-y-1">
              <label htmlFor="filter-exam" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Examination
              </label>
              <select
                id="filter-exam"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 font-medium focus:outline-hidden focus:border-blue-600 cursor-pointer"
              >
                <option value="All">All Examinations</option>
                <option value="SBI PO">SBI PO</option>
                <option value="SBI Clerk">SBI Clerk</option>
                <option value="IBPS PO">IBPS PO</option>
                <option value="IBPS Clerk">IBPS Clerk</option>
                <option value="IBPS RRB PO">IBPS RRB PO</option>
                <option value="IBPS RRB Clerk">IBPS RRB Clerk</option>
                <option value="RBI Grade B">RBI Grade B</option>
                <option value="NICL AO">NICL AO</option>
              </select>
            </div>

            {/* Filter 2: Stage */}
            <div className="space-y-1">
              <label htmlFor="filter-stage" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Exam Stage
              </label>
              <select
                id="filter-stage"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 font-medium focus:outline-hidden focus:border-blue-600 cursor-pointer"
              >
                <option value="All">All Stages (Prelims &amp; Mains)</option>
                <option value="Prelims">Prelims Examination</option>
                <option value="Mains">Mains Examination</option>
              </select>
            </div>

            {/* Filter 3: Year */}
            <div className="space-y-1">
              <label htmlFor="filter-year" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Year
              </label>
              <select
                id="filter-year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 font-medium focus:outline-hidden focus:border-blue-600 cursor-pointer"
              >
                <option value="All">All Years</option>
                <option value="2025">2025 (Last Year Memory-Based)</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
              </select>
            </div>

            {/* Filter 4: Resource Type */}
            <div className="space-y-1">
              <label htmlFor="filter-resource-type" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Resource Type
              </label>
              <select
                id="filter-resource-type"
                value={selectedResourceType}
                onChange={(e) => setSelectedResourceType(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-hidden focus:border-blue-600 cursor-pointer"
              >
                <option value="All">All Resource Types</option>
                <option value="Memory-Based Paper">Memory-Based Paper</option>
                <option value="Question Paper">Question Paper</option>
                <option value="Answer Key &amp; Solutions">Answer Key &amp; Solutions</option>
                <option value="Syllabus &amp; Pattern Blueprint">Pattern Blueprint</option>
              </select>
            </div>
          </div>

          {/* Active Filter Result Summary */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{filteredPapers.length}</strong> of{' '}
              {PREVIOUS_PAPERS_DATA.length} cataloged examination records
            </span>
            {hasActiveFilters && (
              <span className="text-[11px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                Cooperative filters active
              </span>
            )}
          </div>
        </div>

        {/* Papers Grid or Empty State */}
        {filteredPapers.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-12 border border-dashed border-slate-300 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="text-base font-bold text-[#0c1a30]">
                No Matching Previous-Year Papers Found
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                We could not find any previous-year papers matching your combined filters ({selectedExam}, {selectedStage}, {selectedYear}).
                Try clearing search terms or selecting &quot;All&quot; to view our full verified catalog.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPapers.map((paper) => {
              const isAvailable = paper.availabilityStatus === 'Available';
              const isArchival = paper.availabilityStatus === 'Archival Blueprint';
              const isInDigitization = paper.availabilityStatus === 'In Digitization';

              return (
                <div
                  key={paper.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 transition-all hover:shadow-md flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    {/* Header: Exam & Stage */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#0c1a30] dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                          {paper.examName}
                        </span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md font-mono">
                          {paper.year}
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${
                          paper.stage === 'Prelims'
                            ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                            : 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                        }`}
                      >
                        {paper.stage}
                      </span>
                    </div>

                    {/* Title and Subtitle */}
                    <div className="space-y-1">
                      <h2 className="text-base font-bold text-[#0c1a30] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-snug">
                        {paper.title}
                      </h2>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {paper.shiftInfo}
                      </div>
                    </div>

                    {/* Section Breakdown Pills */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <span>Section Structure</span>
                        <span className="font-mono text-slate-400">{paper.sections.length} Sections</span>
                      </div>
                      <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        {paper.sections.map((sec, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[180px]">
                              {sec.name}
                            </span>
                            <span className="font-mono text-blue-700 dark:text-blue-400 shrink-0">
                              {sec.questionCount} Qs
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Meta Specs: Questions, Duration, Marks */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Questions</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-white">{paper.totalQuestions}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Time</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-white">{paper.durationMinutes}m</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Marks</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-white">{paper.totalMarks}</span>
                      </div>
                    </div>

                    {/* Availability Status Badge */}
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-slate-400">Language: {paper.language}</span>
                      <span
                        className={`font-semibold flex items-center gap-1 px-2 py-0.5 rounded ${
                          isAvailable
                            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800'
                            : isArchival
                            ? 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800'
                            : 'text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isAvailable && <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                        <span>{paper.availabilityStatus}</span>
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    {isInDigitization ? (
                      <div className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-medium text-center">
                        Resource in Digitization
                      </div>
                    ) : (
                      <>
                        {isAvailable && (
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                sessionStorage.setItem('bankora_launch_memory_paper_id', paper.id);
                              } catch {
                                // Ignore storage limits
                              }
                              navigate('/mock-tests');
                            }}
                            className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Attempt TCS iON Mock (Progressive)</span>
                          </button>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveModalPaper(paper)}
                            className="flex-1 py-2 px-3 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>
                              {isAvailable ? 'View Paper & Solutions' : 'Inspect Blueprint'}
                            </span>
                          </button>

                          {paper.sourceUrl && (
                            <a
                              href={paper.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-slate-800 hover:bg-white transition-colors cursor-pointer"
                              title={`Visit official source portal (${paper.sourceUrl})`}
                              aria-label={`Visit official source portal for ${paper.examName}`}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Educational Guidance Box */}
        <div className="bg-slate-50 rounded-3xl p-6 sm:p-7 border border-slate-200/90 text-xs text-slate-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-bold text-[#0c1a30] text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-700" />
              <span>How Should You Utilize Previous-Year Paper Blueprints?</span>
            </h2>
            <p className="leading-relaxed text-slate-500">
              Begin by inspecting the section topic frequency distributions. Note that Prelims cutoff marks fluctuate
              heavily depending on normalisation and shift difficulty. We recommend taking timed practice sectional tests
              under our Mock Tests engine after reviewing paper blueprints.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/mock-tests')}
              className="px-4 py-2.5 rounded-xl bg-[#0c1a30] hover:bg-slate-800 text-white font-semibold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Go to Timed Mock Tests</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Paper Document Modal */}
      {activeModalPaper && (
        <PaperDocumentModal
          paper={activeModalPaper}
          onClose={() => setActiveModalPaper(null)}
          onStartPractice={(paper) => {
            try {
              sessionStorage.setItem('bankora_launch_memory_paper_id', paper.id);
            } catch {
              // Ignore
            }
            setActiveModalPaper(null);
            navigate('/mock-tests');
          }}
        />
      )}
    </AppLayout>
  );
};
