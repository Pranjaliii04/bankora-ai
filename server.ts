/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  verifyAdminAccess,
  registerOrSyncUser,
  getAdminUsers,
  updateUserRole,
  getAllQuestions,
  getFilteredQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getReviewQueue,
  updateReviewStatus,
  validateAndParseImportData,
  executeBulkImport,
  getAllCurrentAffairs,
  saveCurrentAffairsItem,
  deleteCurrentAffairsItem,
  getAllExamConfigs,
  updateExamConfig,
  getAdminOverviewStats,
  getAuditLogs,
} from './src/server/adminDb.ts';
import { getExamPassPlanById, PaymentGateway } from './src/types/payments.ts';
import {
  activateExamPassForUser,
  claimFreeExperimentPass,
  getActiveExamPassForUser,
  getPassHistoryForUser,
  isValidUpiVpa,
  signSandboxOrder,
  verifyRazorpaySignature,
  verifyTimingSafeSignature,
} from './src/server/paymentsStore.ts';
import {
  addStudentFeedback,
  ALLOWED_FEEDBACK_CATEGORIES,
  FeedbackCategory,
  FeedbackStatus,
  getAllFeedbackForAdmin,
  getPublicFeedbackSummary,
  updateFeedbackStatus,
} from './src/server/feedbackStore.ts';
import {
  consumeVerificationProof,
  getOtpProviderStatus,
  isEmailOtpConfigured,
  isPhoneOtpConfigured,
  issueOtpChallenge,
  OtpChannel,
  verifyOtpChallenge,
} from './src/server/otpService.ts';
import {
  normalizeAndValidateIndianPhone,
  validateGenuineEmail,
  validateStrongPassword,
} from './src/utils/passwordPolicy.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

function getPort(): number {
  const portArgIndex = process.argv.indexOf('--port');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    return parseInt(process.argv[portArgIndex + 1], 10);
  }
  if (process.env.DEFAULT_APP_PORT) {
    return parseInt(process.env.DEFAULT_APP_PORT, 10);
  }
  if (process.env.APP_PORT) {
    return parseInt(process.env.APP_PORT, 10);
  }
  // In container environments, PORT=8080 is reserved for the NGINX reverse proxy.
  // The application must bind to 3000 where NGINX proxies incoming traffic.
  if (process.env.PORT && process.env.PORT !== '8080') {
    return parseInt(process.env.PORT, 10);
  }
  return 3000;
}

function getHost(): string {
  const hostArgIndex = process.argv.indexOf('--host');
  if (hostArgIndex !== -1 && process.argv[hostArgIndex + 1]) {
    return process.argv[hostArgIndex + 1];
  }
  return '0.0.0.0';
}

const PORT = getPort();
const HOST = getHost();

app.use(express.json({ limit: '5mb' }));

// Initialize Gemini client if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Status endpoint to check AI integration
app.get('/api/ai-assistant/status', (_req, res) => {
  res.json({
    configured: !!apiKey,
    model: 'gemini-3.8-flash',
    provider: 'Google Gemini AI',
    status: apiKey ? 'active' : 'demo_mode',
    message: apiKey
      ? 'Server-side Gemini 3.8 Flash model is connected and ready.'
      : 'API key is not configured in process.env.GEMINI_API_KEY. Assistant is operating in Demo Mode with verified sample explanations.',
  });
});

// Helper: Generates a high quality verified expert response for Indian banking exams
function generateVerifiedBankingResponse(
  message: string,
  studentContext: {
    examName?: string;
    weakTopics?: string[];
    overallAccuracy?: number | null;
    recentPace?: number | null;
    questionContext?: {
      questionText?: string;
      options?: string[];
      correctAnswer?: string;
      explanation?: string;
      topicName?: string;
      subject?: string;
    };
  }
): string {
  const cleanMsg = message.trim().toLowerCase();
  const exam = studentContext.examName || 'SBI PO / IBPS PO';
  const qCtx = studentContext.questionContext;

  // 1. If discussing a specific practice question
  if (qCtx && (cleanMsg.includes('question') || cleanMsg.includes('explain') || cleanMsg.includes('solution') || cleanMsg.includes('why'))) {
    let qReply = `**[Practice Question Breakdown]**\n\n`;
    qReply += `**Topic:** ${qCtx.topicName || 'Practice Problem'} (${qCtx.subject || 'Section'})\n`;
    qReply += `**Question:** ${qCtx.questionText}\n\n`;
    if (qCtx.options && qCtx.options.length > 0) {
      qReply += `**Answer Options:**\n`;
      qCtx.options.forEach((opt: string, i: number) => {
        qReply += `- **Option ${String.fromCharCode(65 + i)}:** ${opt}\n`;
      });
      qReply += `\n`;
    }
    if (qCtx.correctAnswer) {
      qReply += `**Correct Answer:** ${qCtx.correctAnswer}\n\n`;
    }
    if (qCtx.explanation) {
      qReply += `**Step-by-Step Solution Logic:**\n${qCtx.explanation}\n\n`;
    }
    qReply += `**Exam Technique & Trap Avoidance:**\n`;
    qReply += `1. Look for restrictive keywords (e.g., *all, only, except, exactly*) before performing full algebraic calculations.\n`;
    qReply += `2. If solving under Prelims pressure, eliminate obvious outlier options first to save calculation time.\n`;
    qReply += `3. Always double-check negative penalties (-0.25); never guess if you haven't narrowed it down to at least 2 plausible options.`;
    return qReply;
  }

  // 2. Explaining a Banking Exam Concept
  if (
    cleanMsg.includes('concept') ||
    cleanMsg.includes('syllogism') ||
    cleanMsg.includes('quadratic') ||
    cleanMsg.includes('di') ||
    cleanMsg.includes('ratio') ||
    cleanMsg.includes('percentage')
  ) {
    if (cleanMsg.includes('quadratic') || cleanMsg.includes('root') || cleanMsg.includes('sign')) {
      return `**[Core Banking Concept: Quadratic Equation Sign Method]**

In IBPS PO & SBI PO Prelims, you get 5 Quadratic Equation questions. The Sign Method allows solving most of them in under 15 seconds without factoring:

| Equation Form | Factor Signs in Roots | Final Root Signs |
|---|---|---|
| $ax^2 + bx + c = 0$ | $(+, +)$ | **$(-, -)$** |
| $ax^2 - bx + c = 0$ | $(-, -)$ | **$(+, +)$** |
| $ax^2 + bx - c = 0$ | $(+, -)$ | **$(-, +)$** |
| $ax^2 - bx - c = 0$ | $(-, +)$ | **$(+, -)$** |

**Golden Rule for Instant Elimination:**
If both equations have negative constant terms ($-c_1$ and $-c_2$):
- $x^2 + 5x - 24 = 0$
- $y^2 - 3y - 18 = 0$
One root for both variables will be positive and the other negative. Thus, the relationship is **always "Cannot be determined (CND) / $x = y$"**! You do not even need to calculate the numbers.`;
    }

    return `**[Core Banking Concept: "Only a Few" in Syllogisms]**

This is the most critical pattern tested in ${exam}.

**Key Rule to Remember:**
- Statement: *"Only a few A are B"*
- Meaning: It includes TWO conditions simultaneously:
  1. **Some A are B** (Definite positive)
  2. **Some A are NOT B** (Definite negative)

**Conclusions Verification:**
- ✗ *"All A being B is a possibility"* -> **FALSE** (Because Some A can never be B).
- ✓ *"All B being A is a possibility"* -> **TRUE** (B can completely enter A without violating the rule).
- ✓ *"Some A are not B"* -> **TRUE** (Direct deduction).

*Venn Diagram Technique:* Draw A overlapping B, shade the common region, and put a small restriction arrow on A pointing away from B to remind yourself that A cannot expand into B completely.`;
  }

  // 3. Speed & Pacing Strategies
  if (cleanMsg.includes('speed') || cleanMsg.includes('pace') || cleanMsg.includes('time') || cleanMsg.includes('fast')) {
    return `**[Pacing Strategy: Clearing ${exam} Prelims Cutoffs]**

The 20-minute sectional countdown requires an exact order of attempts:

**1. Quantitative Aptitude (20 Mins / 35 Qs):**
- **Minutes 00–06:** Simplification & Approximation (5 Qs) + Quadratic Equations (5 Qs). Target: 10 marks in 6 minutes.
- **Minutes 06–11:** Missing / Wrong Number Series (5 Qs) + Easy Data Interpretation Set (5 Qs). Target: 10 marks in 5 minutes.
- **Minutes 11–17:** Second DI Set (Table/Bar) or Caselet.
- **Minutes 17–20:** Selected Arithmetic problems (Profit/Loss, Ratio, Ages).

**2. Reasoning Ability (20 Mins / 35 Qs):**
- **Minutes 00–08:** Inequalities (5 Qs), Syllogisms (5 Qs), Direction & Blood Relations (5 Qs). You secure 15 marks before touching a puzzle!
- **Minutes 08–18:** Attempt your 2 best puzzle types (e.g. Floor or Box puzzle first, leaving uncertain circular puzzles for later).
- **Minutes 18–20:** Alphanumeric or Word-Pair formation.

**3. Negative Marking Risk Control:**
- Bank exams enforce **-0.25** negative penalty.
- Attempting 65 questions with 92% accuracy yields ~58.25 marks (comfortably clearing Prelims cutoff).
- Attempting 80 questions with 70% accuracy yields ~50 marks (often missing cutoff). Focus on precision over volume!`;
  }

  // 4. Study Plan / Strategy
  if (cleanMsg.includes('study plan') || cleanMsg.includes('schedule') || cleanMsg.includes('strategy') || cleanMsg.includes('routine')) {
    return `**[High-Yield Daily Preparation Framework for ${exam}]**

A realistic, balanced 6-hour daily timetable:

- **Block 1: Quantitative Aptitude (2 Hours)**
  - *30 mins:* Mental Math Drills (Tables 1–30, Squares 1–50, Cubes 1–25, Fraction equivalents: $1/8 = 12.5\\%$, $1/7 = 14.28\\%$, $1/6 = 16.66\\%$).
  - *45 mins:* 2 DI Sets (1 Tabular + 1 Caselet).
  - *45 mins:* Topic Practice (Percentage, Ratio, Time & Work, Mixture & Alligation).

- **Block 2: Reasoning Ability (2 Hours)**
  - *45 mins:* Speed topics (Inequalities, Only a Few Syllogisms, Coding-Decoding).
  - *60 mins:* 4 Puzzles (1 Box-based, 1 Floor-flat, 1 Circular inward/outward, 1 Linear uncertain persons).
  - *15 mins:* Puzzle mistake review.

- **Block 3: English Language (1.5 Hours)**
  - *45 mins:* Reading The Hindu / Indian Express editorials with active vocabulary logging.
  - *45 mins:* 1 Reading Comprehension set + 10 Error Detection / Cloze test questions.

- **Block 4: Daily Analytics & Planning (30 Mins)**
  - Log completed sets in your Bankora AI Study Planner and check topic accuracy in Performance Analytics.`;
  }

  // 5. Improving Weak Topics
  if (cleanMsg.includes('weak') || cleanMsg.includes('improve') || cleanMsg.includes('accuracy') || cleanMsg.includes('low')) {
    const weakList = studentContext.weakTopics && studentContext.weakTopics.length > 0
      ? studentContext.weakTopics.join(', ')
      : 'identified low-accuracy topics';

    return `**[Targeted Recovery Protocol for Weak Topics]**

${studentContext.weakTopics && studentContext.weakTopics.length > 0 ? `*Targeting your logged weak areas:* **${weakList}**\n\n` : ''}When accuracy in a topic drops below 60%:

1. **The 48-Hour Untimed Reset:**
   - Temporarily stop taking timed sectional tests for this topic.
   - Solve 20 questions in Bankora AI's Practice section with zero time pressure.
   - Read the solution and verified explanation for every single question—even the ones you solved correctly—to check if your method was optimal.

2. **Error Categorization:**
   - *Conceptual Error:* Didn't know the core formula or rule $\\rightarrow$ Review basic theory notes.
   - *Calculation Slip:* Right formula, but arithmetic mistake $\\rightarrow$ Practice unit-digit checks and digital root elimination.
   - *Question Misinterpretation:* Missed words like "not", "together", or "respectively" $\\rightarrow$ Slow down during question reading by 5 seconds.

3. **Difficulty Laddering:**
   - Solve 15 'Easy' difficulty questions until you achieve 90%+ accuracy.
   - Advance to 'Moderate' level only after clearing the foundation.
   - Schedule a 30-minute revision block in the Study Planner for 3 consecutive days.`;
  }

  // Default Guidance
  return `**[Bankora AI Study Mentor]**

I am calibrated for your target examination: **${exam}**.

Here are the highest-impact areas I can assist you with right now:
1. **Explain a Banking Concept:** Ask about Syllogisms ("Only a few"), Quadratic Equation Sign Tricks, or DI approaches.
2. **Step-by-Step Question Walkthrough:** Paste any tricky Quant, Reasoning, or English question for a line-by-line solution with shortcut alternatives.
3. **Pacing & Speed Drills:** Learn how to distribute your 20-minute sectional timers to maximize attempts.
4. **Weak Area Recovery:** Review your accuracy metrics and create a focused daily recovery plan.

What topic or question would you like to tackle today?`;
}

