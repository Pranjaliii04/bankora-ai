/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { calculateStudentAnalytics } from '../utils/analyticsCalculations.ts';
import {
  Bot,
  Send,
  User,
  Sparkles,
  Info,
  RotateCcw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Zap,
  HelpCircle,
  Lightbulb,
  FileQuestion,
  TrendingUp,
  Clock,
  Target,
  BookOpen,
  ArrowRight,
  X,
  RefreshCw,
} from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  isLiveAi?: boolean;
  model?: string;
  notice?: string;
  status?: 'sending' | 'success' | 'error';
}

interface QuestionContextData {
  questionText: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  topicName?: string;
  subject?: string;
}

const STORAGE_KEY_PREFIX = 'bankora_ai_assistant_history_';

const QUICK_PROMPTS = [
  {
    id: 'concept',
    label: 'Explain a Banking Exam Concept',
    prompt: 'Can you explain the "Only a few" Syllogism concept with Venn diagram rules and examples?',
    icon: Lightbulb,
  },
  {
    id: 'question',
    label: 'Explain a Practice Question',
    prompt: 'How do I solve a 3-variable circular seating arrangement puzzle with facing inward and outward?',
    icon: FileQuestion,
  },
  {
    id: 'revise',
    label: 'Revise a Topic',
    prompt: 'Give me a fast, high-yield summary of Quadratic Equation sign elimination tricks for Prelims.',
    icon: BookOpen,
  },
  {
    id: 'speed',
    label: 'Improve My Speed',
    prompt: 'How should I allocate my 20-minute sectional timer in Quant Prelims to score 25+ marks?',
    icon: Clock,
  },
  {
    id: 'plan',
    label: 'Create a Study Plan',
    prompt: 'Build a realistic 6-hour daily study routine balancing Quant, Reasoning, and English for my exam.',
    icon: Target,
  },
  {
    id: 'weak_topics',
    label: 'Help Me Improve Weak Topics',
    prompt: 'My accuracy is low in my weak topics. What is a 5-day recovery drill to fix concept gaps?',
    icon: TrendingUp,
  },
];

