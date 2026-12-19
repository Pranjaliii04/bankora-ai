/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PreviousPaperRecord } from '../../types/papers.ts';
import {
  X,
  FileText,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  HelpCircle,
  Eye,
  EyeOff,
  Printer,
  AlertCircle,
  BookOpen,
  Check,
  ArrowRight
} from 'lucide-react';

interface PaperDocumentModalProps {
  paper: PreviousPaperRecord | null;
  onClose: () => void;
  onStartPractice?: (paper: PreviousPaperRecord) => void;
}

export const PaperDocumentModal: React.FC<PaperDocumentModalProps> = ({
  paper,
  onClose,
  onStartPractice,
}) => {
  const [showSolutions, setShowSolutions] = useState<boolean>(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [activeTab, setActiveTab] = useState<'blueprint' | 'questions'>('blueprint');

  if (!paper) return null;

  const handleSelectOption = (qNumber: number, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qNumber]: optionIndex,
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#0c1a30]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="bg-[#0c1a30] text-white p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-teal-400 bg-teal-950/80 border border-teal-800/80 px-2.5 py-0.5 rounded-md">
                {paper.examName} · {paper.year}
              </span>
              <span className="bg-slate-800 px-2 py-0.5 rounded-md text-slate-300 font-medium">
                {paper.stage} Examination
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-300 font-mono text-[11px]">{paper.shiftInfo}</span>
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
              {paper.title}
            </h3>

            <p className="text-xs text-slate-300 max-w-xl">
              {paper.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Quick Stats Bar */}
        <div className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300 shrink-0">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>Questions: <strong className="text-slate-900 dark:text-white">{paper.totalQuestions} Qs</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>Duration: <strong className="text-slate-900 dark:text-white">{paper.durationMinutes} Mins</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>Total Marks: <strong className="text-slate-900 dark:text-white">{paper.totalMarks}</strong></span>
            </div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 font-medium">
              Negative Penalty: {paper.negativeMarking}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
              <span className="hidden sm:inline">Print Document</span>
            </button>
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 pt-3 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-1 sm:gap-2 text-xs font-semibold overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('blueprint')}
              className={`pb-2.5 px-3 min-h-[38px] border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'blueprint'
                  ? 'border-[#1D4ED8] dark:border-blue-400 text-[#1D4ED8] dark:text-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Syllabus &amp; Section Blueprint</span>
            </button>

            {paper.sampleQuestions && paper.sampleQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('questions')}
                className={`pb-2.5 px-3 min-h-[38px] border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'questions'
                    ? 'border-[#1D4ED8] dark:border-blue-400 text-[#1D4ED8] dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Verified Questions ({paper.sampleQuestions.length})</span>
              </button>
            )}
          </div>

          {activeTab === 'questions' && (
            <button
              type="button"
              onClick={() => setShowSolutions(!showSolutions)}
              className="text-xs text-blue-700 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 pb-2 min-h-[36px] cursor-pointer whitespace-nowrap"
            >
              {showSolutions ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Explanations (Self-Test Mode)</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Show Verified Solutions</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1">
          {/* TAB 1: BLUEPRINT & SECTION BREAKDOWN */}
          {activeTab === 'blueprint' && (
            <div className="space-y-6">
              {/* Exam Description */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
                  Examination Profile &amp; Summary
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {paper.description}
                </p>
              </div>

              {/* Section Breakdown Cards */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
                    Official Sectional Weightage &amp; Structure
                  </h4>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                    {paper.sections.length} Tested Sections
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paper.sections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-xs sm:text-sm text-[#0c1a30] dark:text-white">
                          {sec.name}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                          <span>{sec.questionCount} Qs</span>
                          <span>·</span>
                          <span>{sec.marks} Marks</span>
                        </div>
                      </div>

                      {sec.durationMinutes && (
                        <div className="text-[11px] text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Sectional Timer: {sec.durationMinutes} Minutes</span>
                        </div>
                      )}

                      <div className="space-y-1 pt-1 border-t border-slate-200/70 dark:border-slate-700">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                          Prominent Topics Observed in this Paper:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {sec.keyTopics.map((top, tIdx) => (
                            <span
                              key={tIdx}
                              className="text-[11px] px-2 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300"
                            >
                              {top}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Source & Recruitment Portal Details */}
              <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>Sourcing &amp; Archival Authenticity</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>Source Authority:</strong> {paper.sourceName}. {paper.officialSourceNote}
                </p>

                {paper.sourceUrl && (
                  <div className="pt-2 flex items-center gap-2">
                    <a
                      href={paper.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-all shadow-xs break-all"
                    >
                      <span>Visit Official Recruitment Portal ({paper.sourceUrl})</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: VERIFIED MEMORY-BASED QUESTIONS */}
          {activeTab === 'questions' && (
            <div className="space-y-6">
              {paper.sampleQuestions && paper.sampleQuestions.length > 0 ? (
                paper.sampleQuestions.map((q) => {
                  const studentAnswer = selectedAnswers[q.questionNumber];
                  const hasAnswered = typeof studentAnswer === 'number';

                  return (
                    <div
                      key={q.questionNumber}
                      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-700 shadow-2xs space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/80 pb-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800 px-2 py-0.5 rounded">
                            QUESTION {q.questionNumber}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{q.section}</span>
                          <span className="text-slate-400 dark:text-slate-500">·</span>
                          <span className="text-slate-500 dark:text-slate-400">{q.topic}</span>
                        </div>

                        {hasAnswered && (
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                              studentAnswer === q.correctOptionIndex
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            }`}
                          >
                            {studentAnswer === q.correctOptionIndex ? 'Correct Response' : 'Incorrect Response'}
                          </span>
                        )}
                      </div>

                      {/* Optional Context */}
                      {q.passageContext && (
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                          {q.passageContext}
                        </div>
                      )}

                      {/* Statement */}
                      <div className="text-xs sm:text-sm font-semibold text-[#0c1a30] dark:text-white leading-relaxed whitespace-pre-line">
                        {q.questionText}
                      </div>

                      {/* Options */}
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = studentAnswer === optIdx;
                          const isCorrect = q.correctOptionIndex === optIdx;
                          const optLetter = String.fromCharCode(65 + optIdx);

                          let optClass =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200';

                          if (showSolutions) {
                            if (isCorrect) {
                              optClass =
                                'border-emerald-300 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 font-semibold ring-1 ring-emerald-400 dark:ring-emerald-600';
                            } else if (isSelected && !isCorrect) {
                              optClass =
                                'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200 font-semibold';
                            }
                          } else {
                            if (isSelected) {
                              optClass =
                                'border-blue-600 dark:border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 font-semibold ring-1 ring-blue-500';
                            }
                          }

                          return (
                            <div
                              key={optIdx}
                              onClick={() => handleSelectOption(q.questionNumber, optIdx)}
                              className={`p-3 min-h-[42px] rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 cursor-pointer transition-all ${optClass}`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[11px] text-slate-700 dark:text-slate-200 shrink-0">
                                  {optLetter}
                                </span>
                                <span>{opt}</span>
                              </div>

                              {showSolutions && isCorrect && (
                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                                  <Check className="w-3.5 h-3.5" /> Correct Answer
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Step-by-Step Explanation */}
                      {showSolutions && (
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                          <div className="font-bold text-[#0c1a30] dark:text-white flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Verified Explanation:</span>
                          </div>
                          <div className="text-slate-600 dark:text-slate-300 font-mono text-[11px] leading-relaxed whitespace-pre-line">
                            {q.explanation}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                  Question items for this paper are actively being digitized. Please refer to the Syllabus &amp; Section Blueprint tab for comprehensive pattern breakdowns.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm">
            Bankora AI Archival Repository · Launch an interactive TCS iON mock seeded with this memory-based pattern.
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {onStartPractice && (
              <button
                type="button"
                onClick={() => onStartPractice(paper)}
                className="px-4 py-2 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <span>Attempt TCS iON Mock</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              Close Document
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