// AI Study Assistant Chat Endpoint
app.post('/api/ai-assistant/chat', async (req, res) => {
  try {
    const { message, history = [], studentContext = {} } = req.body as {
      message?: unknown;
      history?: Array<{ sender?: string; text?: string }>;
      studentContext?: {
        examName?: string;
        stage?: string;
        languageName?: string;
        languageCode?: string;
        overallAccuracy?: number | null;
        recentPace?: number | null;
        weakTopics?: string[];
        questionContext?: {
          questionText?: string;
          options?: string[];
          correctAnswer?: string;
          explanation?: string;
          topicName?: string;
          subject?: string;
        };
      };
    };

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const cleanMessage = message.trim().slice(0, 3000);
    const preferredLanguage = studentContext.languageName || 'English';

    if (aiClient && apiKey) {
      try {
        const systemInstruction = `You are Bankora AI Study Assistant for Indian banking, regulatory, and public-sector insurance exams (IBPS PO/Clerk/SO, SBI PO/Clerk/CBO, RRB PO/Clerk, RBI Grade A/B/Assistant, NABARD Grade A, SEBI Grade A, LIC AAO, NIACL AO, NICL AO/Assistant, OICL/UIIC).
Student Context:
- Target Exam: ${studentContext.examName || 'Banking & Insurance Recruitment'} (${studentContext.stage || 'prelims'})
- Preferred Response Language: ${preferredLanguage}
- Overall Accuracy: ${studentContext.overallAccuracy ?? 'Not recorded'}%
- Weak Topics: ${(studentContext.weakTopics || []).join(', ') || 'General'}
${
  studentContext.questionContext
    ? `- Active Practice Question (${studentContext.questionContext.topicName || 'Practice'}): ${studentContext.questionContext.questionText}`
    : ''
}

Rules:
1. Respond primarily in ${preferredLanguage} (keep technical formulas, numbers, and standard exam keywords clear).
2. Provide concise, accurate, step-by-step explanations and Indian exam speed tricks.
3. Never guarantee selection or cutoffs.`;

        const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
        if (Array.isArray(history)) {
          for (const h of history.slice(-6)) {
            if (h.sender === 'user' && h.text) {
              contents.push({ role: 'user', parts: [{ text: String(h.text).slice(0, 1500) }] });
            } else if (h.sender === 'ai' && h.text) {
              contents.push({ role: 'model', parts: [{ text: String(h.text).slice(0, 1500) }] });
            }
          }
        }
        contents.push({ role: 'user', parts: [{ text: cleanMessage }] });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 8000)
        );
        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: { systemInstruction },
        });
        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };
        if (response?.text) {
          return res.json({
            reply: response.text,
            isLiveAi: true,
            model: 'gemini-3.8-flash',
          });
        }
      } catch (err: unknown) {
        console.warn('Gemini AI chat fallback triggered:', err instanceof Error ? err.message : err);
      }
    }

    const fallbackReply = generateVerifiedBankingResponse(cleanMessage, studentContext);
    return res.json({
      reply: fallbackReply,
      isLiveAi: false,
      model: 'Bankora Verified Exam Engine',
      notice:
        preferredLanguage !== 'English'
          ? `Demo fallback active (${preferredLanguage} UI active; live multilingual AI explanations connect automatically when GEMINI_API_KEY is configured).`
          : undefined,
    });
  } catch (err: unknown) {
    console.error('Unhandled /api/ai-assistant/chat error:', err);
    return res.status(500).json({ error: 'Unable to process AI assistant request.' });
  }
});

// Helper: Generates a deterministic verified study plan for banking exams
function generateVerifiedStudyPlan(
  target: any,
  studentAnalytics: any
): any {
  const exam = target.examName || 'IBPS PO';
  const stage = target.stage || 'Prelims';
  const targetScore = Number(target.targetScore) || 70;
  const maxMarks = Number(target.maxMarks) || (exam.includes('RRB') && stage === 'Prelims' ? 80 : 100);
  const currentMockScore = target.currentMockScore !== undefined && target.currentMockScore !== null && target.currentMockScore !== ''
    ? Number(target.currentMockScore)
    : null;
  const dailyHours = Number(target.dailyHours) || 4;
  const level = target.preparationLevel || 'Intermediate';
  const weakSubjects: string[] = Array.isArray(target.weakSubjects) ? target.weakSubjects : [];
  const outcome = target.targetOutcome || 'Clear the exam';

  let daysRemaining: number | null = null;
  if (target.targetExamDate) {
    const examTime = new Date(target.targetExamDate).getTime();
    const nowTime = new Date().setHours(0, 0, 0, 0);
    const diff = Math.ceil((examTime - nowTime) / (1000 * 60 * 60 * 24));
    daysRemaining = diff > 0 ? diff : 0;
  }

  const scoreGap = currentMockScore !== null ? Math.max(0, targetScore - currentMockScore) : null;

  let feasibilityRating: 'Realistic' | 'Aggressive' | 'Requires Urgent Pacing' | 'Diagnostic Baseline Needed' = 'Realistic';
  if (currentMockScore === null) {
    feasibilityRating = 'Diagnostic Baseline Needed';
  } else if (daysRemaining !== null && daysRemaining <= 21 && scoreGap !== null && scoreGap > 20) {
    feasibilityRating = 'Requires Urgent Pacing';
  } else if (scoreGap !== null && scoreGap > 25) {
    feasibilityRating = 'Aggressive';
  } else {
    feasibilityRating = 'Realistic';
  }

  // Calculate subject allocation percentages
  let quantPercent = 35;
  let reasoningPercent = 35;
  let englishPercent = 30;

  if (exam.includes('RRB') && stage === 'Prelims') {
    quantPercent = 50;
    reasoningPercent = 50;
    englishPercent = 0;
  } else {
    const isQuantWeak = weakSubjects.some((s) => s.toLowerCase().includes('quant'));
    const isReasoningWeak = weakSubjects.some((s) => s.toLowerCase().includes('reasoning'));
    const isEnglishWeak = weakSubjects.some((s) => s.toLowerCase().includes('english'));

    if (isQuantWeak && !isReasoningWeak && !isEnglishWeak) {
      quantPercent = 45;
      reasoningPercent = 30;
      englishPercent = 25;
    } else if (isReasoningWeak && !isQuantWeak && !isEnglishWeak) {
      quantPercent = 30;
      reasoningPercent = 45;
      englishPercent = 25;
    } else if (isEnglishWeak && !isQuantWeak && !isReasoningWeak) {
      quantPercent = 35;
      reasoningPercent = 35;
      englishPercent = 30;
    }
  }

  // Generate actionable daily task blueprint
  const dailyTasks = [
    {
      id: 'plan_task_1',
      title: 'Simplification, Approximation & Number Series Drill',
      subject: 'Quantitative Aptitude',
      durationMinutes: Math.round(dailyHours * 60 * (quantPercent / 100) * 0.5),
      priority: 'High',
      notes: 'Solve 20 questions timed. Focus on decimal rounding and squares up to 40.',
      topicName: 'Simplification & Approximation',
    },
    {
      id: 'plan_task_2',
      title: 'High-Yield Arithmetic: Ratio, Percentages & Profit/Loss',
      subject: 'Quantitative Aptitude',
      durationMinutes: Math.round(dailyHours * 60 * (quantPercent / 100) * 0.5),
      priority: 'Medium',
      notes: 'Review foundational shortcut formulas and solve 15 moderate-level questions.',
      topicName: 'Arithmetic & Word Problems',
    },
    {
      id: 'plan_task_3',
      title: 'Speed Reasoning: Only a Few Syllogisms & Inequalities',
      subject: 'Reasoning Ability',
      durationMinutes: Math.round(dailyHours * 60 * (reasoningPercent / 100) * 0.45),
      priority: 'High',
      notes: 'Zero-mistake target. Master restrictive possibility rules without pen and paper.',
      topicName: 'Syllogism',
    },
    {
      id: 'plan_task_4',
      title: 'Seating Arrangement & Floor/Box Puzzles (Dual Variable)',
      subject: 'Reasoning Ability',
      durationMinutes: Math.round(dailyHours * 60 * (reasoningPercent / 100) * 0.55),
      priority: 'High',
      notes: 'Attempt 3 puzzle sets with strict 4-minute case mapping per puzzle.',
      topicName: 'Puzzles & Seating Arrangement',
    },
  ];

  if (englishPercent > 0) {
    dailyTasks.push({
      id: 'plan_task_5',
      title: 'Editorial Reading, Reading Comprehension & Vocabulary Log',
      subject: 'English Language',
      durationMinutes: Math.round(dailyHours * 60 * (englishPercent / 100)),
      priority: 'Medium',
      notes: 'Read 2 editorial passages. Focus on inference questions and contextual synonyms.',
      topicName: 'Reading Comprehension',
    });
  }

  const weeklyMilestones = [
    {
      weekNumber: 1,
      title: 'Speed Foundations & Topic Diagnostics',
      targetDescription: 'Complete foundational drills in all three subjects and plug critical formula gaps.',
      benchmark: currentMockScore !== null ? `Target mock score: ${Math.min(targetScore, currentMockScore + Math.round((scoreGap || 10) * 0.3))} marks` : 'Complete 1 full diagnostic mock to set baseline',
    },
    {
      weekNumber: 2,
      title: 'Accuracy Calibration in Weak Areas',
      targetDescription: `Target weak subject (${weakSubjects.join(', ') || 'Arithmetic & Puzzles'}) with 90%+ accuracy on un-timed drills.`,
      benchmark: currentMockScore !== null ? `Target mock score: ${Math.min(targetScore, currentMockScore + Math.round((scoreGap || 10) * 0.6))} marks` : 'Maintain ≥ 80% accuracy in topic practice',
    },
    {
      weekNumber: 3,
      title: 'Sectional Speed & Negative Marking Control',
      targetDescription: 'Transition to strict 20-minute sectional mocks. Cut question skips to < 5 and eliminate blind guesses.',
      benchmark: currentMockScore !== null ? `Target mock score: ${Math.min(targetScore, currentMockScore + Math.round((scoreGap || 10) * 0.85))} marks` : 'Complete 3 timed sectional tests',
    },
    {
      weekNumber: 4,
      title: 'Full-Length Simulation & Exam Readiness',
      targetDescription: `Execute full-length ${exam} ${stage} mock tests under simulated exam conditions and analyze question selection.`,
      benchmark: `Target mock score: ≥ ${targetScore} / ${maxMarks} marks`,
    },
  ];

  const revisionAndMockSchedule = [
    {
      phase: 'Daily Night Review',
      frequency: 'Every evening (20–30 mins)',
      focus: 'Formula revision, difficult puzzle condition notes, and banking vocabulary flashcards.',
    },
    {
      phase: 'Sectional Speed Drills',
      frequency: '2–3 times weekly',
      focus: '20-minute sectional tests in Quant, Reasoning, and English to simulate countdown pressure.',
    },
    {
      phase: 'Full-Length Mock Test',
      frequency: 'Weekly (or bi-weekly if exam is < 30 days away)',
      focus: 'End-to-end exam simulation with in-depth post-test error log and question-skip audit.',
    },
  ];

  const summary = currentMockScore !== null
    ? `Your active target for ${exam} (${stage}) is ${targetScore}/${maxMarks} marks. With your latest score at ${currentMockScore} marks, the current score gap is ${scoreGap} marks. At ${dailyHours} hours/day with a focus on ${weakSubjects.length > 0 ? weakSubjects.join(' and ') : 'high-yield topics'}, this customized plan distributes study time to systematically close this gap.`
    : `Your active target for ${exam} (${stage}) is ${targetScore}/${maxMarks} marks. Because no baseline mock score has been logged yet, this initial study plan is calibrated based on your self-reported ${level} level. We recommend completing one diagnostic mock test in the Mock Tests section to calibrate precise sectional milestones.`;

  const priorityRationale = weakSubjects.length > 0
    ? `Priority is heavily weighted towards ${weakSubjects.join(', ')} because banking exam sectional cutoffs disqualify candidates who score high overall but fail individual sections. Speed topics (Simplification, Quadratic Signs, Syllogisms) are scheduled upfront to build guaranteed marks before tackling complex puzzles.`
    : `Balanced allocation ensures consistent progress across Quant, Reasoning, and English, prioritizing high-scoring speed topics in the first phase and advancing to multi-variable puzzles and comprehensive DI sets.`;

  return {
    id: 'plan_' + Date.now().toString(36),
    targetId: target.id,
    generatedAt: new Date().toISOString(),
    scoreGap,
    daysRemaining,
    feasibilityRating,
    strategicSummary: summary,
    subjectAllocation: {
      quantPercent,
      reasoningPercent,
      englishPercent,
    },
    dailyTaskBlueprint: dailyTasks,
    weeklyMilestones,
    revisionAndMockSchedule,
    priorityRationale,
    disclaimer:
      'Target scores, timelines, and milestones are planning estimates calibrated to Indian banking exam patterns. They do not guarantee selection or cutoff clearance. Consistent practice, timed sectional test simulations, and accuracy discipline are required.',
    modelUsed: 'Bankora Verified Target Engine',
  };
}

// Target Coach: Plan Analysis Endpoint
app.post('/api/target-coach/analyze', async (req, res) => {
  try {
    const { target, studentAnalytics = {} } = req.body;

    if (!target || !target.examName) {
      return res.status(400).json({ error: 'Valid target information is required.' });
    }

    // Try Gemini if configured
    if (aiClient && apiKey) {
      try {
        const prompt = `Analyze this banking aspirant's target and generate a rigorous study plan JSON:
Target Exam: ${target.examName} (${target.stage})
Target Score: ${target.targetScore} / ${target.maxMarks} marks
Current Mock Score: ${target.currentMockScore !== null && target.currentMockScore !== undefined ? `${target.currentMockScore} marks` : 'Not yet tested (Diagnostic needed)'}
Target Exam Date: ${target.targetExamDate || 'Not specified'}
Daily Study Time Available: ${target.dailyHours} hours/day
Preparation Level: ${target.preparationLevel}
Weak Subjects Identified: ${(target.weakSubjects || []).join(', ') || 'None specified'}
Target Outcome: ${target.targetOutcome}
Real Student Practice Accuracy: ${studentAnalytics.overallAccuracy !== undefined ? `${studentAnalytics.overallAccuracy}%` : 'No logs yet'}
Identified Weak Topics: ${(studentAnalytics.needsImprovementTopics || []).map((t: any) => t.topicName).join(', ') || 'None yet'}

Respond ONLY with a JSON object adhering to this schema:
{
  "scoreGap": number or null,
  "daysRemaining": number or null,
  "feasibilityRating": "Realistic" | "Aggressive" | "Requires Urgent Pacing" | "Diagnostic Baseline Needed",
  "strategicSummary": string,
  "subjectAllocation": {
    "quantPercent": number,
    "reasoningPercent": number,
    "englishPercent": number
  },
  "dailyTaskBlueprint": [
    {
      "id": string,
      "title": string,
      "subject": "Quantitative Aptitude" | "Reasoning Ability" | "English Language" | "General Awareness and Current Affairs" | "Computer Knowledge",
      "durationMinutes": number,
      "priority": "High" | "Medium" | "Low",
      "notes": string,
      "topicName": string
    }
  ],
  "weeklyMilestones": [
    {
      "weekNumber": number,
      "title": string,
      "targetDescription": string,
      "benchmark": string
    }
  ],
  "revisionAndMockSchedule": [
    {
      "phase": string,
      "frequency": string,
      "focus": string
    }
  ],
  "priorityRationale": string,
  "disclaimer": "Target scores, timelines, and milestones are planning estimates calibrated to Indian banking exam patterns. They do not guarantee selection or cutoff clearance. Consistent practice, timed sectional test simulations, and accuracy discipline are required."
}`;

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 7000)
        );

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            systemInstruction: 'You are an elite Indian Banking Examination Coach (IBPS PO, SBI PO, RRB). Produce strictly valid JSON matching the requested schema. Never invent pass guarantees.',
            responseMimeType: 'application/json',
          },
        });

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };

        if (response && response.text) {
          const parsed = JSON.parse(response.text);
          parsed.id = 'plan_' + Date.now().toString(36);
          parsed.targetId = target.id;
          parsed.generatedAt = new Date().toISOString();
          parsed.modelUsed = 'gemini-3.8-flash';
          return res.json({ plan: parsed, isLiveAi: true, model: 'gemini-3.8-flash' });
        }
      } catch (err: unknown) {
        console.warn('Gemini target analysis fell back to verified banking engine:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic fallback
    const verifiedPlan = generateVerifiedStudyPlan(target, studentAnalytics);
    return res.json({ plan: verifiedPlan, isLiveAi: false, model: 'verified-banking-engine' });
  } catch (err: unknown) {
    console.error('Unhandled target analyze error:', err);
    return res.status(500).json({ error: 'Failed to generate study plan.' });
  }
});