export const AiAssistantPage: React.FC = () => {
  const { selectedExam, navigate } = useNavigation();
  const { user } = useAuth();
  const { preferences } = usePreferences();
  const { language, languageInfo } = useLanguage();
  const userId = user?.id || 'guest';

  // Real student analytics to ground AI responses
  const studentAnalytics = useMemo(() => {
    return calculateStudentAnalytics(userId, 'all');
  }, [userId]);

  // Context passed from a practice question (if stored in sessionStorage)
  const [questionContext, setQuestionContext] = useState<QuestionContextData | null>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('bankora_ai_question_context');
      if (stored) {
        const parsed = JSON.parse(stored);
        setQuestionContext(parsed);
      }
    } catch {
      // Ignore session storage errors
    }
  }, []);

  // System Welcome Message
  const welcomeMessageText = useMemo(() => {
    const examName = selectedExam?.name || 'Bank Examinations';
    const weakList = studentAnalytics.needsImprovementTopics.map((t) => t.topicName);

    let base = `Hello Aspirant! I am your **Bankora AI Study Assistant**, specialized in **${examName}**, **IBPS PO/Clerk**, **SBI PO/Clerk**, and **RRB** examinations.

I can help you:
- **Deconstruct Concepts:** Break down complex Quant arithmetic, multi-variable Reasoning puzzles, and English grammar rules.
- **Learn Speed Tricks:** Apply Vedic math calculations, option elimination, and Venn diagram shortcuts.
- **Optimize Pacing:** Master 20-minute sectional timer allocation and avoid negative marking penalties (-0.25).
- **Personalized Diagnosis:** Build structured recovery drills tailored to your practice progress.`;

    if (weakList.length > 0) {
      base += `\n\n*Diagnostics Note:* Your analytics show that **${weakList.slice(0, 2).join(' & ')}** could use extra focus. Click **"Help Me Improve Weak Topics"** below for a targeted drill!`;
    }

    return base;
  }, [selectedExam, studentAnalytics.needsImprovementTopics]);

  // Messages state with local persistence
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}${userId}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.error('Failed to read chat history from localStorage:', e);
      }
    }
    return [
      {
        id: 'welcome_msg_0',
        sender: 'ai',
        text: '', // Will be assigned on mount
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: false,
      },
    ];
  });

  // Assign welcome text if first message is empty
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome_msg_0' && !prev[0].text) {
        return [
          {
            ...prev[0],
            text: welcomeMessageText,
          },
        ];
      }
      return prev;
    });
  }, [welcomeMessageText]);

  // Save history on change
  useEffect(() => {
    if (typeof window !== 'undefined' && messages.length > 0) {
      try {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${userId}`, JSON.stringify(messages.slice(-40)));
      } catch (e) {
        console.error('Failed to save chat history to localStorage:', e);
      }
    }
  }, [messages, userId]);

  // Assistant Status (checks server-side Gemini configuration)
  const [aiStatus, setAiStatus] = useState<{
    configured: boolean;
    model: string;
    provider: string;
    status: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/ai-assistant/status')
      .then((res) => res.json())
      .then((data) => setAiStatus(data))
      .catch((err) => {
        console.warn('Could not fetch AI status:', err);
        setAiStatus({
          configured: false,
          model: 'demo-mode',
          provider: 'Verified Banking Engine',
          status: 'demo_mode',
          message: 'Assistant running with verified banking curriculum knowledge base.',
        });
      });
  }, []);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Clear Chat action
  const handleClearChat = () => {
    const freshWelcome: ChatMessage = {
      id: `welcome_${Date.now()}`,
      sender: 'ai',
      text: welcomeMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isLiveAi: false,
    };
    setMessages([freshWelcome]);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(`${STORAGE_KEY_PREFIX}${userId}`);
      } catch {
        // Ignore
      }
    }
    setErrorMessage(null);
    setLastFailedMessage(null);
  };

  // Clear active question context
  const handleClearQuestionContext = () => {
    setQuestionContext(null);
    try {
      sessionStorage.removeItem('bankora_ai_question_context');
    } catch {
      // Ignore
    }
  };

  // Send message handler
  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend || inputText;
    const cleanText = rawText.trim();
    if (!cleanText || isLoading) return;

    setErrorMessage(null);
    setLastFailedMessage(null);

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: cleanText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending',
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const studentContext = {
        examName: selectedExam?.name || 'Banking & Insurance Recruitment Exams',
        stage: preferences?.stage || 'prelims',
        languageCode: language,
        languageName: languageInfo.name,
        overallAccuracy: studentAnalytics.overallAccuracy,
        recentPace: studentAnalytics.overallAvgSecondsPerQuestion,
        weakTopics: studentAnalytics.needsImprovementTopics.map((t) => t.topicName),
        questionContext: questionContext || undefined,
      };

      const response = await fetch('/api/ai-assistant/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: cleanText,
          history: messages.slice(-6),
          studentContext,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();

      const aiReply: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: data.reply || 'No response generated. Please ask your question again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: data.isLiveAi,
        model: data.model,
        notice: data.notice,
        status: 'success',
      };

      setMessages((prev) =>
        prev.map((m) => (m.id === userMessage.id ? { ...m, status: 'success' as const } : m)).concat(aiReply)
      );
    } catch (err: unknown) {
      console.error('Failed to send message to AI Assistant:', err);
      const errStr = err instanceof Error ? err.message : 'Network error communicating with AI server.';
      setErrorMessage(errStr);
      setLastFailedMessage(cleanText);

      // Mark user message as error
      setMessages((prev) =>
        prev.map((m) => (m.id === userMessage.id ? { ...m, status: 'error' as const } : m))
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Prompt click
  const handleQuickPromptClick = (promptTemplate: string, id: string) => {
    let finalPrompt = promptTemplate;

    if (id === 'weak_topics') {
      const weakList = studentAnalytics.needsImprovementTopics.map((t) => t.topicName);
      if (weakList.length > 0) {
        finalPrompt = `My diagnostic analytics show that my accuracy is below 60% in: ${weakList.join(', ')}. Can you outline a step-by-step strategy to eliminate errors in these topics?`;
      }
    } else if (id === 'question' && questionContext) {
      finalPrompt = `Please explain the question I am currently practicing (${questionContext.topicName || 'General'}). Walk me through the step-by-step reasoning and shortcut logic.`;
    }

    handleSendMessage(finalPrompt);
  };

  // Helper function to render simple markdown formatting (bold, bullet lists, code) cleanly
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');

    return (
      <div className="space-y-2 leading-relaxed">
        {lines.map((line, idx) => {
          // Headers
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} className="font-bold text-sm text-[#0c1a30] dark:text-white pt-1.5 pb-0.5">
                {line.replace('### ', '')}
              </h4>
            );
          }
          if (line.startsWith('## ')) {
            return (
              <h3 key={idx} className="font-bold text-base text-[#0c1a30] dark:text-white pt-2 pb-1 border-b border-slate-100 dark:border-slate-800">
                {line.replace('## ', '')}
              </h3>
            );
          }

          // Bullet points
          if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            const cleanBullet = line.trim().replace(/^[-*]\s+/, '');
            return (
              <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm pl-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-1">•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanBullet) }} />
              </div>
            );
          }

          // Numbered points
          if (/^\d+\.\s+/.test(line.trim())) {
            return (
              <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm pl-2">
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400 shrink-0">
                  {line.trim().match(/^\d+\./)?.[0]}
                </span>
                <span
                  dangerouslySetInnerHTML={{
                    __html: formatInlineMarkdown(line.trim().replace(/^\d+\.\s+/, '')),
                  }}
                />
              </div>
            );
          }

          // Empty line
          if (!line.trim()) {
            return <div key={idx} className="h-1.5" />;
          }

          // Regular paragraph
          return (
            <p
              key={idx}
              className="text-xs sm:text-sm"
              dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }}
            />
          );
        })}
      </div>
    );
  };

  // Inline formatting for **bold**, *italic*, and `code`
  const formatInlineMarkdown = (text: string): string => {
    let formatted = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Bold **text**
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[#0c1a30] dark:text-white">$1</strong>');
    // Italic *text*
    formatted = formatted.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');
    // Code `code`
    formatted = formatted.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs text-blue-800 dark:text-blue-300 border border-slate-200 dark:border-slate-700">$1</code>');

    return formatted;
  };

  return (
    <AppLayout
      pageTitle="AI Study Assistant"
      pageDescription="Intelligent banking exam mentor providing step-by-step problem walkthroughs, speed tactics, conceptual explanations, and diagnostic drills."
      breadcrumbs={[{ label: 'AI Study Assistant' }]}
    >
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded border border-blue-200 dark:border-blue-800 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                <span>Banking Exam AI Mentor</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                {selectedExam.name} ({selectedExam.code})
              </span>
              {aiStatus?.configured ? (
                <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                  <span>Gemini 3.8 Flash Active</span>
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>Verified Banking Engine</span>
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0c1a30] dark:text-white">
              Interactive Study &amp; Concept Assistant
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ask any concept question, paste difficult problems, or request personalized speed advice.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleClearChat}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Clear all messages and start fresh conversation"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Reset Chat</span>
            </button>
          </div>
        </div>

        {/* Active Question Context Banner (When student arrived with a specific question) */}
        {questionContext && (
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200/90 dark:border-blue-800 flex items-start justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <FileQuestion className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-[#0c1a30] dark:text-white flex flex-wrap items-center gap-2">
                  <span>Context: Practice Question Attached</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/70 text-blue-800 dark:text-blue-300 font-semibold">
                    {questionContext.topicName || 'Practice'}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 line-clamp-2">
                  "{questionContext.questionText}"
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearQuestionContext}
              className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-blue-100/60 dark:hover:bg-blue-900/50 cursor-pointer shrink-0"
              title="Remove question context"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Chat Container */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-md overflow-hidden flex flex-col h-[560px] sm:h-[640px]">
          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#F8FAFC] dark:bg-slate-950">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 sm:gap-3 max-w-2xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  {/* Sender Avatar */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                      isUser
                        ? 'bg-[#1D4ED8] text-white shadow-2xs'
                        : 'bg-[#0c1a30] dark:bg-slate-800 text-teal-300 shadow-2xs border border-transparent dark:border-slate-700'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs transition-all ${
                      isUser
                        ? 'bg-[#1D4ED8] text-white rounded-tr-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-800 rounded-tl-xs'
                    }`}
                  >
                    {/* Notice badge if provided */}
                    {msg.notice && !isUser && (
                      <div className="mb-2 text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 inline-block">
                        {msg.notice}
                      </div>
                    )}

                    {/* Formatted body */}
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      renderFormattedText(msg.text)
                    )}

                    {/* Timestamp & Status */}
                    <div
                      className={`flex items-center gap-2 mt-2 pt-1 border-t text-[10px] ${
                        isUser
                          ? 'border-blue-400/40 text-blue-200 justify-end'
                          : 'border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 justify-between'
                      }`}
                    >
                      {!isUser && (
                        <span className="font-mono">
                          {msg.isLiveAi ? 'Gemini 3.8 Flash' : 'Bankora Exam Mentor'}
                        </span>
                      )}
                      <span>{msg.timestamp}</span>
                      {isUser && msg.status === 'error' && (
                        <span className="text-rose-300 font-bold">Failed to send</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Thinking / Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3 max-w-md">
                <div className="w-8 h-8 rounded-xl bg-[#0c1a30] dark:bg-slate-800 text-teal-300 flex items-center justify-center shrink-0 shadow-2xs border border-transparent dark:border-slate-700">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-tl-xs shadow-2xs flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span className="ml-2 font-medium">Formulating step-by-step solution...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error Banner with Retry */}
          {errorMessage && (
            <div className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/60 border-t border-rose-200 dark:border-rose-800 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              {lastFailedMessage && (
                <button
                  type="button"
                  onClick={() => handleSendMessage(lastFailedMessage)}
                  className="px-2.5 py-1.5 min-h-[36px] rounded-lg bg-rose-600 text-white font-semibold text-xs cursor-pointer hover:bg-rose-700 transition-colors flex items-center gap-1 shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          {/* Quick Prompts Chips */}
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
              Quick Topics:
            </span>
            {QUICK_PROMPTS.map((qp) => {
              const Icon = qp.icon;
              return (
                <button
                  key={qp.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickPromptClick(qp.prompt, qp.id)}
                  className="shrink-0 px-3 py-1.5 min-h-[36px] rounded-xl bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:border-blue-300 dark:hover:border-blue-700 text-slate-700 dark:text-slate-200 text-xs font-medium border border-slate-200 dark:border-slate-700 cursor-pointer transition-all flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
                >
                  <Icon className="w-3 h-3 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>{qp.label}</span>
                </button>
              );
            })}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about syllabus patterns, shortcut tricks, or paste a practice question..."
              value={inputText}
              disabled={isLoading}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 min-h-[44px] px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8] bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="px-4 sm:px-5 py-3 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-40 disabled:hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs flex items-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
};
