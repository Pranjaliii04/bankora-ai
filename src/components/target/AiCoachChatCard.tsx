/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StudentTarget } from '../../types/targetCoach.ts';
import { calculateStudentAnalytics } from '../../utils/analyticsCalculations.ts';
import {
  Sparkles,
  Send,
  RotateCcw,
  User,
  Bot,
  AlertCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

interface AiCoachChatCardProps {
  target: StudentTarget;
  userId: string;
}

interface CoachMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isLiveAi?: boolean;
}

const QUICK_PROMPTS = [
  'Can I reach my target score in 30 days?',
  'What should I study today?',
  'Why is my mock score not improving?',
  'How should I divide my remaining study time?',
  'Which topic should I practice next?',
];

export const AiCoachChatCard: React.FC<AiCoachChatCardProps> = ({ target, userId }) => {
  const [messages, setMessages] = useState<CoachMessage[]>(() => [
    {
      id: 'welcome_coach',
      sender: 'ai',
      text: `Hello! I am your Bankora AI Achievement Coach. I have analyzed your target of **${target.targetScore}/${target.maxMarks} marks** for **${target.examName} (${target.stage})**.\n\nAsk me anything about your score gap, daily time management, mock pacing, or click one of the quick prompts below to get started!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isLiveAi: true,
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Real student analytics
  const studentAnalytics = useMemo(() => {
    return calculateStudentAnalytics(userId, 'all');
  }, [userId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setError(null);
    const userMsg: CoachMessage = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/target-coach/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          target,
          studentAnalytics: {
            overallAccuracy: studentAnalytics.overallAccuracy,
            totalAttempted: studentAnalytics.totalAttempted,
            needsImprovementTopics: studentAnalytics.needsImprovementTopics.map((t) => ({
              topicName: t.topicName,
              accuracyPercentage: t.accuracyPercentage,
            })),
          },
          history: messages.slice(-4).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to reach AI Target Coach');
      }

      const data = await res.json();
      const aiReply: CoachMessage = {
        id: 'ai_' + Date.now(),
        sender: 'ai',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: data.isLiveAi,
      };

      setMessages((prev) => [...prev, aiReply]);
    } catch (err: unknown) {
      console.warn('AI Coach chat failed:', err);
      setError('Unable to get response from AI coach. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome_coach_' + Date.now(),
        sender: 'ai',
        text: `Chat reset. I am ready to advise on your **${target.examName}** goal of **${target.targetScore} marks**. What would you like to review?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: true,
      },
    ]);
    setError(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center border border-teal-200 dark:border-teal-800 shrink-0">
            <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-bold text-[#0c1a30] dark:text-white flex flex-wrap items-center gap-2">
              <span>Ask My AI Coach</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 uppercase tracking-wide">
                Calibrated to Target
              </span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Personalized guidance for {target.examName} {target.stage} ({target.targetScore} marks target)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClearChat}
          className="min-h-[36px] px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs flex items-center gap-1 shrink-0"
          title="Clear Coach Conversation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Quick Prompts Pills */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Quick Coaching Prompts:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendMessage(p)}
              disabled={isLoading}
              className="min-h-[34px] px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-800 dark:hover:text-blue-300 text-slate-700 dark:text-slate-200 text-xs font-medium transition-all cursor-pointer disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="h-80 overflow-y-auto space-y-4 pr-1 p-2.5 sm:p-3 bg-slate-50/60 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-800">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 sm:gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'ai' && (
              <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-1 ${
                m.sender === 'user'
                  ? 'bg-[#1D4ED8] text-white rounded-tr-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-2xs rounded-tl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
              <div
                className={`text-[10px] text-right font-mono ${
                  m.sender === 'user' ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {m.timestamp}
              </div>
            </div>

            {m.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-[#0c1a30] dark:bg-slate-700 text-white flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 rounded-2xl p-3.5 text-xs border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 animate-spin" />
              <span>Analyzing target performance and preparing coaching recommendation...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 text-xs flex items-center justify-between gap-2 border border-rose-200 dark:border-rose-800">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={() => sendMessage(messages[messages.length - 1]?.text || 'What should I study today?')}
              className="text-rose-800 dark:text-rose-300 font-bold underline cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your study targets, timing, or weak areas..."
          disabled={isLoading}
          className="flex-1 min-h-[44px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50 transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="min-h-[44px] px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-40 text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ask Coach</span>
        </button>
      </form>
    </div>
  );
};