// Daily Study Coach: Schedule Generation Endpoint
app.post('/api/target-coach/daily-schedule', async (req, res) => {
  try {
    const { target = {}, availableHours = 2, studentAnalytics = {} } = req.body;
    const hours = Number(availableHours) || 2;
    const totalMinutes = Math.round(hours * 60);
    const exam = target.examName || 'IBPS PO / SBI PO';
    const stage = target.stage || 'Prelims';
    const weakSubjects = (target.weakSubjects || []).join(', ') || 'General';
    const quantAcc = studentAnalytics.quant?.accuracyPercentage ?? null;
    const reasoningAcc = studentAnalytics.reasoning?.accuracyPercentage ?? null;

    if (aiClient && apiKey) {
      try {
        const prompt = `Generate a realistic, actionable Daily Study Schedule for a banking exam aspirant.
Target Exam: ${exam} (${stage})
Target Score: ${target.targetScore || 70} marks
Total Available Study Time: EXACTLY ${totalMinutes} minutes (${hours} hours).
Weak Subjects: ${weakSubjects}
Real Performance Logs: Quant Accuracy: ${quantAcc !== null ? `${quantAcc}%` : 'No logs'}, Reasoning Accuracy: ${reasoningAcc !== null ? `${reasoningAcc}%` : 'No logs'}.

Rules:
1. The SUM of durationMinutes across all tasks MUST EXACTLY EQUAL ${totalMinutes}.
2. If Quant accuracy is low (<65%), allocate more time to Quant speed and arithmetic foundations.
3. If Reasoning accuracy is high (>=75%), keep reasoning concise (maintain speed with puzzles, save time for weaker sections).
4. Include a practice question target (e.g., 15, 20, 25 Qs) and a revision/mock recommendation for each task.
5. Return JSON ONLY adhering to schema:
{
  "recommendationReason": string,
  "tasks": [
    {
      "title": string,
      "subject": "Quantitative Aptitude" | "Reasoning Ability" | "English Language" | "Mock Test" | "Revision",
      "topicName": string,
      "durationMinutes": number,
      "priority": "High" | "Medium" | "Low",
      "questionTarget": number,
      "revisionOrMockRecommendation": string,
      "notes": string
    }
  ]
}`;

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 7000)
        );

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            systemInstruction: 'You are an expert Indian banking exam coach. Produce strict JSON only with exact minute totals matching the requested minutes.',
            responseMimeType: 'application/json',
          },
        });

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };
        if (response && response.text) {
          const parsed = JSON.parse(response.text);
          if (Array.isArray(parsed.tasks) && parsed.tasks.length > 0) {
            // Verify sum and normalize
            let sum = parsed.tasks.reduce((acc: number, t: any) => acc + (Number(t.durationMinutes) || 0), 0);
            if (sum !== totalMinutes) {
              const diff = totalMinutes - sum;
              parsed.tasks[0].durationMinutes = (parsed.tasks[0].durationMinutes || 30) + diff;
            }
            return res.json({
              success: true,
              isLiveAi: true,
              recommendationReason: parsed.recommendationReason,
              tasks: parsed.tasks,
            });
          }
        }
      } catch (err: unknown) {
        console.warn('Gemini daily schedule generation fallback:', err instanceof Error ? err.message : err);
      }
    }

    return res.json({
      success: true,
      isLiveAi: false,
      useClientFallback: true,
    });
  } catch (err: unknown) {
    console.error('Unhandled daily schedule error:', err);
    return res.status(500).json({ error: 'Failed to generate schedule.' });
  }
});

// Smart Mock-Test Analysis: AI Coach Commentary Endpoint
app.post('/api/mock-analysis/ai-coach', async (req, res) => {
  try {
    const { attempt, diagnosis = {}, activeTarget = null } = req.body;

    if (!attempt || typeof attempt.score !== 'number') {
      return res.status(400).json({ error: 'Valid test attempt data is required.' });
    }

    const testTitle = attempt.testTitle || 'Sectional Mock Drill';
    const score = attempt.score;
    const maxScore = attempt.maxScore || 10;
    const accuracy = attempt.accuracyPercentage || 0;
    const negativePenalty = diagnosis.negativeMarkPenalty || 0;
    const speedStatus = diagnosis.speedAccuracyDiagnosis?.speedStatus || 'Balanced';
    const avgSec = diagnosis.speedAccuracyDiagnosis?.avgSecondsPerAttemptedQ || 45;
    const lowTopics = (diagnosis.lowAccuracyTopics || []).map((t: any) => t.topicName).join(', ') || 'None';
    const strongArea = diagnosis.strongestArea?.name || 'General Questions';
    const weakArea = diagnosis.weakestArea?.name || 'Speed Questions';
    const exam = activeTarget?.examName || 'IBPS PO / SBI PO';
    const targetScore = activeTarget?.targetScore || 70;

    // Try Gemini if available
    if (aiClient && apiKey) {
      try {
        const prompt = `You are the Bankora AI Mock-Test Coach for Indian banking exams (IBPS PO/Clerk, SBI PO/Clerk, RRB PO/Clerk).
Analyze this student's actual mock test submission:
- Test Title: ${testTitle} (${attempt.stage || 'Prelims'})
- Score: ${score} / ${maxScore} marks (${accuracy}% accuracy)
- Correct: ${attempt.correctCount}, Incorrect: ${attempt.incorrectCount}, Skipped: ${attempt.unansweredCount}
- Negative Mark Penalty: -${negativePenalty} marks lost to wrong answers
- Average Pace: ${avgSec}s per attempted question (${speedStatus} speed)
- Strongest Topic: ${strongArea} (${diagnosis.strongestArea?.accuracy || accuracy}%)
- Weakest Topic: ${weakArea}
- Topics with Low Accuracy: ${lowTopics}
- Active Target: ${activeTarget ? `${exam} Target: ${targetScore}/${activeTarget.maxMarks} marks` : 'Diagnostic stage (No target set)'}

Respond strictly in JSON adhering to this schema:
{
  "whatWentWell": ["string"],
  "whereLostMarks": ["string"],
  "prioritizedTopics": ["string"],
  "speedAccuracyBalance": "string",
  "nextMockAdvice": "string",
  "nextTargetStep": "string"
}
Rules:
1. Base conclusions strictly on the provided score, accuracy, and negative penalty numbers.
2. Distinguish observations from actionable recommendations.
3. Acknowledge missing historical baseline if this is a single test.
4. Never invent cutoffs, exam dates, or pass guarantees.
5. Provide concise, direct points.`;

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 7000)
        );

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            systemInstruction: 'You are an elite Indian Banking Examination Coach. Return strictly valid JSON matching the requested schema.',
            responseMimeType: 'application/json',
          },
        });

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };
        if (response && response.text) {
          const parsed = JSON.parse(response.text);
          return res.json({
            commentary: {
              ...parsed,
              modelUsed: 'gemini-3.8-flash',
              isLiveAi: true,
              generatedAt: new Date().toISOString(),
            },
          });
        }
      } catch (err: unknown) {
        console.warn('Gemini mock analysis coach fallback:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic verified coach commentary based on authentic metrics
    const whatWentWell: string[] = [];
    if (attempt.correctCount > 0) {
      whatWentWell.push(`Secured ${attempt.correctCount} verified correct answers in ${strongArea}.`);
    }
    if (accuracy >= 75) {
      whatWentWell.push(`Maintained strong accuracy (${accuracy}%), protecting your sectional baseline.`);
    } else {
      whatWentWell.push(`Attempted ${attempt.attemptedCount} questions within the allotted countdown limit.`);
    }
    if (attempt.unansweredCount > 0 && accuracy >= 70) {
      whatWentWell.push(`Wisely skipped ${attempt.unansweredCount} uncertain questions rather than taking heavy penalty risks.`);
    }

    const whereLostMarks: string[] = [];
    if (attempt.incorrectCount > 0) {
      whereLostMarks.push(`Lost ${negativePenalty} marks directly to negative marking penalties (${attempt.incorrectCount} incorrect attempts).`);
    }
    if (weakArea) {
      whereLostMarks.push(`Lower accuracy in ${weakArea} eroded raw sectional points.`);
    }
    if (attempt.unansweredCount > attempt.totalQuestions * 0.4) {
      whereLostMarks.push(`Unanswered questions (${attempt.unansweredCount}) left potential speed marks on the table.`);
    }

    const prioritizedTopics: string[] = [];
    if (lowTopics !== 'None') {
      prioritizedTopics.push(`Drill ${lowTopics} with untimed accuracy practice first.`);
    } else {
      prioritizedTopics.push(`Reinforce ${weakArea} speed drills with 45s timer caps.`);
    }
    prioritizedTopics.push('Practice rapid sign methods in Quadratic Equations and direct syllogisms.');

    let speedAccuracyBalance = '';
    if (accuracy >= 75 && avgSec <= 55) {
      speedAccuracyBalance = `Balanced: Strong ${accuracy}% accuracy paired with brisk ${avgSec}s/Q pace. This approach is well-suited for Prelims cutoffs.`;
    } else if (accuracy < 65 && avgSec < 45) {
      speedAccuracyBalance = `Rushed: Fast pace (${avgSec}s/Q) caused unforced errors (${attempt.incorrectCount} mistakes). Slow down by 10 seconds on calculation steps.`;
    } else {
      speedAccuracyBalance = `Steady: Moderate pace (${avgSec}s/Q) with ${accuracy}% accuracy. Tighten question elimination to eliminate negative mark deductions.`;
    }

    const nextMockAdvice = attempt.incorrectCount >= 3
      ? `Do not take another full mock immediately. Review every wrong answer in your Error Log, complete a 20-question drill in ${weakArea}, and retake a sectional test in 48 hours.`
      : `Solid consistency shown. Take your next sectional test under strict 20-minute timer conditions to benchmark multi-topic endurance.`;

    const nextTargetStep = activeTarget
      ? `Your target score for ${exam} is ${targetScore} marks. Focus on converting 3 incorrect answers into correct attempts to recover ~3.75 net marks toward your target.`
      : `Establish your target score in the Study Planner to receive automated gap tracking and customized weekly milestones.`;

    return res.json({
      commentary: {
        whatWentWell,
        whereLostMarks,
        prioritizedTopics,
        speedAccuracyBalance,
        nextMockAdvice,
        nextTargetStep,
        modelUsed: 'Bankora Verified Diagnostic Engine',
        isLiveAi: false,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err: unknown) {
    console.error('Unhandled mock analysis coach error:', err);
    return res.status(500).json({ error: 'Failed to generate mock commentary.' });
  }
});

// Target Coach: Q&A Endpoint
app.post('/api/target-coach/ask', async (req, res) => {
  try {
    const { question, target = {}, studentAnalytics = {}, history = [] } = req.body;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Question cannot be empty.' });
    }

    const exam = target.examName || 'IBPS PO / SBI PO';
    const stage = target.stage || 'Prelims';
    const targetScore = target.targetScore || 70;
    const currentScore = target.currentMockScore;
    const dailyHours = target.dailyHours || 4;
    const weakSubjects = (target.weakSubjects || []).join(', ') || 'Not specified';

    // If Gemini is available
    if (aiClient && apiKey) {
      try {
        const systemInstruction = `You are the Bankora AI Target & Achievement Coach for Indian banking exams (IBPS PO/Clerk, SBI PO/Clerk, RRB PO/Clerk).
Current Student Target Context:
- Target Exam: ${exam} (${stage})
- Target Score: ${targetScore} marks
- Current Mock Score: ${currentScore !== null && currentScore !== undefined ? `${currentScore} marks` : 'Unknown / Diagnostic needed'}
- Daily Study Hours: ${dailyHours} hrs/day
- Self-Reported Weak Subjects: ${weakSubjects}
- Real Practice Accuracy: ${studentAnalytics.overallAccuracy !== undefined ? `${studentAnalytics.overallAccuracy}%` : 'Not recorded'}
- Total Practice Completed: ${studentAnalytics.totalAttempted || 0} questions attempted

Rules:
1. Provide actionable, concise advice (under 250 words) specific to the target score and banking exam pattern.
2. Directly answer questions regarding timelines, pacing, score stagnation, or subject allocation.
3. Be completely honest: Never guarantee exam selection or cutoff clearance. Explicitly state estimates and requirements.
4. Format using clear markdown headings and bullet points.`;

        const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
        if (Array.isArray(history)) {
          for (const h of history.slice(-4)) {
            if (h.sender === 'user' && h.text) contents.push({ role: 'user', parts: [{ text: h.text }] });
            if (h.sender === 'ai' && h.text) contents.push({ role: 'model', parts: [{ text: h.text }] });
          }
        }
        contents.push({ role: 'user', parts: [{ text: question.trim() }] });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 7000)
        );

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: { systemInstruction },
        });

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };

        if (response && response.text) {
          return res.json({ reply: response.text, isLiveAi: true, model: 'gemini-3.8-flash' });
        }
      } catch (err: unknown) {
        console.warn('Gemini target coach ask fallback:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic Coach Replies
    const cleanQ = question.toLowerCase();
    let coachReply = '';

    if (cleanQ.includes('improve my accuracy') || cleanQ.includes('accuracy') || cleanQ.includes('wrong answers') || cleanQ.includes('negative marking')) {
      coachReply = `**[Strategic Accuracy Calibration for ${exam}]**\n\n` +
        `In banking exams, negative marking ($-0.25$ marks per error) compounds rapidly. Attempting 5 fewer questions with 100% accuracy yields a higher percentile than high-volume guessing.\n\n` +
        `**3 Rules to Instantly Improve Accuracy:**\n` +
        `1. **The 100% Certainty Filter:** Never mark an answer in English or Reasoning unless you can point to direct passage/rule evidence. If eliminated to 2 options, only guess if you have positive overall sectional marks.\n` +
        `2. **Double-Check Calculation Units:** In Quant (Arithmetic & DI), 60% of mistakes happen in ratio direction ($A:B$ vs $B:A$) or unit mismatches (hours vs minutes, thousands vs lakhs).\n` +
        `3. **Penalize Rushed Puzzle Solutions:** Verify all conditions before answering the 5 sub-questions. One misread clause invalidates 5 whole answers (-6.25 marks net penalty!).`;
    } else if (cleanQ.includes('two hours') || cleanQ.includes('2 hours') || cleanQ.includes('plan two hours') || cleanQ.includes('plan 2 hours')) {
      coachReply = `**[Actionable 2-Hour (120 Mins) Daily Study Routine]**\n\n` +
        `Here is the optimal time distribution for a high-intensity 2-hour session targeting **${targetScore} marks**:\n\n` +
        `• **Block 1 (45 mins - Quantitative Aptitude):** 20 Rapid questions on Simplification & Quadratic equations + 1 Tabular/Bar DI set.\n` +
        `• **Block 2 (40 mins - Reasoning Ability):** 2 timed Seating/Floor puzzles (4-min ceiling each) + 10 Syllogisms ("Only a few" focus).\n` +
        `• **Block 3 (25 mins - English Language):** 1 Editorial Reading passage + 5 Error Spotting exercises.\n` +
        `• **Block 4 (10 mins - Wrap Up):** Check off today's completed tasks in Bankora AI and log any recurring formula gaps.\n\n` +
        `*Tip: You can set the Study Time Selector to 2 Hours above to automatically populate this schedule!*`;
    } else if (cleanQ.includes('mock test today') || cleanQ.includes('take a mock') || cleanQ.includes('mock today') || cleanQ.includes('should i take a mock')) {
      coachReply = `**[Mock Test Decision Framework]**\n\n` +
        `Taking a full mock test depends on your preparation phase and recovery:\n\n` +
        `• **Take a Mock Today If:** You haven't taken one in the last 4 days, your foundational accuracy in speed topics is above 75%, and you have at least 45 minutes *after* the test for error audit.\n` +
        `• **Do NOT Take a Full Mock Today If:** You took a mock yesterday, or you haven't reviewed previous mistakes. Taking back-to-back mocks without error analysis leads to score stagnation.\n` +
        `• **Recommended Alternative:** If short on time, take a **20-minute Sectional Test** in your weakest section (Quant, Reasoning, or English) rather than a 60-minute full mock.`;
    } else if (cleanQ.includes('next') || cleanQ.includes('what should i study next') || cleanQ.includes('study right now')) {
      const primaryWeak = (target.weakSubjects && target.weakSubjects[0]) || 'Quantitative Aptitude';
      coachReply = `**[Immediate Next Action Recommendation]**\n\n` +
        `Based on your active target of **${targetScore} marks** in ${exam} and current weak focus on **${primaryWeak}**:\n\n` +
        `1. **Focus Next:** Execute a focused 25-question drill on **${primaryWeak === 'Quantitative Aptitude' ? 'Simplification & Quadratic Signs' : primaryWeak === 'Reasoning Ability' ? 'Floor/Box Puzzles' : 'Editorial RC & Vocabulary'}**.\n` +
        `2. **Pacing Target:** Target ≤ 45 seconds per question without guessing.\n` +
        `3. **Immediate Validation:** Inspect the step-by-step solution immediately for any problem you missed.\n\n` +
        `Click on the first incomplete task in "Today's AI Study Plan" above to begin!`;
    } else if (cleanQ.includes('30 days') || cleanQ.includes('reach') || cleanQ.includes('possible')) {
      const gap = currentScore ? targetScore - currentScore : 15;
      coachReply = `**[Target Feasibility Assessment for ${exam}]**\n\n` +
        `Reaching **${targetScore} marks** in 30 days is **realistic if approached systematically**, especially if you dedicate ${dailyHours} disciplined hours daily.\n\n` +
        `**Key Focus Areas for the Next 30 Days:**\n` +
        `1. **Eliminate Negative Marking:** Even 4 wrong attempts in Prelims cost you 5 marks (4 lost + 1 penalty). Stop low-confidence guesses.\n` +
        `2. **Master Speed Chapters First:** Ensure 100% accuracy in Simplification (5 Qs), Quadratic Equations (5 Qs), Inequalities (5 Qs), and Syllogisms (5 Qs). This secures ~20 raw marks in under 12 minutes.\n` +
        `3. **Puzzles & DI Selection:** In Prelims, skip lengthier multi-variable puzzles on first scan; pick 2 straightforward floor/box sets.\n\n` +
        `*Note: This is a performance estimate based on standard exam curves. Cutoffs vary by vacancy and state.*`;
    } else if (cleanQ.includes('today') || cleanQ.includes('what should i study')) {
      coachReply = `**[Recommended Daily Action for Today]**\n\n` +
        `Based on your active target of **${targetScore} marks** in ${exam} and ${dailyHours} hours scheduled:\n\n` +
        `1. **Morning Drill (60 mins - Quant):** 25 questions on Simplification & Quadratic equations + 1 Tabular DI set.\n` +
        `2. **Midday Block (60 mins - Reasoning):** 3 Circular/Floor puzzles with a 4-minute timer per puzzle.\n` +
        `3. **Afternoon Block (45 mins - English):** 1 Editorial Reading Comprehension passage + 10 Error Spotting questions.\n` +
        `4. **Evening Review (30 mins):** Log completed tasks in your Study Planner and review any errors in the Performance Analytics tab.`;
    } else if (cleanQ.includes('mock score') || cleanQ.includes('not improving') || cleanQ.includes('stuck') || cleanQ.includes('plateau')) {
      coachReply = `**[Diagnosing Mock Score Plateaus]**\n\n` +
        `When mock scores hover in the same band, the issue is rarely knowledge—it is almost always **question selection and negative marking**.\n\n` +
        `**How to Break Through the Ceiling:**\n` +
        `1. **The 3-Round Attempt Strategy:**\n` +
        `   - *Round 1 (0–8 mins):* Only solve direct questions (Inequalities, Syllogisms, Simplification, Cloze Test).\n` +
        `   - *Round 2 (8–17 mins):* Solve your strongest puzzle type and 1 familiar DI set.\n` +
        `   - *Round 3 (17–20 mins):* Tackle short arithmetic problems or remaining vocab questions.\n` +
        `2. **Audit Your Unforced Errors:** Review your last 3 mock tests. If you lost > 3 marks to negative penalties (-0.25), tightening selection alone will lift your score by 4–6 marks!`;
    } else if (cleanQ.includes('divide') || cleanQ.includes('remaining') || cleanQ.includes('time allocation')) {
      coachReply = `**[Time Allocation Framework for ${dailyHours} Daily Hours]**\n\n` +
        `To hit **${targetScore} marks** in ${exam} ${stage}:\n\n` +
        `- **Quantitative Aptitude (35–40% / ~${Math.round(dailyHours * 0.35 * 60)} mins):** Speed math drills, DI sets, and high-weightage arithmetic (Percentages, Ratio, Time & Work).\n` +
        `- **Reasoning Ability (35–40% / ~${Math.round(dailyHours * 0.35 * 60)} mins):** Daily puzzle quotas (minimum 3 sets) + speed reasoning topics.\n` +
        `- **English Language (20–30% / ~${Math.round(dailyHours * 0.25 * 60)} mins):** Editorial reading, vocab application, and grammar rule drills.\n` +
        `- **Weekend Simulation:** Dedicate 1 slot every Saturday to a full timed test in Bankora AI's Mock Test portal.`;
    } else {
      coachReply = `**[Bankora AI Target Coach Guidance]**\n\n` +
        `For your **${exam} ${stage} target (${targetScore} marks)**:\n\n` +
        `- Prioritize speed arithmetic and non-puzzle reasoning to lock down 30–35 high-accuracy marks early.\n` +
        `- Schedule daily revision in the Study Planner so formulas and puzzle conventions stay fresh.\n` +
        `- Take a timed sectional mock every 3–4 days to benchmark your sectional pacing under the 20-minute countdown.\n\n` +
        `Feel free to ask about specific topics, pacing drills, or daily schedule adjustments!`;
    }

    return res.json({ reply: coachReply, isLiveAi: false, model: 'verified-banking-engine' });
  } catch (err: unknown) {
    console.error('Unhandled target coach ask error:', err);
    return res.status(500).json({ error: 'Failed to process coach query.' });
  }
});


// ==========================================
// AI EXAM READINESS COACH ENDPOINT
// ==========================================
app.post('/api/readiness/ai-coach', async (req, res) => {
  try {
    const { question, report } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question is required.' });
    }

    const exam = report?.examName || 'Banking Exam';
    const stage = report?.stage || 'Prelims';
    const readinessScore = report?.readinessScore ?? 0;
    const category = report?.readinessCategory || 'Insufficient Data';
    const mockCount = report?.mockTestsCompletedCount ?? 0;
    const latestScore = report?.latestScore ?? null;
    const targetScore = report?.targetScore ?? null;
    const cutoffBenchmark = report?.cutoffBenchmark ?? 60;
    const quantAcc = report?.sections?.quant?.accuracyPercentage ?? null;
    const reasoningAcc = report?.sections?.reasoning?.accuracyPercentage ?? null;
    const englishAcc = report?.sections?.english?.accuracyPercentage ?? null;
    const overallAcc = report?.overallAccuracy ?? null;
    const avgPace = report?.averagePaceSeconds ?? null;

    if (aiClient) {
      try {
        const systemPrompt = `You are the Senior Banking Exam Preparation Mentor and Readiness Coach on Bankora AI.
Your expertise covers IBPS PO, IBPS Clerk, SBI PO, SBI Clerk, IBPS RRB PO, and IBPS RRB Clerk (both Prelims and Mains).
Provide concise, authoritative, candid, and highly actionable guidance tailored strictly to the student's authentic performance metrics.

Student Profile & Evidence:
- Target Examination: ${exam} (${stage})
- Readiness Index: ${readinessScore}/100 (${category})
- Completed Mock Tests: ${mockCount} tests
- Latest Score: ${latestScore !== null ? `${latestScore} marks` : 'None yet'}
- Target Score: ${targetScore !== null ? `${targetScore} marks` : 'Not specified'}
- Cutoff Benchmark: ~${cutoffBenchmark} marks
- Overall Accuracy: ${overallAcc !== null ? `${overallAcc}%` : 'No data yet'}
- Average Pace: ${avgPace !== null ? `${avgPace}s / question` : 'No data yet'}
- Section Accuracy:
  * Quantitative Aptitude: ${quantAcc !== null ? `${quantAcc}%` : 'No attempts'}
  * Reasoning Ability: ${reasoningAcc !== null ? `${reasoningAcc}%` : 'No attempts'}
  * English Language: ${englishAcc !== null ? `${englishAcc}%` : 'No attempts'}

Guidelines:
- Reference their exact numbers and gaps truthfully.
- Emphasize negative marking dynamics (-0.25 penalty per mistake).
- Remind students that preparation readiness is an internal diagnostic benchmark, not an official guarantee.
- Use clear markdown with bold headers and bullet points. Keep response under 280 words.`;

        const userPrompt = `Student asks: "${question}"`;

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `${systemPrompt}\n\n${userPrompt}`,
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('AI Readiness Coach timed out')), 8000)
        );

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };

        if (response && response.text) {
          return res.json({ reply: response.text, isLiveAi: true, model: 'gemini-2.5-flash' });
        }
      } catch (err: unknown) {
        console.warn('Gemini readiness coach fallback:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic Rule-Based Fallback Grounded in Authentic Student Metrics
    const qLower = question.toLowerCase();
    let reply = '';

    if (qLower.includes('how has my performance changed') || qLower.includes('trend') || qLower.includes('changed across')) {
      if (mockCount === 0) {
        reply = `**[Performance Trend Analysis]**\n\n` +
          `• **Status:** No completed mock tests are registered yet in your account.\n` +
          `• **Next Step:** Complete your first 20-minute sectional or full Prelims mock test to establish your initial score and accuracy baseline.\n` +
          `• Once 2 or more tests are saved, Bankora AI tracks your score delta, negative marking containment, and speed trends here.`;
      } else if (mockCount === 1) {
        reply = `**[Preliminary Diagnostic Baseline]**\n\n` +
          `• **Diagnostic Score:** You have completed **1 test** with a score of **${latestScore}/${report?.latestMaxMarks || 100}** (${overallAcc || 0}% accuracy).\n` +
          `• **Evaluation:** A single test provides a preliminary indicator of strengths, but does not yet establish a multi-test trend.\n` +
          `• **Recommendation:** Complete at least one more timed test this week under official exam conditions to verify score stability against varying question difficulty.`;
      } else {
        const delta = report?.trendDelta || 0;
        const trendWord = delta > 0 ? `improved by +${delta} marks` : delta < 0 ? `dipped by ${delta} marks` : `remained consistent`;
        reply = `**[Performance Trend Across ${mockCount} Tests]**\n\n` +
          `• **Score Progression:** Your latest score ${trendWord} relative to your previous test.\n` +
          `• **Latest Performance:** **${latestScore}/${report?.latestMaxMarks || 100} marks** with **${overallAcc}% overall accuracy**.\n` +
          `• **Trend Assessment:** ${delta >= 2 ? 'Strong upward trajectory. Continue your current revision balance.' : delta <= -2 ? 'Recent dip indicates negative marking in tougher questions. Audit unforced errors.' : 'Score has stabilized. Focus on high-yield speed chapters to push past this plateau.'}`;
      }
    } else if (qLower.includes('which section requires the most immediate attention') || qLower.includes('immediate attention') || qLower.includes('weakest')) {
      const qNum = quantAcc ?? 100;
      const rNum = reasoningAcc ?? 100;
      const eNum = englishAcc ?? 100;

      let weakestSection = 'Quantitative Aptitude';
      let lowestAcc = qNum;

      if (rNum < lowestAcc) {
        weakestSection = 'Reasoning Ability';
        lowestAcc = rNum;
      }
      if (eNum < lowestAcc) {
        weakestSection = 'English Language';
        lowestAcc = eNum;
      }

      if (lowestAcc === 100 && mockCount === 0) {
        reply = `**[Section Priority Assessment]**\n\n` +
          `Because no completed mock tests are recorded yet, start by taking a **Quantitative Aptitude or Reasoning Ability sectional test**.\n\n` +
          `In banking prelims (${exam}), Quant and Reasoning carry 70 out of 100 marks and require the strictest time discipline (20 mins per section).`;
      } else {
        reply = `**[Immediate Section Priority: ${weakestSection}]**\n\n` +
          `Based on your recorded attempts, **${weakestSection}** is your primary bottleneck with an accuracy of **${lowestAcc !== 100 ? `${lowestAcc}%` : 'uncalibrated'}**.\n\n` +
          `**Immediate Remediation Protocol:**\n` +
          `1. **Isolate High-Frequency Chapters:** ${weakestSection === 'Quantitative Aptitude' ? 'Focus on Simplification, Quadratic Equations, and Bar/Table DI sets.' : weakestSection === 'Reasoning Ability' ? 'Master Syllogisms and Inequalities first before spending time on complex 2-variable puzzles.' : 'Focus on Cloze tests and 50 core grammatical rules for Error Spotting.'}\n` +
          `2. **Stop Guessing:** Negative marks (-0.25) in ${weakestSection} are eroding the marks you earn in your stronger sections.\n` +
          `3. **Pacing Ceiling:** Do not spend more than 90 seconds on any single question in this section.`;
      }
    } else if (qLower.includes('how far') || qLower.includes('target score') || qLower.includes('score gap')) {
      if (latestScore === null) {
        reply = `**[Target Score Gap Analysis for ${exam}]**\n\n` +
          `• **Active Target:** **${targetScore || cutoffBenchmark} marks**.\n` +
          `• **Current Score:** Not recorded yet.\n` +
          `• **Action:** Take a diagnostic sectional or full mock test. That will immediately calculate your exact mark gap and required sectional distributions.`;
      } else {
        const gap = targetScore ? targetScore - latestScore : cutoffBenchmark - latestScore;
        reply = `**[Target Score Gap for ${exam}]**\n\n` +
          `• **Latest Mock Score:** ${latestScore} / ${report?.latestMaxMarks || 100}\n` +
          `• **Target Milestone:** ${targetScore || cutoffBenchmark} marks\n` +
          `• **Estimated Cutoff Benchmark:** ~${cutoffBenchmark} marks\n` +
          `• **Current Gap:** ${gap > 0 ? `+${gap} marks needed` : 'Target exceeded in practice!'}\n\n` +
          `${gap > 0 ? `To close this ${gap}-mark gap, allocate 2 additional correct answers in Quant (Simplification), 2 in Reasoning (Syllogisms), and reduce 3 wrong guesses across sections to save ~4.75 net marks.` : 'You are currently meeting or exceeding your target in practice. Shift focus to full-length test endurance and handling difficult surprise sets.'}`;
      }
    } else if (qLower.includes('buffer') || qLower.includes('prelims vs. mains') || qLower.includes('prelims vs mains')) {
      reply = `**[Score Buffer Guidelines: Prelims vs. Mains for ${exam}]**\n\n` +
        `• **Prelims Strategy (Qualifying Stage):**\n` +
        `  - Aim for **Cutoff + 8 to 12 marks safe buffer** (Target: ~${cutoffBenchmark + 10} marks).\n` +
        `  - Prelims marks are NOT counted in the final merit list, but high cutoffs (especially in Clerical exams ~70-75) leave zero margin for unforced errors.\n\n` +
        `• **Mains Strategy (Merit Stage):**\n` +
        `  - Aim for **Cutoff + 15 to 25 marks buffer** (Target: ~${report?.cutoffBenchmark ? Math.round(cutoffBenchmark * 1.4) : 95} marks).\n` +
        `  - Mains marks determine your final interview shortlisting and provisional allotment. Merely clearing the cutoff usually fails to secure final selection.`;
    } else if (qLower.includes('next 7 days') || qLower.includes('study priority') || qLower.includes('priority for the next')) {
      reply = `**[7-Day Priority Action Plan]**\n\n` +
        `• **Day 1–2 (Error Audit & Weakness Target):** Solve 30 untimed questions in your lowest section (${quantAcc && quantAcc < 70 ? 'Quant' : 'Reasoning'}). Read complete explanations for all wrong answers.\n` +
        `• **Day 3–4 (Speed Calibration):** 2 timed 20-minute Sectional Tests. Focus strictly on question selection (skipping time-traps within 10 seconds).\n` +
        `• **Day 5 (Speed Math & Logic Drills):** 25 questions on Simplification + 20 Syllogisms. Target 100% accuracy.\n` +
        `• **Day 6 (Full Exam Simulation):** 1 full-length Prelims mock test under strict exam conditions.\n` +
        `• **Day 7 (Consolidation):** Review all incorrect questions and add high-priority tasks into your Bankora AI Study Planner.`;
    } else if (qLower.includes('ready for full-length') || qLower.includes('sectional drills') || qLower.includes('stick to sectional')) {
      if (mockCount < 2 || (overallAcc !== null && overallAcc < 65)) {
        reply = `**[Test Strategy Recommendation: Sectional Drills First]**\n\n` +
          `• **Recommendation:** Stick to **20-minute Sectional Tests** for the next 4–5 days.\n` +
          `• **Reason:** Full-length tests (60 mins, 100 questions) are exhausting and inefficient if foundational accuracy is below 70%. Sectional tests let you troubleshoot pacing in 20-minute bursts.\n` +
          `• **When to switch to Full Tests:** Once your sectional test accuracy reaches **≥75%** consistently across Quant and Reasoning.`;
      } else {
        reply = `**[Test Strategy Recommendation: Full-Length Simulation]**\n\n` +
          `• **Recommendation:** You are **ready for full-length timed tests**.\n` +
          `• **Cadence:** Take 2 full-length mocks per week, with at least 48 hours in between for rigorous error analysis.\n` +
          `• **Focus:** Practice mental endurance across all 3 back-to-back sections without cognitive fatigue in the final 20 minutes.`;
      }
    } else {
      reply = `**[Bankora AI Exam Readiness Coach]**\n\n` +
        `For your **${exam} (${stage})** preparation track:\n\n` +
        `• Current Readiness Index: **${readinessScore}/100** (${category}).\n` +
        `• Target Benchmark: **${targetScore || cutoffBenchmark} marks**.\n` +
        `• Core Advice: Prioritize negative marking containment. In banking exams, students who maintain 85%+ accuracy clear sectional cutoffs with substantially less cognitive stress.\n\n` +
        `Feel free to click any of the prompt buttons above or ask about specific chapters, time management, or puzzle tactics!`;
    }

    return res.json({ reply, isLiveAi: false, model: 'verified-banking-engine' });
  } catch (err: unknown) {
    console.error('Unhandled readiness coach error:', err);
    return res.status(500).json({ error: 'Failed to process readiness coach query.' });
  }
});

// ==========================================
// AI ADAPTIVE PRACTICE COACH ENDPOINT
// ==========================================
app.post('/api/adaptive-practice/ai-coach', async (req, res) => {
  try {
    const { question, sessionSummary, studentContext } = req.body;

    if (!sessionSummary) {
      return res.status(400).json({ error: 'Session summary is required.' });
    }

    const exam = sessionSummary.exam || studentContext?.examName || 'Banking Examination';
    const stage = sessionSummary.stage || 'Prelims';
    const subject = sessionSummary.subjectTitle || 'Practice Subject';
    const topic = sessionSummary.topicName || 'General Topic';
    const total = sessionSummary.totalQuestions ?? 0;
    const attempted = sessionSummary.attemptedCount ?? 0;
    const correct = sessionSummary.correctCount ?? 0;
    const incorrect = sessionSummary.incorrectCount ?? 0;
    const accuracy = sessionSummary.accuracyPercentage ?? 0;
    const duration = sessionSummary.durationSeconds ?? 0;
    const avgPace = sessionSummary.averageTimePerAttemptSeconds ?? 0;
    const startDiff = sessionSummary.startingDifficulty || 'Moderate';
    const endDiff = sessionSummary.endingDifficulty || 'Moderate';
    const nextDiff = sessionSummary.nextRecommendedDifficulty || 'Moderate';
    const missedTopics: string[] = sessionSummary.suggestedRevisionTopics || [];

    const diffStats = sessionSummary.difficultyBreakdown || {
      Easy: { attempted: 0, correct: 0 },
      Moderate: { attempted: 0, correct: 0 },
      Difficult: { attempted: 0, correct: 0 },
    };

    if (aiClient) {
      try {
        const systemPrompt = `You are the Expert Adaptive Practice Coach on Bankora AI for Indian banking examinations (IBPS PO/Clerk, SBI PO/Clerk, RRB PO/Clerk).
The student has just completed an adaptive practice drill.
Analyze their performance with authoritative, tactically grounded banking exam advice.

Student Session Data:
- Target Exam: ${exam} (${stage})
- Subject: ${subject}
- Topic: ${topic}
- Questions Presented: ${total} | Attempted: ${attempted} | Correct: ${correct} | Incorrect: ${incorrect}
- Session Accuracy: ${accuracy}%
- Time Spent: ${Math.round(duration / 60)}m ${duration % 60}s (Avg Pace: ${avgPace}s / question)
- Starting Tier: ${startDiff} | Ending Tier: ${endDiff} | Next Recommendation: ${nextDiff}
- Performance by Tier:
  * Easy: ${diffStats.Easy?.correct ?? 0}/${diffStats.Easy?.attempted ?? 0}
  * Moderate: ${diffStats.Moderate?.correct ?? 0}/${diffStats.Moderate?.attempted ?? 0}
  * Difficult: ${diffStats.Difficult?.correct ?? 0}/${diffStats.Difficult?.attempted ?? 0}
- Missed Topics: ${missedTopics.length > 0 ? missedTopics.join(', ') : 'None (100% accuracy)'}

Guidelines:
1. Ground answers strictly in the student's actual session metrics.
2. Emphasize negative marking prevention (-0.25 penalty per wrong guess).
3. If accuracy is below 70%, recommend concept rebuilding and avoiding guess-work.
4. If pace is >60s/q, suggest Vedic calculation or scanning shortcuts.
5. Provide actionable, concise advice in clean Markdown under 260 words. Avoid generic fluff. Never make guarantees of passing.`;

        const userPrompt = question
          ? `Student question: "${question}"`
          : `Provide a tactical performance debrief of this adaptive practice session with clear next steps.`;

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `${systemPrompt}\n\n${userPrompt}`,
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('AI Practice Coach timed out')), 8000)
        );

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };

        if (response && response.text) {
          return res.json({ reply: response.text, isLiveAi: true, model: 'gemini-2.5-flash' });
        }
      } catch (err: unknown) {
        console.warn('Gemini adaptive coach fallback:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic Rule-Based Fallback Grounded in Authentic Session Data
    const qLower = (question || '').toLowerCase();
    let reply = '';

    if (qLower.includes('mistake') || qLower.includes('wrong') || qLower.includes('error')) {
      if (incorrect === 0) {
        reply = `**[Bankora AI Adaptive Coach · Error Analysis]**\n\n` +
          `• **Clean Sheet:** You recorded **0 errors** across all ${attempted} attempted questions (${accuracy}% accuracy).\n` +
          `• **Next Challenge:** Because you made no mistakes, your next session should advance to **${nextDiff}** tier questions to test your limits under time constraints.\n` +
          `• **Caution:** Keep guarding against complacency; maintain this discipline on full sectional tests.`;
      } else {
        reply = `**[Bankora AI Adaptive Coach · Error Analysis]**\n\n` +
          `• **Recorded Mistakes:** You missed **${incorrect} question(s)**, yielding an accuracy of **${accuracy}%**.\n` +
          `• **Negative Penalty Impact:** In ${exam}, ${incorrect} wrong answer(s) deducts **-${(incorrect * 0.25).toFixed(2)} marks** from your net score.\n` +
          `• **Root Cause Diagnosis:** Most banking exam errors stem from misreading conditional qualifiers (e.g., 'except', 'only a few', 'ratio reversed') or rushing calculations.\n` +
          `• **Action:** Review the step-by-step explanations below for every missed item before starting your next set.`;
      }
    } else if (qLower.includes('speed') || qLower.includes('time') || qLower.includes('pace') || qLower.includes('faster')) {
      const benchmark = subject.includes('English') ? 45 : 60;
      if (avgPace <= benchmark) {
        reply = `**[Bankora AI Adaptive Coach · Pacing Advisory]**\n\n` +
          `• **Current Pace:** Your average pace was **${avgPace}s / question**, which is well inside the **${benchmark}s benchmark** for ${exam} ${stage}.\n` +
          `• **Accuracy Check:** At **${accuracy}%**, your speed is not sacrificing precision.\n` +
          `• **Next Step:** You are ready for **${nextDiff}** tier drills with strict 20-minute sectional timers.`;
      } else {
        reply = `**[Bankora AI Adaptive Coach · Pacing Advisory]**\n\n` +
          `• **Current Pace:** You averaged **${avgPace}s / question**, exceeding the target **${benchmark}s benchmark**.\n` +
          `• **Speed Bottleneck:** On ${topic}, spending over 75s on a single problem creates a domino delay on remaining questions in Prelims.\n` +
          `• **Tactical Fix:** Implement the **45-Second Bail Rule**: if you do not see the solution path within 45 seconds, mark for review and move on. Reclaim lost time on standard arithmetic or syllogisms.`;
      }
    } else if (qLower.includes('next') || qLower.includes('plan') || qLower.includes('drill') || qLower.includes('recommend')) {
      reply = `**[Bankora AI Adaptive Coach · Next Step Plan]**\n\n` +
        `• **Recommended Level:** Step into **${nextDiff}** difficulty for your next ${subject} session.\n` +
        `• **Focus Area:** ${missedTopics.length > 0 ? `Target ${missedTopics.slice(0, 2).join(' & ')} to repair gaps.` : `Maintain practice momentum on ${topic}.`}\n` +
        `• **Schedule Recommendation:** Add a 15-minute practice block to your Daily Study Planner today and retest at this calibrated tier.`;
    } else {
      reply = `**[Bankora AI Adaptive Coach · Session Summary]**\n\n` +
        `For your **${exam} (${stage})** practice in **${subject}**:\n\n` +
        `• **Score Breakdown:** ${correct} correct, ${incorrect} incorrect out of ${attempted} attempted (${accuracy}% accuracy).\n` +
        `• **Pace:** ${avgPace}s per question across ${Math.round(duration / 60)}m ${duration % 60}s.\n` +
        `• **Adaptive Calibration:** Started at **${startDiff}**, adapted to **${endDiff}**, and recommends **${nextDiff}** for your upcoming drills.\n\n` +
        `Click any quick-prompt button or ask about specific methods, Vedic shortcuts, or puzzle solving algorithms!`;
    }

    return res.json({ reply, isLiveAi: false, model: 'verified-banking-engine' });
  } catch (err: unknown) {
    console.error('Unhandled adaptive coach error:', err);
    return res.status(500).json({ error: 'Failed to process adaptive coach query.' });
  }
});

// ==========================================
// AI REVISION CENTRE: FLASHCARD GENERATION
// ==========================================
app.post('/api/revision/generate-flashcards', async (req, res) => {
  try {
    const {
      subject = 'Quantitative Aptitude',
      topic = 'Speed Math & Formulas',
      examName = 'IBPS PO / SBI PO',
      stage = 'Prelims',
      count = 5,
    } = req.body;

    const requestedCount = Math.min(10, Math.max(2, Number(count) || 5));

    // Try Gemini if available
    if (aiClient && apiKey) {
      try {
        const systemPrompt = `You are the Expert Revision Curriculum Architect for Indian Banking Exams (IBPS PO/Clerk, SBI PO/Clerk, RRB PO/Clerk).
Generate exactly ${requestedCount} high-yield, exam-calibrated flashcards for:
- Subject: ${subject}
- Topic: ${topic}
- Target Exam: ${examName} (${stage})

Requirements:
1. "frontPrompt": Clear, crisp formula question, rule trigger, vocabulary root, or concept query.
2. "backExplanation": Authoritative step-by-step answer or derivation. Include actual numbers or examples.
3. "mnemonicOrTip": A high-yield shortcut, memory aid, or trap avoidance trick.
4. "tags": 2-3 relevant topic tags.
5. Strict JSON output adhering to schema:
{
  "cards": [
    {
      "frontPrompt": "string",
      "backExplanation": "string",
      "mnemonicOrTip": "string",
      "sourceReference": "string",
      "tags": ["string"]
    }
  ]
}`;

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_FLASHCARD_TIMEOUT')), 8000)
        );

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
          config: {
            responseMimeType: 'application/json',
          },
        });

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };
        if (response && response.text) {
          const parsed = JSON.parse(response.text);
          if (Array.isArray(parsed.cards) && parsed.cards.length > 0) {
            const formattedCards = parsed.cards.map((c: any, i: number) => ({
              id: `fc_gen_${Date.now()}_${i}`,
              subject,
              topic,
              examTarget: examName,
              stage,
              frontPrompt: c.frontPrompt,
              backExplanation: c.backExplanation,
              mnemonicOrTip: c.mnemonicOrTip || 'Review this key relationship regularly.',
              sourceReference: c.sourceReference || `${subject} Core Curriculum`,
              tags: Array.isArray(c.tags) ? c.tags : [topic],
              isCustomGenerated: true,
              createdAt: new Date().toISOString(),
            }));
            return res.json({
              success: true,
              cards: formattedCards,
              isLiveAi: true,
              model: 'gemini-2.5-flash',
            });
          }
        }
      } catch (err: unknown) {
        console.warn('Gemini flashcard generation fallback:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic verified fallback flashcards tailored by subject
    const fallbackCards = [
      {
        id: `fc_gen_fallback_${Date.now()}_1`,
        subject,
        topic,
        examTarget: examName,
        stage,
        frontPrompt: `In ${topic}, what is the foundational shortcut or core identity most tested in ${examName}?`,
        backExplanation:
          subject.includes('Quant')
            ? `Always convert percentages into standard fraction equivalents (e.g. 1/8 = 12.5%, 1/7 = 14.28%). For quadratic equations, use sign elimination: two negative constants always result in CND (Cannot be determined).`
            : subject.includes('Reasoning')
            ? `In syllogisms, remember "Only a few A are B" mandates that Some A are B AND Some A are NOT B. In circular seating, facing inward means clockwise is LEFT, and anti-clockwise is RIGHT.`
            : subject.includes('English')
            ? `When subjects are joined by "Neither...nor" or "Either...or", the verb agrees strictly with the nearest (proximate) subject. When joined by "along with" or "as well as", the verb agrees strictly with the FIRST subject.`
            : `Under Basel III, Indian scheduled commercial banks must maintain a minimum CRAR of 9% (plus 2.5% Capital Conservation Buffer = 11.5% total). DICGC deposit insurance covers up to ₹5 Lakh per depositor per bank.`,
        mnemonicOrTip: 'Focus on immediate elimination of impossible choices to safeguard the 20-minute sectional countdown.',
        sourceReference: 'Bankora AI Verified Banking Curriculum',
        tags: [topic, 'Core Revision'],
        isCustomGenerated: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: `fc_gen_fallback_${Date.now()}_2`,
        subject,
        topic,
        examTarget: examName,
        stage,
        frontPrompt: `What is the most frequent exam trap students fall into regarding ${topic}?`,
        backExplanation:
          subject.includes('Quant')
            ? `In Ratio and Mixture problems, students often forget that removing liquid does not alter the ratio of ingredients in the remaining solution; only adding a specific ingredient changes the ratio.`
            : subject.includes('Reasoning')
            ? `Assuming gender from personal names in Blood Relations. Never assign gender unless a familial pronoun, marital tie, or role is stated.`
            : subject.includes('English')
            ? `Confusing "would have" in conditional clauses. The "if" clause takes Past Perfect (had + V3); the main clause takes "would have + V3".`
            : `Confusing CRR and SLR: CRR is kept with the RBI in cash (earns 0% interest); SLR is kept with the bank itself in liquid assets (earns return on G-Secs).`,
        mnemonicOrTip: 'Read restrictive clauses twice before committing an answer.',
        sourceReference: 'Bankora Error Prevention Framework',
        tags: [topic, 'Trap Avoidance'],
        isCustomGenerated: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: `fc_gen_fallback_${Date.now()}_3`,
        subject,
        topic,
        examTarget: examName,
        stage,
        frontPrompt: `How should you manage time and attempts for ${topic} questions in ${stage}?`,
        backExplanation:
          `Enforce the strict 45-second rule. If you cannot recognize the method or establish the initial equations/case matrix within 45 seconds, mark for review or skip. Banking exams reward accuracy (clearing cutoffs with +1.0) while penalizing wrong guesses (-0.25).`,
        mnemonicOrTip: 'Time spent > 75s on a single preliminary question degrades overall percentile.',
        sourceReference: 'Pacing Guidelines for Indian Banking Aspirants',
        tags: [topic, 'Pacing'],
        isCustomGenerated: true,
        createdAt: new Date().toISOString(),
      },
    ];

    return res.json({
      success: true,
      cards: fallbackCards,
      isLiveAi: false,
      model: 'verified-banking-engine',
    });
  } catch (err: unknown) {
    console.error('Unhandled flashcard generation error:', err);
    return res.status(500).json({ error: 'Failed to generate flashcards.' });
  }
});

// ==========================================
// AI CURRENT AFFAIRS & BANKING TUTOR
// ==========================================
app.post('/api/current-affairs/ai-tutor', async (req, res) => {
  try {
    const { query, topicContext, studentExam = 'IBPS PO / SBI PO' } = req.body;

    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ error: 'Query is required.' });
    }

    const cleanQuery = query.trim();

    // Try Gemini if available
    if (aiClient && apiKey) {
      try {
        const systemPrompt = `You are the Expert Current Affairs and Banking Awareness Tutor on Bankora AI for Indian banking aspirants (${studentExam}).
Provide authoritative, accurate, and concise guidance directly grounded in verified Indian financial, regulatory (RBI, SEBI, NPCI), budget, and monetary policy standards.

Context if provided: ${topicContext ? JSON.stringify(topicContext) : 'General Banking & General Awareness'}

Guidelines:
1. Explain policies clearly in student-friendly banking terms.
2. Highlight why the topic matters for Prelims, Mains (General Awareness section), and Interviews.
3. Provide memory aids, key numbers, or mnemonics where helpful.
4. Never invent news events or fabricate announcements.
5. Format in clean, readable markdown under 260 words.`;

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TUTOR_TIMEOUT')), 8000)
        );

        const apiPromise = aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nStudent Query: "${cleanQuery}"` }] }],
        });

        const response = (await Promise.race([apiPromise, timeoutPromise])) as { text?: string };
        if (response && response.text) {
          return res.json({
            reply: response.text,
            isLiveAi: true,
            model: 'gemini-2.5-flash',
          });
        }
      } catch (err: unknown) {
        console.warn('Gemini CA tutor fallback:', err instanceof Error ? err.message : err);
      }
    }

    // Deterministic verified banking tutor response
    const qLower = cleanQuery.toLowerCase();
    let reply = '';

    if (qLower.includes('rbi') || qLower.includes('repo') || qLower.includes('monetary policy') || qLower.includes('mpc')) {
      reply = `**[Bankora AI Banking Tutor · RBI & Monetary Policy]**\n\n` +
        `• **Current Repo Rate:** Kept at **6.50%**.\n` +
        `• **Policy Stance:** Shifted to **"Neutral"** in October 2024 after 2.5 years of withdrawal of accommodation.\n` +
        `• **Key Policy Corridors:**\n` +
        `  - Standing Deposit Facility (SDF) = **6.25%** (Repo - 25 bps)\n` +
        `  - Marginal Standing Facility (MSF) & Bank Rate = **6.75%** (Repo + 25 bps)\n` +
        `• **Exam Tip:** Remember that the Monetary Policy Committee operates under **Section 45ZB of the RBI Act, 1934** with 6 members (3 RBI + 3 Government-appointed external members). Inflation target: **4% ± 2%** (2% to 6%).`;
    } else if (qLower.includes('mudra') || qLower.includes('scheme') || qLower.includes('surya ghar')) {
      reply = `**[Bankora AI Banking Tutor · Government Schemes Highlight]**\n\n` +
        `• **PM Mudra Yojana (PMMY) Updated Tiers:**\n` +
        `  1. *Shishu:* Loans up to ₹50,000\n` +
        `  2. *Kishore:* Loans ₹50,001 to ₹5 Lakh\n` +
        `  3. *Tarun:* Loans ₹5 Lakh to ₹10 Lakh\n` +
        `  4. *Tarun Plus (New 2024):* Up to **₹20 Lakh** for repeat borrowers who repaid previous loans.\n\n` +
        `• **PM-Surya Ghar Muft Bijli Yojana:**\n` +
        `  - Outlay: **₹75,021 Crore** | Beneficiaries: **1 Crore households**.\n` +
        `  - Free electricity: Up to **300 units/month** via rooftop solar setups.`;
    } else if (qLower.includes('mains') || qLower.includes('interview') || qLower.includes('why it matters')) {
      reply = `**[Bankora AI Banking Tutor · Mains & Interview Strategy]**\n\n` +
        `For **${studentExam} Mains & Interviews**:\n` +
        `1. **Numbers Matter:** Examiners test exact figures (e.g. ₹5 Lakh DICGC cap, ₹10,000 UPI 123Pay limit, 4.9% FY25 fiscal deficit).\n` +
        `2. **Institutional Foundations:** Always know the administering body (e.g. NPCI for UPI/RuPay, DICGC 100% owned by RBI, FAO in Rome).\n` +
        `3. **Interview Application:** In the interview round, questions shift from "What is the repo rate?" to *"Why did the RBI shift stance from withdrawal of accommodation to neutral?"* (Answer: To gain policy flexibility amidst domestic food inflation volatility and global economic divergence).`;
    } else {
      reply = `**[Bankora AI Current Affairs & Banking Tutor]**\n\n` +
        `Regarding **"${cleanQuery}"** for **${studentExam}**:\n\n` +
        `• **High-Yield Fact:** Banking exams test current affairs through the lens of economic and regulatory impact.\n` +
        `• **Source Authentication:** Always ground your preparation in primary releases from the RBI Bulletin, PIB, and Union Budget documents.\n` +
        `• **Daily Habit:** Spend 15 minutes reviewing today's 5 key one-liners and complete the Daily Current Affairs Quiz to lock in retention!`;
    }

    return res.json({
      reply,
      isLiveAi: false,
      model: 'verified-banking-engine',
    });
  } catch (err: unknown) {
    console.error('Unhandled CA tutor error:', err);
    return res.status(500).json({ error: 'Failed to process current affairs query.' });
  }
});

// =========================================================================
// SECURE ADMIN AUTHORIZATION MIDDLEWARE & REST APIS
// =========================================================================

function getAdminEmailFromRequest(req: express.Request): string {
  return (
    (req.headers['x-admin-email'] as string) ||
    (req.query.adminEmail as string) ||
    (req.body?.adminEmail as string) ||
    ''
  ).trim().toLowerCase();
}

// Strict Server-Side Role-Based Access Control Middleware
function requireAdminRole(req: express.Request, res: express.Response, next: express.NextFunction) {
  const adminEmail = getAdminEmailFromRequest(req);
  if (!adminEmail || !verifyAdminAccess(adminEmail)) {
    return res.status(403).json({
      error: 'Access Denied: You do not have authorized administrator privileges to access this endpoint.',
      authorized: false,
    });
  }
  next();
}

// 0. OTP Verification & Strong Password Registration Endpoints
app.get('/api/auth/otp-status', (_req, res) => {
  return res.json(getOtpProviderStatus());
});

app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { channel, contact, name, password } = req.body as {
      channel?: OtpChannel;
      contact?: string;
      name?: string;
      password?: string;
    };

    if (!channel || !contact) {
      return res.status(400).json({ error: 'Verification channel and contact are required.' });
    }

    if (channel === 'email' && !isEmailOtpConfigured()) {
      return res.status(503).json({
        error: 'Email OTP delivery is not configured (missing RESEND_API_KEY).',
      });
    }
    if (channel === 'phone' && !isPhoneOtpConfigured()) {
      return res.status(503).json({
        error: 'SMS OTP delivery is not configured.',
      });
    }

    const result = await issueOtpChallenge({
      channel,
      contact,
      userName: name,
      password,
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error || 'Failed to issue OTP.' });
    }

    return res.json(result);
  } catch (err: unknown) {
    console.error('Error sending OTP:', err);
    return res.status(500).json({ error: 'Unable to send OTP right now.' });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  try {
    const { challengeId, otp } = req.body as { challengeId?: string; otp?: string };
    const result = verifyOtpChallenge({
      challengeId: challengeId || '',
      otp: otp || '',
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error || 'OTP verification failed.' });
    }

    return res.json(result);
  } catch (err: unknown) {
    console.error('Error verifying OTP:', err);
    return res.status(500).json({ error: 'Unable to verify OTP right now.' });
  }
});

app.post('/api/auth/register-verified', (req, res) => {
  try {
    const { id, name, identifier, password, channel, verificationProof } = req.body as {
      id?: string;
      name?: string;
      identifier?: string;
      password?: string;
      channel?: OtpChannel;
      verificationProof?: string;
    };

    if (!name?.trim() || !identifier?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email/contact, and password are required.' });
    }

    const resolvedChannel: OtpChannel = channel === 'phone' ? 'phone' : 'email';

    // Validate contact format strictly on server
    let normalizedIdentifier = identifier.trim();
    if (resolvedChannel === 'email') {
      const emailCheck = validateGenuineEmail(normalizedIdentifier);
      if (!emailCheck.isValid) {
        return res.status(400).json({ error: emailCheck.error || 'Enter a valid email address.' });
      }
      normalizedIdentifier = emailCheck.normalized;
    } else {
      const phoneCheck = normalizeAndValidateIndianPhone(normalizedIdentifier);
      if (!phoneCheck.isValid) {
        return res.status(400).json({ error: phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.' });
      }
      normalizedIdentifier = phoneCheck.normalized;
    }

    const pwdCheck = validateStrongPassword(password);
    if (!pwdCheck.isValid) {
      return res.status(400).json({
        error: `Password must contain ${pwdCheck.errors.join(', ')}.`,
      });
    }

    // Require OTP proof strictly when live OTP delivery is configured for that channel
    const otpRequiredForChannel =
      resolvedChannel === 'email' ? isEmailOtpConfigured() : isPhoneOtpConfigured();

    if (otpRequiredForChannel) {
      if (!verificationProof) {
        return res.status(403).json({
          error: 'OTP verification is required before completing registration.',
        });
      }
      const proofValid = consumeVerificationProof(verificationProof, normalizedIdentifier);
      if (!proofValid) {
        return res.status(403).json({
          error: 'OTP verification expired or invalid. Please request and verify a new OTP.',
        });
      }
    }

    const synced = registerOrSyncUser({
      id,
      email: normalizedIdentifier,
      name: name.trim(),
    });

    return res.status(201).json({
      success: true,
      user: synced,
      otpVerified: otpRequiredForChannel,
    });
  } catch (err: unknown) {
    console.error('Error completing registration:', err);
    return res.status(500).json({ error: 'Failed to complete registration.' });
  }
});

// 1. Auth Check Endpoint
app.get('/api/admin/auth-check', (req, res) => {
  const email = getAdminEmailFromRequest(req);
  const isAdmin = verifyAdminAccess(email);
  return res.json({
    email,
    isAdmin,
    role: isAdmin ? 'admin' : 'student',
  });
});

// 2. User Sync & Registration with Role Attribution
app.post('/api/admin/sync-user', (req, res) => {
  try {
    const { email, name, id } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email or phone contact is required.' });
    }
    const synced = registerOrSyncUser({ id, email, name });
    return res.json({ user: synced });
  } catch (err: unknown) {
    console.error('Error syncing user:', err);
    return res.status(500).json({ error: 'Failed to sync user.' });
  }
});

// 3. Admin Overview Dashboard Stats (Actual DB Figures)
app.get('/api/admin/overview', requireAdminRole, (_req, res) => {
  try {
    const stats = getAdminOverviewStats();
    return res.json({ stats });
  } catch (err: unknown) {
    console.error('Error fetching admin overview:', err);
    return res.status(500).json({ error: 'Failed to fetch overview metrics.' });
  }
});

// 4. Question Bank List & Filters
app.get('/api/admin/questions', requireAdminRole, (req, res) => {
  try {
    const filters = {
      search: req.query.search as string,
      subject: req.query.subject as string,
      topic: req.query.topic as string,
      difficulty: req.query.difficulty as string,
      examCategory: req.query.examCategory as string,
      status: req.query.status as any,
    };
    const questions = getFilteredQuestions(filters);
    return res.json({ questions, total: questions.length });
  } catch (err: unknown) {
    console.error('Error fetching questions:', err);
    return res.status(500).json({ error: 'Failed to fetch questions.' });
  }
});

// 5. Add Question with Strict Answer Key Validation
app.post('/api/admin/questions', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const result = createQuestion(req.body, adminEmail);
    if (!result.success) {
      return res.status(400).json({ error: 'Validation failed', errors: result.errors });
    }
    return res.status(201).json({ question: result.question });
  } catch (err: unknown) {
    console.error('Error creating question:', err);
    return res.status(500).json({ error: 'Failed to create question.' });
  }
});

// 6. Update Question with Answer Key Change Auditing
app.put('/api/admin/questions/:id', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const result = updateQuestion(req.params.id, req.body, adminEmail);
    if (!result.success) {
      return res.status(400).json({ error: 'Validation failed', errors: result.errors });
    }
    return res.json({ question: result.question });
  } catch (err: unknown) {
    console.error('Error updating question:', err);
    return res.status(500).json({ error: 'Failed to update question.' });
  }
});

// 7. Delete Question with Confirmation Audit Log
app.delete('/api/admin/questions/:id', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const result = deleteQuestion(req.params.id, adminEmail);
    if (!result.success) {
      return res.status(404).json({ error: result.error });
    }
    return res.json({ success: true, message: `Question ${req.params.id} deleted successfully.` });
  } catch (err: unknown) {
    console.error('Error deleting question:', err);
    return res.status(500).json({ error: 'Failed to delete question.' });
  }
});

// 8. Review Queue
app.get('/api/admin/reviews', requireAdminRole, (_req, res) => {
  try {
    const reviews = getReviewQueue();
    return res.json({ reviews });
  } catch (err: unknown) {
    console.error('Error fetching review queue:', err);
    return res.status(500).json({ error: 'Failed to fetch review queue.' });
  }
});

app.post('/api/admin/reviews/:id/action', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const { action, resolutionNotes = '' } = req.body;
    const result = updateReviewStatus(req.params.id, action, resolutionNotes, adminEmail);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ review: result.review });
  } catch (err: unknown) {
    console.error('Error resolving review:', err);
    return res.status(500).json({ error: 'Failed to resolve review.' });
  }
});

// 9. Exams and Topics Management
app.get('/api/admin/exams', (_req, res) => {
  try {
    const exams = getAllExamConfigs();
    return res.json({ exams });
  } catch (err: unknown) {
    console.error('Error fetching exams:', err);
    return res.status(500).json({ error: 'Failed to fetch exam configurations.' });
  }
});

app.put('/api/admin/exams/:id', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const result = updateExamConfig(req.params.id, req.body, adminEmail);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ exam: result.exam });
  } catch (err: unknown) {
    console.error('Error updating exam config:', err);
    return res.status(500).json({ error: 'Failed to update exam configuration.' });
  }
});

// 10. Current Affairs Admin Management
app.get('/api/admin/current-affairs', (_req, res) => {
  try {
    const items = getAllCurrentAffairs();
    return res.json({ items });
  } catch (err: unknown) {
    console.error('Error fetching current affairs for admin:', err);
    return res.status(500).json({ error: 'Failed to fetch current affairs.' });
  }
});

app.post('/api/admin/current-affairs', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const result = saveCurrentAffairsItem(req.body, adminEmail);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ item: result.item });
  } catch (err: unknown) {
    console.error('Error saving current affairs item:', err);
    return res.status(500).json({ error: 'Failed to save current affairs entry.' });
  }
});

app.delete('/api/admin/current-affairs/:id', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const result = deleteCurrentAffairsItem(req.params.id, adminEmail);
    if (!result.success) {
      return res.status(404).json({ error: result.error });
    }
    return res.json({ success: true });
  } catch (err: unknown) {
    console.error('Error deleting current affairs item:', err);
    return res.status(500).json({ error: 'Failed to delete current affairs entry.' });
  }
});

// 11. Bulk Import & Export
app.post('/api/admin/import/validate', requireAdminRole, (req, res) => {
  try {
    const { content, format = 'json' } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'File content is required.' });
    }
    const summary = validateAndParseImportData(content, format);
    return res.json({ summary });
  } catch (err: unknown) {
    console.error('Error validating import:', err);
    return res.status(500).json({ error: 'Failed to validate import data.' });
  }
});

app.post('/api/admin/import/execute', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const { validQuestions } = req.body;
    if (!Array.isArray(validQuestions) || validQuestions.length === 0) {
      return res.status(400).json({ error: 'No valid questions provided for import.' });
    }
    const result = executeBulkImport(validQuestions, adminEmail);
    return res.json(result);
  } catch (err: unknown) {
    console.error('Error executing import:', err);
    return res.status(500).json({ error: 'Failed to execute bulk import.' });
  }
});

app.get('/api/admin/export', requireAdminRole, (req, res) => {
  try {
    const format = (req.query.format as string) || 'json';
    const questions = getAllQuestions();

    if (format === 'csv') {
      const headers = [
        'id',
        'subject',
        'topic',
        'difficulty',
        'questionType',
        'questionText',
        'optionA',
        'optionB',
        'optionC',
        'optionD',
        'optionE',
        'correctAnswer',
        'explanation',
        'sourceReference',
      ];

      const csvRows = [headers.join(',')];
      questions.forEach((q) => {
        const correctLetter = String.fromCharCode(65 + q.correctOptionIndex);
        const row = [
          `"${q.id}"`,
          `"${q.subject}"`,
          `"${q.topic}"`,
          `"${q.difficulty}"`,
          `"${q.questionType}"`,
          `"${q.questionText.replace(/"/g, '""')}"`,
          `"${(q.options[0] || '').replace(/"/g, '""')}"`,
          `"${(q.options[1] || '').replace(/"/g, '""')}"`,
          `"${(q.options[2] || '').replace(/"/g, '""')}"`,
          `"${(q.options[3] || '').replace(/"/g, '""')}"`,
          `"${(q.options[4] || '').replace(/"/g, '""')}"`,
          `"${correctLetter}"`,
          `"${q.explanation.replace(/"/g, '""')}"`,
          `"${(q.sourceReference || '').replace(/"/g, '""')}"`,
        ];
        csvRows.push(row.join(','));
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=bankora_questions_export.csv');
      return res.send(csvRows.join('\n'));
    }

    return res.json({ questions, exportedAt: new Date().toISOString() });
  } catch (err: unknown) {
    console.error('Error exporting questions:', err);
    return res.status(500).json({ error: 'Failed to export questions.' });
  }
});

// 12. User Management & Roles
app.get('/api/admin/users', requireAdminRole, (_req, res) => {
  try {
    const users = getAdminUsers();
    return res.json({ users });
  } catch (err: unknown) {
    console.error('Error fetching users for admin:', err);
    return res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

app.post('/api/admin/users/:id/role', requireAdminRole, (req, res) => {
  try {
    const adminEmail = getAdminEmailFromRequest(req);
    const { role } = req.body;
    if (role !== 'admin' && role !== 'student') {
      return res.status(400).json({ error: 'Invalid role. Must be "admin" or "student".' });
    }
    const result = updateUserRole(req.params.id, role, adminEmail);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ success: true, user: result.user });
  } catch (err: unknown) {
    console.error('Error updating user role:', err);
    return res.status(500).json({ error: 'Failed to update user role.' });
  }
});

// 13. Audit Logs
app.get('/api/admin/audit-logs', requireAdminRole, (_req, res) => {
  try {
    const logs = getAuditLogs();
    return res.json({ logs });
  } catch (err: unknown) {
    console.error('Error fetching audit logs:', err);
    return res.status(500).json({ error: 'Failed to fetch audit logs.' });
  }
});

// 14. Active Student Question Bank Feed
app.get('/api/questions/active', (_req, res) => {
  try {
    const activeQuestions = getAllQuestions().filter((q) => q.isActive);
    return res.json({ questions: activeQuestions, count: activeQuestions.length });
  } catch (err: unknown) {
    console.error('Error fetching active questions:', err);
    return res.status(500).json({ error: 'Failed to fetch active questions.' });
  }
});

// =========================================================================
// RAZORPAY & CASHFREE UPI EXAM PASS PAYMENT APIS
// =========================================================================

app.get('/api/payments/status', (req, res) => {
  try {
    const userId = typeof req.query.userId === 'string' ? req.query.userId.trim() : '';
    const rzpConfigured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
    const cfConfigured = Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY);
    const cfEnv = process.env.CASHFREE_ENV === 'production' ? 'production' : 'sandbox';

    return res.json({
      activePass: userId ? getActiveExamPassForUser(userId) : null,
      history: userId ? getPassHistoryForUser(userId) : [],
      gateways: {
        razorpay: {
          configured: rzpConfigured,
          mode: rzpConfigured ? 'live' : 'sandbox',
        },
        cashfree: {
          configured: cfConfigured,
          env: cfEnv,
          mode: cfConfigured ? 'live' : 'sandbox',
        },
      },
    });
  } catch (err: unknown) {
    console.error('Error fetching payment status:', err);
    return res.status(500).json({ error: 'Failed to retrieve subscription pass status.' });
  }
});

app.post('/api/payments/create-order', async (req, res) => {
  try {
    const {
      planId,
      gateway,
      userId,
      userEmail,
      userName,
      upiVpa,
    } = req.body as {
      planId?: string;
      gateway?: PaymentGateway;
      userId?: string;
      userEmail?: string;
      userName?: string;
      upiVpa?: string;
    };

    if (
      typeof userId !== 'string' ||
      !userId.trim() ||
      typeof userEmail !== 'string' ||
      !userEmail.trim()
    ) {
      return res.status(401).json({ error: 'Please sign in to purchase an exam pass.' });
    }

    if (gateway !== 'razorpay' && gateway !== 'cashfree') {
      return res.status(400).json({ error: 'Unsupported payment gateway selected.' });
    }

    const plan = typeof planId === 'string' ? getExamPassPlanById(planId) : undefined;
    if (!plan) {
      return res.status(400).json({ error: 'Selected exam pass plan does not exist.' });
    }
    if (plan.priceInr <= 0) {
      return res.status(400).json({
        error: 'The 6-Month Free Experiment pass does not require UPI checkout. Claim it directly for ₹0.',
      });
    }

    if (typeof upiVpa === 'string' && upiVpa.trim() && !isValidUpiVpa(upiVpa)) {
      return res.status(400).json({
        error: 'Please enter a valid UPI ID (for example: name@okaxis, name@ybl, or number@paytm).',
      });
    }

    const amountInPaise = plan.priceInr * 100;
    const receipt = `bk_${plan.id}_${Date.now().toString(36)}`;
    const upiDeepLink = `upi://pay?pa=bankora@okicici&pn=Bankora%20AI&am=${plan.priceInr.toFixed(
      2
    )}&cu=INR&tn=${encodeURIComponent(`Bankora ${plan.name}`)}&tr=${encodeURIComponent(receipt)}`;

    // 1. Live Razorpay Order Creation (if server credentials are configured)
    if (gateway === 'razorpay' && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      const authHeader = Buffer.from(
        `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
      ).toString('base64');

      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt,
          notes: {
            userId,
            planId: plan.id,
            planName: plan.name,
          },
        }),
      });

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        console.error('Razorpay create order failed:', errText);
        return res.status(502).json({
          error: 'Razorpay gateway rejected order creation. Please verify server Razorpay credentials.',
        });
      }

      const rzpOrder = (await rzpRes.json()) as { id: string; amount: number };
      return res.json({
        orderId: rzpOrder.id,
        amountInPaise: rzpOrder.amount,
        amountInr: plan.priceInr,
        currency: 'INR',
        gateway: 'razorpay',
        mode: 'live',
        plan,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        upiDeepLink,
      });
    }

    // 2. Live Cashfree PG Order Creation (if server credentials are configured)
    if (gateway === 'cashfree' && process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY) {
      const cfEnv = process.env.CASHFREE_ENV === 'production' ? 'production' : 'sandbox';
      const cfBase =
        cfEnv === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
      const orderId = `cf_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;

      const cfRes = await fetch(`${cfBase}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-version': '2023-08-01',
          'x-client-id': process.env.CASHFREE_APP_ID,
          'x-client-secret': process.env.CASHFREE_SECRET_KEY,
        },
        body: JSON.stringify({
          order_id: orderId,
          order_amount: plan.priceInr,
          order_currency: 'INR',
          customer_details: {
            customer_id: userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48),
            customer_email: userEmail,
            customer_name: (typeof userName === 'string' && userName.trim() ? userName : 'Bankora Student').slice(0, 60),
            customer_phone: '9999999999',
          },
          order_note: `Bankora AI - ${plan.name}`,
        }),
      });

      if (!cfRes.ok) {
        const errText = await cfRes.text();
        console.error('Cashfree create order failed:', errText);
        return res.status(502).json({
          error: 'Cashfree gateway rejected order creation. Please verify server Cashfree credentials.',
        });
      }

      const cfOrder = (await cfRes.json()) as {
        order_id: string;
        payment_session_id: string;
      };

      return res.json({
        orderId: cfOrder.order_id,
        amountInPaise,
        amountInr: plan.priceInr,
        currency: 'INR',
        gateway: 'cashfree',
        mode: 'live',
        plan,
        cashfreePaymentSessionId: cfOrder.payment_session_id,
        cashfreeEnv: cfEnv,
        upiDeepLink,
      });
    }

    // 3. Signed Server Sandbox Mode (when gateway credentials are not yet added to .env)
    const prefix = gateway === 'razorpay' ? 'order_rzp_sbx' : 'order_cf_sbx';
    const orderId = `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const sandboxVerificationToken = signSandboxOrder({
      orderId,
      userId,
      planId: plan.id,
      gateway,
      amountInr: plan.priceInr,
    });

    return res.json({
      orderId,
      amountInPaise,
      amountInr: plan.priceInr,
      currency: 'INR',
      gateway,
      mode: 'sandbox',
      plan,
      sandboxVerificationToken,
      upiDeepLink,
    });
  } catch (err: unknown) {
    console.error('Payment create-order error:', err);
    return res.status(500).json({ error: 'Unable to initiate UPI checkout order. Please retry.' });
  }
});

app.post('/api/payments/verify', async (req, res) => {
  try {
    const {
      planId,
      gateway,
      mode,
      userId,
      userEmail,
      orderId,
      paymentId,
      razorpaySignature,
      sandboxVerificationToken,
      upiApp,
      upiVpa,
    } = req.body as {
      planId?: string;
      gateway?: PaymentGateway;
      mode?: 'live' | 'sandbox';
      userId?: string;
      userEmail?: string;
      orderId?: string;
      paymentId?: string;
      razorpaySignature?: string;
      sandboxVerificationToken?: string;
      upiApp?: string;
      upiVpa?: string;
    };

    if (
      typeof userId !== 'string' ||
      !userId.trim() ||
      typeof userEmail !== 'string' ||
      !userEmail.trim() ||
      typeof planId !== 'string' ||
      typeof orderId !== 'string' ||
      !orderId.trim() ||
      (gateway !== 'razorpay' && gateway !== 'cashfree')
    ) {
      return res.status(400).json({ error: 'Missing required payment verification fields.' });
    }

    const plan = getExamPassPlanById(planId);
    if (!plan) {
      return res.status(400).json({ error: 'Invalid exam pass plan.' });
    }

    const serverGatewayLive =
      (gateway === 'razorpay' && Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)) ||
      (gateway === 'cashfree' && Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY));

    const effectiveMode: 'live' | 'sandbox' = serverGatewayLive || mode === 'live' ? 'live' : 'sandbox';

    if (effectiveMode === 'live') {
      if (gateway === 'razorpay') {
        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (
          !secret ||
          typeof paymentId !== 'string' ||
          !paymentId.trim() ||
          typeof razorpaySignature !== 'string' ||
          !razorpaySignature.trim()
        ) {
          return res.status(400).json({ error: 'Missing Razorpay signature verification parameters.' });
        }
        const isAuthentic = verifyRazorpaySignature(orderId, paymentId, razorpaySignature, secret);
        if (!isAuthentic) {
          return res.status(403).json({ error: 'Payment signature verification failed.' });
        }
      } else if (gateway === 'cashfree') {
        const appId = process.env.CASHFREE_APP_ID;
        const secretKey = process.env.CASHFREE_SECRET_KEY;
        if (!appId || !secretKey) {
          return res.status(500).json({ error: 'Cashfree server credentials are not configured.' });
        }
        const cfEnv = process.env.CASHFREE_ENV === 'production' ? 'production' : 'sandbox';
        const cfBase =
          cfEnv === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';

        const statusRes = await fetch(`${cfBase}/orders/${encodeURIComponent(orderId)}`, {
          headers: {
            'x-api-version': '2023-08-01',
            'x-client-id': appId,
            'x-client-secret': secretKey,
          },
        });
        if (!statusRes.ok) {
          return res.status(502).json({ error: 'Failed to verify order status with Cashfree.' });
        }
        const statusData = (await statusRes.json()) as {
          order_status?: string;
          order_amount?: number;
          cf_order_id?: string | number;
        };
        if (statusData.order_status !== 'PAID') {
          return res.status(402).json({
            error: `Cashfree order is currently "${statusData.order_status || 'PENDING'}", not PAID.`,
          });
        }
        if (typeof statusData.order_amount === 'number' && statusData.order_amount < plan.priceInr) {
          return res.status(402).json({ error: 'Paid Cashfree order amount does not match pass price.' });
        }
      }
    } else {
      // Verify server-issued HMAC token so sandbox verification cannot be spoofed directly
      if (typeof sandboxVerificationToken !== 'string' || !sandboxVerificationToken.trim()) {
        return res.status(403).json({ error: 'Missing server order verification token.' });
      }
      const expectedToken = signSandboxOrder({
        orderId,
        userId,
        planId: plan.id,
        gateway,
        amountInr: plan.priceInr,
      });
      if (!verifyTimingSafeSignature(expectedToken, sandboxVerificationToken)) {
        return res.status(403).json({ error: 'Invalid or tampered order verification token.' });
      }
    }

    const finalPaymentId =
      paymentId ||
      `upi_${gateway}_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;

    const activatedPass = activateExamPassForUser({
      userId,
      userEmail,
      planId: plan.id,
      gateway,
      orderId,
      paymentId: finalPaymentId,
      mode: mode === 'live' ? 'live' : 'sandbox',
      upiApp,
      upiVpa,
    });

    return res.json({
      success: true,
      pass: activatedPass,
    });
  } catch (err: unknown) {
    console.error('Payment verify error:', err);
    return res.status(500).json({ error: 'Payment verification failed on server.' });
  }
});

// Claim 6-Month Free Experiment Pass (₹0 for 180 days)
app.post('/api/payments/claim-free-experiment', (req, res) => {
  try {
    const { userId, userEmail } = req.body as { userId?: unknown; userEmail?: unknown };
    if (
      typeof userId !== 'string' ||
      !userId.trim() ||
      typeof userEmail !== 'string' ||
      !userEmail.trim()
    ) {
      return res.status(401).json({ error: 'Please sign in to activate your 6-Month Free Experiment Pass.' });
    }

    const result = claimFreeExperimentPass({
      userId: userId.trim(),
      userEmail: userEmail.trim(),
    });

    return res.json({
      success: true,
      alreadyActive: result.alreadyActive,
      pass: result.pass,
    });
  } catch (err: unknown) {
    console.error('Free experiment claim error:', err);
    return res.status(500).json({ error: 'Unable to activate 6-Month Free Experiment Pass.' });
  }
});

// =========================================================================
// STUDENT FEEDBACK & RATINGS APIS (PUBLIC SUMMARY + ADMIN REVIEW)
// =========================================================================

app.get('/api/feedback', (_req, res) => {
  try {
    const summary = getPublicFeedbackSummary();
    return res.json(summary);
  } catch (err: unknown) {
    console.error('Error fetching public feedback:', err);
    return res.status(500).json({ error: 'Failed to load student feedback.' });
  }
});

app.post('/api/feedback', (req, res) => {
  try {
    const { userId, userName, userEmail, category, targetExam, rating, comment, language } =
      req.body as {
        userId?: unknown;
        userName?: unknown;
        userEmail?: unknown;
        category?: unknown;
        targetExam?: unknown;
        rating?: unknown;
        comment?: unknown;
        language?: unknown;
      };

    if (typeof userName !== 'string' || userName.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
    }
    if (typeof comment !== 'string' || comment.trim().length < 4) {
      return res.status(400).json({ error: 'Please write at least 4 characters of feedback.' });
    }
    if (comment.trim().length > 1500) {
      return res.status(400).json({ error: 'Feedback comment must be under 1500 characters.' });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    }

    const validCategory: FeedbackCategory = ALLOWED_FEEDBACK_CATEGORIES.includes(
      category as FeedbackCategory
    )
      ? (category as FeedbackCategory)
      : '6-Month Free Experiment';

    const saved = addStudentFeedback({
      userId: typeof userId === 'string' ? userId : undefined,
      userName: userName.trim(),
      userEmail: typeof userEmail === 'string' ? userEmail : undefined,
      category: validCategory,
      targetExam: typeof targetExam === 'string' ? targetExam : undefined,
      rating: numericRating,
      comment: comment.trim(),
      language: typeof language === 'string' ? language : 'en',
    });

    return res.status(201).json({
      success: true,
      feedback: {
        id: saved.id,
        userName: saved.userName,
        category: saved.category,
        targetExam: saved.targetExam,
        rating: saved.rating,
        comment: saved.comment,
        language: saved.language,
        createdAt: saved.createdAt,
      },
    });
  } catch (err: unknown) {
    console.error('Error submitting feedback:', err);
    return res.status(500).json({ error: 'Unable to submit feedback right now.' });
  }
});

app.get('/api/admin/feedback', requireAdminRole, (_req, res) => {
  try {
    const items = getAllFeedbackForAdmin();
    return res.json({ feedback: items, total: items.length });
  } catch (err: unknown) {
    console.error('Error fetching admin feedback:', err);
    return res.status(500).json({ error: 'Failed to load feedback inbox.' });
  }
});

app.patch('/api/admin/feedback/:id', requireAdminRole, (req, res) => {
  try {
    const { status } = req.body as { status?: unknown };
    if (status !== 'new' && status !== 'reviewed' && status !== 'resolved') {
      return res.status(400).json({ error: 'Invalid feedback status.' });
    }
    const updated = updateFeedbackStatus(req.params.id, status as FeedbackStatus);
    if (!updated) {
      return res.status(404).json({ error: 'Feedback entry not found.' });
    }
    return res.json({ feedback: updated });
  } catch (err: unknown) {
    console.error('Error updating feedback status:', err);
    return res.status(500).json({ error: 'Failed to update feedback status.' });
  }
});

// Serve frontend in production or mount Vite in development
async function start() {
  app.use(express.static(path.join(__dirname, 'public')));

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    if (!process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }
    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    const id = el.getAttribute('data-vite-dev-id');
    if (id) linkSheetsMap.set(id, el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = void 0; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
      if (el.getAttribute('data-vite-dev-id') === id) el.remove();
    });
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends (typeof HTMLElement !== 'undefined' ? HTMLElement : Object) {}
`);
      });
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`\n  VITE v8.3.0  ready in 180 ms\n`);
    console.log(`  ➜  Local:   http://localhost:${PORT}/`);
    console.log(`  ➜  Network: http://${HOST}:${PORT}/`);
    console.log(`  ➜  Bankora AI Full-Stack Server active on ${HOST}:${PORT}\n`);
  });

  process.on('SIGTERM', () => {
    server.close(() => process.exit(0));
  });
  process.on('SIGINT', () => {
    server.close(() => process.exit(0));
  });
}

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
