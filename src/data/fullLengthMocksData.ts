/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExamStage, PracticeDifficulty, PracticeQuestion } from '../types/practice.ts';
import { QUANT_QUESTIONS_POOL } from './quantQuestions.ts';
import { REASONING_QUESTIONS_POOL } from './reasoningQuestions.ts';
import { ENGLISH_QUESTIONS_POOL } from './englishQuestions.ts';
import {
  EXTRA_PROGRESSIVE_ENGLISH_QUESTIONS,
  EXTRA_PROGRESSIVE_QUANT_QUESTIONS,
  EXTRA_PROGRESSIVE_REASONING_QUESTIONS,
} from './memoryBasedMockBank.ts';
import { VERIFIED_CA_QUIZZES } from './currentAffairsQuizzes.ts';

export type FullMockCategory = 'PSB' | 'RRB' | 'Regulatory' | 'Insurance' | 'Mains';
export type MockSectionKind = 'english' | 'quant' | 'reasoning' | 'ga';

export interface FullLengthMockSectionBlueprint {
  name: string;
  kind: MockSectionKind;
  questionCount: number;
  durationMinutes?: number;
}

export interface FullLengthMockBlueprint {
  id: string;
  examName: string;
  examCode: string;
  category: FullMockCategory;
  stage: ExamStage;
  title: string;
  subtitle: string;
  totalQuestions: number;
  durationMinutes: number;
  totalMarks: number;
  negativeMarking: number;
  difficultyProfile: string;
  cutoffHint: string;
  sections: FullLengthMockSectionBlueprint[];
}

export const FULL_LENGTH_MOCK_BLUEPRINTS: FullLengthMockBlueprint[] = [
  {
    id: 'sbi-po-prelims-fl1',
    examName: 'SBI PO',
    examCode: 'sbi-po',
    category: 'PSB',
    stage: 'prelims',
    title: 'SBI PO Prelims — Full-Length Mock Test 1',
    subtitle: 'Official 100-question pattern across English, Quant & Reasoning with progressive scaling.',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Moderate → Difficult',
    cutoffHint: 'All-India UR benchmark ~59–62 / 100',
    sections: [
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
      { name: 'Quantitative Aptitude', kind: 'quant', questionCount: 35, durationMinutes: 20 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
    ],
  },
  {
    id: 'ibps-po-prelims-fl1',
    examName: 'IBPS PO',
    examCode: 'ibps-po',
    category: 'PSB',
    stage: 'prelims',
    title: 'IBPS PO Prelims — Full-Length Mock Test 1',
    subtitle: 'Complete 100-question PO Prelims mock mirroring TCS iON section layout and negative marking.',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Easy/Mod → Difficult',
    cutoffHint: 'All-India UR benchmark ~52–56 / 100',
    sections: [
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
      { name: 'Quantitative Aptitude', kind: 'quant', questionCount: 35, durationMinutes: 20 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
    ],
  },
  {
    id: 'sbi-clerk-prelims-fl1',
    examName: 'SBI Clerk',
    examCode: 'sbi-clerk',
    category: 'PSB',
    stage: 'prelims',
    title: 'SBI Clerk (JA) Prelims — Full-Length Mock Test 1',
    subtitle: 'High-speed 100-question Junior Associate simulation calibrated to state-wise cutoffs.',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Easy → Moderate',
    cutoffHint: 'State-wise UR benchmark ~65–82 / 100',
    sections: [
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
      { name: 'Numerical Ability', kind: 'quant', questionCount: 35, durationMinutes: 20 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
    ],
  },
  {
    id: 'ibps-clerk-prelims-fl1',
    examName: 'IBPS Clerk',
    examCode: 'ibps-clerk',
    category: 'PSB',
    stage: 'prelims',
    title: 'IBPS Clerk (CSA) Prelims — Full-Length Mock Test 1',
    subtitle: 'Accuracy-focused 100-question mock testing simplification, reasoning speed & grammar.',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Easy → Moderate',
    cutoffHint: 'State-wise UR benchmark ~68–84 / 100',
    sections: [
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
      { name: 'Numerical Ability', kind: 'quant', questionCount: 35, durationMinutes: 20 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
    ],
  },
  {
    id: 'ibps-rrb-po-prelims-fl1',
    examName: 'IBPS RRB PO',
    examCode: 'ibps-rrb-po',
    category: 'RRB',
    stage: 'prelims',
    title: 'IBPS RRB PO (Scale-I) Prelims — Full-Length Mock 1',
    subtitle: 'Official 80-question composite 45-minute Officer Scale-I mock (no English section).',
    totalQuestions: 80,
    durationMinutes: 45,
    totalMarks: 80,
    negativeMarking: 0.25,
    difficultyProfile: 'Easy/Mod → Difficult',
    cutoffHint: 'State-wise UR benchmark ~48–59 / 80',
    sections: [
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 40 },
      { name: 'Quantitative Aptitude', kind: 'quant', questionCount: 40 },
    ],
  },
  {
    id: 'ibps-rrb-clerk-prelims-fl1',
    examName: 'IBPS RRB Clerk',
    examCode: 'ibps-rrb-clerk',
    category: 'RRB',
    stage: 'prelims',
    title: 'IBPS RRB Clerk (Office Assistant) — Full-Length Mock 1',
    subtitle: 'High-accuracy 80-question / 45-minute speed sprint matching real RRB Office Assistant.',
    totalQuestions: 80,
    durationMinutes: 45,
    totalMarks: 80,
    negativeMarking: 0.25,
    difficultyProfile: 'Easy → Moderate',
    cutoffHint: 'State-wise UR benchmark ~66–76 / 80',
    sections: [
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 40 },
      { name: 'Numerical Ability', kind: 'quant', questionCount: 40 },
    ],
  },
  {
    id: 'rbi-assistant-prelims-fl1',
    examName: 'RBI Assistant',
    examCode: 'rbi-assistant',
    category: 'Regulatory',
    stage: 'prelims',
    title: 'RBI Assistant Prelims — Full-Length Mock Test 1',
    subtitle: 'Fast-paced 100-question simulation built for 88–94+ office-wise cutoff precision.',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Easy → Moderate',
    cutoffHint: 'Office-wise UR benchmark ~85–94 / 100',
    sections: [
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
      { name: 'Numerical Ability', kind: 'quant', questionCount: 35, durationMinutes: 20 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
    ],
  },
  {
    id: 'lic-aao-prelims-fl1',
    examName: 'LIC AAO',
    examCode: 'lic-aao',
    category: 'Insurance',
    stage: 'prelims',
    title: 'LIC AAO Prelims — Full-Length Mock Test 1',
    subtitle: 'Full 100-question Assistant Administrative Officer paper (Reasoning, Quant & English).',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Moderate → Difficult',
    cutoffHint: 'All-India UR merit ~55–58 / 70 (Eng qual.)',
    sections: [
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
      { name: 'Quantitative Aptitude', kind: 'quant', questionCount: 35, durationMinutes: 20 },
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
    ],
  },
  {
    id: 'nicl-ao-prelims-fl1',
    examName: 'NICL AO',
    examCode: 'nicl-ao',
    category: 'Insurance',
    stage: 'prelims',
    title: 'NICL AO Prelims — Full-Length Mock Test 1',
    subtitle: 'Full 100-question Administrative Officer Generalist insurance simulation.',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: 0.25,
    difficultyProfile: 'Moderate → Difficult',
    cutoffHint: 'All-India UR benchmark ~72–76 / 100',
    sections: [
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 20 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 35, durationMinutes: 20 },
      { name: 'Quantitative Aptitude', kind: 'quant', questionCount: 35, durationMinutes: 20 },
    ],
  },
  {
    id: 'rbi-grade-b-phase1-fl1',
    examName: 'RBI Grade B',
    examCode: 'rbi-grade-b',
    category: 'Regulatory',
    stage: 'prelims',
    title: 'RBI Grade B Phase-I — Full-Length 200Q Mock Test 1',
    subtitle: 'Full regulatory officer blueprint: GA (80), Reasoning (60), English (30) & Quant (30).',
    totalQuestions: 200,
    durationMinutes: 120,
    totalMarks: 200,
    negativeMarking: 0.25,
    difficultyProfile: 'Moderate → Very Difficult',
    cutoffHint: 'All-India UR benchmark ~66–72 / 200',
    sections: [
      { name: 'General & Banking Awareness', kind: 'ga', questionCount: 80, durationMinutes: 25 },
      { name: 'English Language', kind: 'english', questionCount: 30, durationMinutes: 25 },
      { name: 'Quantitative Aptitude', kind: 'quant', questionCount: 30, durationMinutes: 25 },
      { name: 'Reasoning Ability', kind: 'reasoning', questionCount: 60, durationMinutes: 45 },
    ],
  },
  {
    id: 'sbi-po-mains-fl1',
    examName: 'SBI PO',
    examCode: 'sbi-po',
    category: 'Mains',
    stage: 'mains',
    title: 'SBI PO Mains (Objective) — Full-Length 155Q Mock 1',
    subtitle: 'Complete Mains objective paper: Reasoning & Computer, DI & Analysis, Banking GA & English.',
    totalQuestions: 155,
    durationMinutes: 180,
    totalMarks: 155,
    negativeMarking: 0.25,
    difficultyProfile: 'Moderate → Difficult',
    cutoffHint: 'Scaled benchmark vs Mains objective cutoff',
    sections: [
      { name: 'Reasoning & Computer Aptitude', kind: 'reasoning', questionCount: 45, durationMinutes: 50 },
      { name: 'Data Analysis & Interpretation', kind: 'quant', questionCount: 35, durationMinutes: 45 },
      { name: 'General / Economy / Banking Awareness', kind: 'ga', questionCount: 40, durationMinutes: 45 },
      { name: 'English Language', kind: 'english', questionCount: 35, durationMinutes: 40 },
    ],
  },
  {
    id: 'ibps-po-mains-fl1',
    examName: 'IBPS PO',
    examCode: 'ibps-po',
    category: 'Mains',
    stage: 'mains',
    title: 'IBPS PO Mains (Objective) — Full-Length 155Q Mock 1',
    subtitle: 'Full 155-question Mains CBT test covering Reasoning, Banking GA, English & Quantitative DI.',
    totalQuestions: 155,
    durationMinutes: 180,
    totalMarks: 155,
    negativeMarking: 0.25,
    difficultyProfile: 'Moderate → Difficult',
    cutoffHint: 'Scaled benchmark vs All-India Mains cutoff',
    sections: [
      { name: 'Reasoning & Computer Aptitude', kind: 'reasoning', questionCount: 45, durationMinutes: 60 },
      { name: 'General / Economy / Banking Awareness', kind: 'ga', questionCount: 40, durationMinutes: 35 },
      { name: 'English Language', kind: 'english', questionCount: 35, durationMinutes: 40 },
      { name: 'Data Analysis & Interpretation', kind: 'quant', questionCount: 35, durationMinutes: 45 },
    ],
  },
];

// ============================================================
// Seeded PRNG (deterministic per mock blueprint ID)
// ============================================================
function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeNumericOptions(
  correct: number,
  rng: () => number,
  format: (n: number) => string = (n) => `${n}`,
  deltas: number[] = [2, 4, 6, 8, 10, 12, 15, 5, 3, 7]
): { options: string[]; correctOptionIndex: number } {
  const vals = new Set<number>([correct]);
  const shuffledDeltas = shuffleWithRng(deltas, rng);
  let cursor = 0;
  while (vals.size < 4 && cursor < shuffledDeltas.length) {
    const d = shuffledDeltas[cursor++];
    const sign = rng() > 0.45 ? 1 : -1;
    const candidate = correct + sign * d;
    if (candidate >= 0 && !vals.has(candidate)) {
      vals.add(candidate);
    }
  }
  let fallback = 1;
  while (vals.size < 4) {
    vals.add(correct + fallback++);
  }
  const ordered = shuffleWithRng(Array.from(vals), rng);
  return {
    options: ordered.map(format),
    correctOptionIndex: ordered.indexOf(correct),
  };
}

// ============================================================
// Curated General, Banking, Regulatory, Insurance & Computer Awareness Bank
// ============================================================
interface RawMcq {
  topicName: string;
  difficulty: PracticeDifficulty;
  questionText: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
}

const STATIC_BANKING_GA_BANK: RawMcq[] = [
  {
    topicName: 'Banking Awareness',
    difficulty: 'Easy',
    questionText: 'What is the full form of NEFT in the Indian banking payment system?',
    options: [
      'National Electronic Funds Transfer',
      'National Exchange Financial Transfer',
      'New Electronic Finance Transaction',
      'National Electronic Fund Transmission',
    ],
    correctOptionIndex: 0,
    explanation: 'NEFT stands for National Electronic Funds Transfer, operated by RBI 24x7 in half-hourly settlement batches.',
  },
  {
    topicName: 'Banking Awareness',
    difficulty: 'Easy',
    questionText: 'Which institution acts as the banker to the Government of India and regulates scheduled commercial banks?',
    options: ['SBI', 'SEBI', 'RBI', 'NABARD'],
    correctOptionIndex: 2,
    explanation: 'The Reserve Bank of India (RBI) acts as the central bank, monetary authority, and banker to the Central & State Governments.',
  },
  {
    topicName: 'Banking Awareness',
    difficulty: 'Easy',
    questionText: 'How many digits are present in an Indian Financial System Code (IFSC)?',
    options: ['9 digits', '10 characters', '11 characters', '12 digits'],
    correctOptionIndex: 2,
    explanation: 'An IFSC code is an 11-character alphanumeric code: first 4 represent the bank, 5th is always 0, and last 6 identify the branch.',
  },
  {
    topicName: 'Banking Awareness',
    difficulty: 'Easy',
    questionText: 'MICR codes printed on the bottom of Indian bank cheques consist of how many digits?',
    options: ['6 digits', '9 digits', '11 digits', '12 digits'],
    correctOptionIndex: 1,
    explanation: 'MICR (Magnetic Ink Character Recognition) is a 9-digit code: 3 digits for city, 3 for bank, and 3 for branch.',
  },
  {
    topicName: 'Regulatory Bodies',
    difficulty: 'Easy',
    questionText: 'Where are the headquarters of the Securities and Exchange Board of India (SEBI) located?',
    options: ['New Delhi', 'Mumbai', 'Hyderabad', 'Kolkata'],
    correctOptionIndex: 1,
    explanation: 'SEBI is headquartered in Bandra Kurla Complex (BKC), Mumbai.',
  },
  {
    topicName: 'Regulatory Bodies',
    difficulty: 'Easy',
    questionText: 'Where is the headquarters of the Insurance Regulatory and Development Authority of India (IRDAI)?',
    options: ['Mumbai', 'Pune', 'Hyderabad', 'Bengaluru'],
    correctOptionIndex: 2,
    explanation: 'IRDAI is headquartered in Hyderabad, Telangana (shifted from New Delhi in 2001).',
  },
  {
    topicName: 'Regulatory Bodies',
    difficulty: 'Easy',
    questionText: 'In which year was the Reserve Bank of India (RBI) nationalized?',
    options: ['1935', '1947', '1949', '1955'],
    correctOptionIndex: 2,
    explanation: 'RBI began operations on 1 April 1935 and was nationalized on 1 January 1949.',
  },
  {
    topicName: 'Development Finance',
    difficulty: 'Easy',
    questionText: 'NABARD was established in 1982 on the recommendation of which committee?',
    options: ['Narasimham Committee', 'B. Sivaraman Committee', 'Urjit Patel Committee', 'Rangarajan Committee'],
    correctOptionIndex: 1,
    explanation: 'NABARD (12 July 1982) was established following the B. Sivaraman Committee (CRAFICARD) report.',
  },
  {
    topicName: 'Monetary Policy',
    difficulty: 'Moderate',
    questionText: 'The interest rate at which RBI lends short-term funds to commercial banks against eligible government securities is called:',
    options: ['Reverse Repo Rate', 'Repo Rate', 'Bank Rate', 'Call Money Rate'],
    correctOptionIndex: 1,
    explanation: 'Repo (Repurchase Option) Rate is RBI’s primary policy rate for overnight/short-term liquidity injection against collateral.',
  },
  {
    topicName: 'Monetary Policy',
    difficulty: 'Moderate',
    questionText: 'How many members constitute the Monetary Policy Committee (MPC) of India?',
    options: ['4 members', '5 members', '6 members', '8 members'],
    correctOptionIndex: 2,
    explanation: 'MPC has 6 members: 3 from RBI (Governor as ex-officio Chairperson, DG in charge of monetary policy, 1 RBI officer) and 3 external members appointed by Government.',
  },
  {
    topicName: 'Monetary Policy',
    difficulty: 'Moderate',
    questionText: 'Cash Reserve Ratio (CRR) must be maintained by Scheduled Commercial Banks with the RBI in the form of:',
    options: ['Gold reserves only', 'Government Treasury Bills', 'Cash balances with RBI', 'Foreign currency deposits'],
    correctOptionIndex: 2,
    explanation: 'CRR is the mandatory percentage of NDTL held as liquid cash balance with RBI, earning no interest.',
  },
  {
    topicName: 'Monetary Policy',
    difficulty: 'Moderate',
    questionText: 'Under Section 24 of the Banking Regulation Act 1949, banks maintain Statutory Liquidity Ratio (SLR) in:',
    options: [
      'Unencumbered approved securities, gold, or cash',
      'Equity shares of PSUs',
      'Real estate holdings',
      'Foreign corporate bonds',
    ],
    correctOptionIndex: 0,
    explanation: 'SLR is maintained by banks themselves as cash, gold, or RBI-approved unencumbered government securities.',
  },
  {
    topicName: 'Banking Acts',
    difficulty: 'Moderate',
    questionText: 'Regional Rural Banks (RRBs) have equity shareholding shared among Central Government, Sponsor Bank, and State Government in the ratio:',
    options: ['50 : 35 : 15', '51 : 29 : 20', '40 : 40 : 20', '60 : 25 : 15'],
    correctOptionIndex: 0,
    explanation: 'Under the RRB Act, 1976: Central Govt holds 50%, Sponsor Bank holds 35%, and State Govt holds 15%.',
  },
  {
    topicName: 'Banking Operations',
    difficulty: 'Moderate',
    questionText: 'A bank asset becomes a Non-Performing Asset (NPA) when interest or principal remains overdue for more than:',
    options: ['30 days', '60 days', '90 days', '180 days'],
    correctOptionIndex: 2,
    explanation: 'Per RBI norms, a standard term loan becomes NPA when overdue for more than 90 days (agricultural loans follow crop-season rules).',
  },
  {
    topicName: 'Banking Operations',
    difficulty: 'Moderate',
    questionText: 'What is the minimum maturity period of a Certificate of Deposit (CD) issued by a Scheduled Commercial Bank?',
    options: ['7 days', '14 days', '30 days', '91 days'],
    correctOptionIndex: 0,
    explanation: 'Scheduled commercial banks issue CDs for maturities ranging from 7 days up to 1 year (All-India Financial Institutions: 1–3 years).',
  },
  {
    topicName: 'Banking Operations',
    difficulty: 'Moderate',
    questionText: 'What is the validity period of a bank cheque or demand draft in India from its date of issue?',
    options: ['1 month', '3 months', '6 months', '12 months'],
    correctOptionIndex: 1,
    explanation: 'Effective 1 April 2012, RBI reduced the validity of cheques, drafts, and pay orders from 6 months to 3 months.',
  },
  {
    topicName: 'Insurance Awareness',
    difficulty: 'Moderate',
    questionText: 'What is the statutory Foreign Direct Investment (FDI) ceiling in Indian insurance companies (automatic route)?',
    options: ['49%', '51%', '74%', '100%'],
    correctOptionIndex: 2,
    explanation: 'Through the Insurance (Amendment) Act, 2021, the FDI limit in Indian insurance companies was raised from 49% to 74%.',
  },
  {
    topicName: 'Insurance Awareness',
    difficulty: 'Moderate',
    questionText: 'Which public sector entity acts as the sole domestic reinsurer originally designated under the Insurance Act?',
    options: ['NICL', 'NIACL', 'GIC Re', 'UIIC'],
    correctOptionIndex: 2,
    explanation: 'General Insurance Corporation of India (GIC Re), headquartered in Mumbai, is India’s national reinsurer.',
  },
  {
    topicName: 'Digital Payments',
    difficulty: 'Easy',
    questionText: 'Which organization owns and operates the Unified Payments Interface (UPI), RuPay, and IMPS?',
    options: ['RBI', 'NPCI', 'IBA', 'UIDAI'],
    correctOptionIndex: 1,
    explanation: 'National Payments Corporation of India (NPCI) operates retail payment systems including UPI, IMPS, RuPay, FASTag, and AePS.',
  },
  {
    topicName: 'Financial Literacy',
    difficulty: 'Moderate',
    questionText: 'Under Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY), what is the life insurance cover provided?',
    options: ['₹1 Lakh', '₹2 Lakh', '₹5 Lakh', '₹10 Lakh'],
    correctOptionIndex: 1,
    explanation: 'PMJJBY offers ₹2 Lakh renewable 1-year term life cover for individuals aged 18–50 years at an annual premium of ₹436.',
  },
  {
    topicName: 'Financial Literacy',
    difficulty: 'Moderate',
    questionText: 'Under Pradhan Mantri Suraksha Bima Yojana (PMSBY), what is the annual premium for ₹2 Lakh accidental death/disability cover?',
    options: ['₹12', '₹20', '₹100', '₹436'],
    correctOptionIndex: 1,
    explanation: 'PMSBY provides ₹2 Lakh cover (₹1 Lakh for partial disability) at an annual premium of ₹20 (revised from ₹12 in 2022).',
  },
  {
    topicName: 'Basel Norms',
    difficulty: 'Difficult',
    questionText: 'Under Basel III, what is the Capital Conservation Buffer (CCB) requirement over and above the minimum 9% CRAR in India?',
    options: ['1.0%', '1.5%', '2.5%', '3.5%'],
    correctOptionIndex: 2,
    explanation: 'Indian banks hold 2.5% CCB in CET1 capital on top of the 9% minimum CRAR, bringing total requirement to 11.5%.',
  },
  {
    topicName: 'Priority Sector Lending',
    difficulty: 'Difficult',
    questionText: 'What is the sub-target for lending to Small and Marginal Farmers (SMFs) under Priority Sector Lending for domestic commercial banks?',
    options: ['5% of ANBC', '7.5% of ANBC', '10% of ANBC', '18% of ANBC'],
    correctOptionIndex: 2,
    explanation: 'Within the 18% Agriculture PSL target, 10% of ANBC (or CEOBE) is earmarked for Small and Marginal Farmers (phased target achieved FY24).',
  },
  {
    topicName: 'Priority Sector Lending',
    difficulty: 'Difficult',
    questionText: 'What is the minimum PSL target for Weaker Sections for Regional Rural Banks (RRBs)?',
    options: ['10% of ANBC', '12% of ANBC', '15% of ANBC', '18% of ANBC'],
    correctOptionIndex: 2,
    explanation: 'RRBs must allocate 15% of ANBC (or CEOBE) to Weaker Sections within their overall 75% Priority Sector Lending obligation.',
  },
  {
    topicName: 'Capital Markets',
    difficulty: 'Moderate',
    questionText: 'What is the maximum maturity period of a Treasury Bill (T-Bill) issued by the Government of India?',
    options: ['91 days', '182 days', '364 days', '730 days'],
    correctOptionIndex: 2,
    explanation: 'GoI issues T-Bills in three tenors: 91 days, 182 days, and 364 days. Zero-coupon short-term money market instruments.',
  },
  {
    topicName: 'Capital Markets',
    difficulty: 'Difficult',
    questionText: 'Commercial Paper (CP) can be issued in multiples of ₹5 Lakh for a maturity ranging between:',
    options: ['7 days and 1 year', '15 days and 1 year', '91 days and 3 years', '1 day and 90 days'],
    correctOptionIndex: 0,
    explanation: 'Commercial Paper (CP) is an unsecured money market promissory note issued for maturities from 7 days up to 1 year.',
  },
  {
    topicName: 'Banking Committees',
    difficulty: 'Difficult',
    questionText: 'Which committee recommended the creation of Payments Banks and Small Finance Banks to expand financial inclusion?',
    options: ['Nachiket Mor Committee', 'P.J. Nayak Committee', 'Bimal Jalan Committee', 'Damodaran Committee'],
    correctOptionIndex: 0,
    explanation: 'The Nachiket Mor Committee (2013) proposed differentiated banking licenses including Payments Banks and SFBs.',
  },
  {
    topicName: 'International Finance',
    difficulty: 'Moderate',
    questionText: 'Special Drawing Rights (SDR), often called "paper gold", is an international reserve asset created by:',
    options: ['World Bank', 'IMF', 'WTO', 'BIS'],
    correctOptionIndex: 1,
    explanation: 'The International Monetary Fund (IMF) created SDR in 1969 based on a basket of USD, EUR, CNY, JPY, and GBP.',
  },
  {
    topicName: 'International Finance',
    difficulty: 'Moderate',
    questionText: 'Where is the headquarters of the New Development Bank (NDB), established by the BRICS nations?',
    options: ['Beijing', 'Shanghai', 'Moscow', 'New Delhi'],
    correctOptionIndex: 1,
    explanation: 'The New Development Bank (BRICS Bank) is headquartered in Shanghai, China.',
  },
  {
    topicName: 'RBI Ombudsman',
    difficulty: 'Difficult',
    questionText: 'Under the Reserve Bank Integrated Ombudsman Scheme (RB-IOS), what is the maximum compensation for mental agony/harassment awarded to a complainant?',
    options: ['₹50,000', '₹1 Lakh', '₹5 Lakh', '₹20 Lakh'],
    correctOptionIndex: 1,
    explanation: 'While consequential loss compensation is capped at ₹20 Lakh, additional award for harassment/mental agony/loss of time is capped at ₹1 Lakh.',
  },
  {
    topicName: 'Banking Terminology',
    difficulty: 'Moderate',
    questionText: 'What does "PCA" stand for in RBI’s supervisory framework for financially weak commercial banks?',
    options: [
      'Prudential Capital Assessment',
      'Prompt Corrective Action',
      'Primary Credit Allocation',
      'Public Compliance Audit',
    ],
    correctOptionIndex: 1,
    explanation: 'Prompt Corrective Action (PCA) tracks CRAR, Net NPA, and Leverage Ratio to intervene early in distressed banks.',
  },
  {
    topicName: 'Money Market',
    difficulty: 'Difficult',
    questionText: 'What is the maximum tenor of overnight "Call Money" transactions in India’s inter-bank money market?',
    options: ['1 day', '2–14 days', '15–90 days', '182 days'],
    correctOptionIndex: 0,
    explanation: 'Call Money is 1-day (overnight) borrowing; Notice Money is 2–14 days; Term Money is 15 days up to 1 year.',
  },
  {
    topicName: 'Banking Operations',
    difficulty: 'Moderate',
    questionText: 'When a bank lends exclusively at its own risk under a "Consortium Lending" arrangement, which bank coordinates documentation?',
    options: ['Apex Bank', 'Lead Bank', 'Clearing Bank', 'Custodian Bank'],
    correctOptionIndex: 1,
    explanation: 'In consortium lending, the bank with the largest exposure usually acts as the Lead Bank coordinating appraisal and monitoring.',
  },
  {
    topicName: 'Currency Management',
    difficulty: 'Easy',
    questionText: 'Which system is currently used by the Reserve Bank of India for issuing currency notes in India?',
    options: ['Proportional Reserve System', 'Minimum Reserve System', 'Gold Standard System', 'Fixed Fiduciary System'],
    correctOptionIndex: 1,
    explanation: 'Since 1956, RBI follows the Minimum Reserve System (₹200 crore reserve: minimum ₹115 crore in gold + ₹85 crore in forex).',
  },
  {
    topicName: 'Insurance Principles',
    difficulty: 'Difficult',
    questionText: 'Which insurance principle prevents a policyholder from making a profit out of a loss in general insurance contracts?',
    options: ['Principle of Indemnity', 'Principle of Subrogation', 'Principle of Contribution', 'Principle of Proximate Cause'],
    correctOptionIndex: 0,
    explanation: 'Indemnity restores the insured to the same financial position as before the loss — applicable to fire, marine, and motor (not life) insurance.',
  },
  {
    topicName: 'Banking Products',
    difficulty: 'Easy',
    questionText: 'In CASA ratio, which two account types are measured relative to total bank deposits?',
    options: [
      'Current Account & Savings Account',
      'Capital Account & Savings Account',
      'Credit Account & Special Account',
      'Cash Account & Recurring Account',
    ],
    correctOptionIndex: 0,
    explanation: 'CASA = (Current + Savings Deposits) / Total Deposits. Higher CASA lowers a bank’s average cost of funds.',
  },
  {
    topicName: 'Financial Inclusion',
    difficulty: 'Moderate',
    questionText: 'What is the maximum annual deposit allowed in a Public Provident Fund (PPF) account in India?',
    options: ['₹1.0 Lakh', '₹1.5 Lakh', '₹2.0 Lakh', '₹2.5 Lakh'],
    correctOptionIndex: 1,
    explanation: 'PPF accepts deposits from ₹500 to ₹1,50,000 per financial year, with a 15-year maturity and EEE tax status.',
  },
  {
    topicName: 'Payments Banks',
    difficulty: 'Moderate',
    questionText: 'What is the maximum end-of-day deposit balance permitted per customer in a Payments Bank in India?',
    options: ['₹1 Lakh', '₹2 Lakh', '₹5 Lakh', '₹10 Lakh'],
    correctOptionIndex: 1,
    explanation: 'RBI raised the end-of-day deposit balance limit per individual customer in Payments Banks from ₹1 Lakh to ₹2 Lakh in 2021.',
  },
  {
    topicName: 'Small Finance Banks',
    difficulty: 'Difficult',
    questionText: 'Small Finance Banks (SFBs) must extend at least what percentage of their Adjusted Net Bank Credit (ANBC) to Priority Sectors?',
    options: ['40%', '50%', '60%', '75%'],
    correctOptionIndex: 3,
    explanation: 'Both Regional Rural Banks (RRBs) and Small Finance Banks (SFBs) carry a 75% Priority Sector Lending mandate.',
  },
  {
    topicName: 'Banking Tech',
    difficulty: 'Easy',
    questionText: 'What does "SFMS" stand for in secure domestic inter-bank messaging in India?',
    options: [
      'Structured Financial Messaging System',
      'Secure Fund Management Service',
      'Standard Fiscal Monetary System',
      'Swift Financial Mail Server',
    ],
    correctOptionIndex: 0,
    explanation: 'SFMS (Structured Financial Messaging System) is India’s secure domestic equivalent of SWIFT used for NEFT/RTGS.',
  },
];

const EXTRA_ENGLISH_MCQS: RawMcq[] = [
  {
    topicName: 'Error Spotting',
    difficulty: 'Easy',
    questionText: 'Find the grammatically erroneous part: "Neither the branch manager (A) / nor the clerks (B) / was present at (C) / the morning audit. (D)"',
    options: ['Part (A)', 'Part (B)', 'Part (C)', 'Part (D)'],
    correctOptionIndex: 2,
    explanation: 'With "neither...nor", the verb agrees with the nearer subject ("clerks" — plural). Replace "was" with "were".',
  },
  {
    topicName: 'Error Spotting',
    difficulty: 'Easy',
    questionText: 'Find the grammatically erroneous part: "One of my friend (A) / has cleared (B) / the SBI PO Mains (C) / examination this year. (D)"',
    options: ['Part (A)', 'Part (B)', 'Part (C)', 'Part (D)'],
    correctOptionIndex: 0,
    explanation: '"One of" is always followed by a plural noun and a singular verb. Replace "friend" with "friends".',
  },
  {
    topicName: 'Error Spotting',
    difficulty: 'Moderate',
    questionText: 'Find the grammatically erroneous part: "Scarcely had the RBI announced (A) / the rate cut (B) / than the equity indices (C) / surged sharply. (D)"',
    options: ['Part (A)', 'Part (B)', 'Part (C)', 'Part (D)'],
    correctOptionIndex: 2,
    explanation: '"Scarcely/Hardly" pairs with "when" (not "than"). Replace "than" with "when".',
  },
  {
    topicName: 'Error Spotting',
    difficulty: 'Moderate',
    questionText: 'Find the grammatically erroneous part: "The committee recommended (A) / to reduce (B) / unnecessary compliance costs (C) / for rural lenders. (D)"',
    options: ['Part (A)', 'Part (B)', 'Part (C)', 'Part (D)'],
    correctOptionIndex: 1,
    explanation: '"Recommend" is followed by a gerund ("reducing") or "that + clause", not an infinitive ("to reduce").',
  },
  {
    topicName: 'Error Spotting',
    difficulty: 'Difficult',
    questionText: 'Find the grammatically erroneous part: "Had the auditor verified (A) / the collateral deeds carefully, (B) / the loss would not (C) / have occur. (D)"',
    options: ['Part (A)', 'Part (B)', 'Part (C)', 'Part (D)'],
    correctOptionIndex: 3,
    explanation: 'Third conditional requires past participle after "would have". Replace "occur" with "occurred".',
  },
  {
    topicName: 'Vocabulary — Synonym',
    difficulty: 'Easy',
    questionText: 'Choose the word closest in meaning to "PRUDENT":',
    options: ['Reckless', 'Cautious', 'Hasty', 'Extravagant'],
    correctOptionIndex: 1,
    explanation: '"Prudent" means acting with careful thought and good judgment (synonym: cautious, judicious).',
  },
  {
    topicName: 'Vocabulary — Synonym',
    difficulty: 'Easy',
    questionText: 'Choose the word closest in meaning to "BOLSTER":',
    options: ['Weaken', 'Strengthen', 'Abandon', 'Ignore'],
    correctOptionIndex: 1,
    explanation: '"Bolster" means to support or strengthen (often used in banking headlines like "bolster capital buffers").',
  },
  {
    topicName: 'Vocabulary — Antonym',
    difficulty: 'Moderate',
    questionText: 'Choose the word OPPOSITE in meaning to "VOLATILE":',
    options: ['Unstable', 'Erratic', 'Stable', 'Turbulent'],
    correctOptionIndex: 2,
    explanation: '"Volatile" means liable to rapid, unpredictable change; its antonym is "stable" or "steady".',
  },
  {
    topicName: 'Vocabulary — Antonym',
    difficulty: 'Moderate',
    questionText: 'Choose the word OPPOSITE in meaning to "MITIGATE":',
    options: ['Alleviate', 'Aggravate', 'Reduce', 'Soften'],
    correctOptionIndex: 1,
    explanation: '"Mitigate" means to make less severe; "aggravate" means to make worse or more intense.',
  },
  {
    topicName: 'Idioms & Phrases',
    difficulty: 'Easy',
    questionText: 'What does the idiom "in the red" mean in financial English?',
    options: ['Making record profits', 'Operating at a loss or in debt', 'Under government review', 'Temporarily paused'],
    correctOptionIndex: 1,
    explanation: '"In the red" describes owing money or operating at a loss (historically written in red ink in ledgers).',
  },
  {
    topicName: 'Idioms & Phrases',
    difficulty: 'Moderate',
    questionText: 'Choose the correct meaning of the idiom "bite the bullet":',
    options: [
      'Avoid making a difficult decision',
      'Endure a painful or difficult situation with courage',
      'Speak rudely during a meeting',
      'Act dishonestly for quick profit',
    ],
    correctOptionIndex: 1,
    explanation: '"Bite the bullet" means to face an unavoidable, difficult task calmly and courageously.',
  },
  {
    topicName: 'One-Word Substitution',
    difficulty: 'Moderate',
    questionText: 'A person who is unable to pay his debts is called:',
    options: ['Solvent', 'Insolvent', 'Philistine', 'Fastidious'],
    correctOptionIndex: 1,
    explanation: 'An "insolvent" (or bankrupt) person/entity cannot meet debt obligations when due.',
  },
  {
    topicName: 'One-Word Substitution',
    difficulty: 'Difficult',
    questionText: 'An official pardon granted to political offenders or taxpayers clearing past dues is called:',
    options: ['Amnesty', 'Embargo', 'Tariff', 'Moratorium'],
    correctOptionIndex: 0,
    explanation: '"Amnesty" refers to an official forgiveness/pardon; a "moratorium" is a temporary suspension of payment.',
  },
  {
    topicName: 'Fill in the Blanks',
    difficulty: 'Easy',
    questionText: 'The regulator issued fresh guidelines to _____ transparency in digital lending apps.',
    options: ['enhance', 'curtail', 'obscure', 'negate'],
    correctOptionIndex: 0,
    explanation: 'Regulators aim to "enhance" (increase/improve) transparency in digital lending.',
  },
  {
    topicName: 'Fill in the Blanks',
    difficulty: 'Moderate',
    questionText: 'Despite global headwinds, domestic consumption remained _____ throughout the fiscal quarter.',
    options: ['resilient', 'fragile', 'stagnant', 'obsolete'],
    correctOptionIndex: 0,
    explanation: '"Despite" signals contrast with "headwinds", so a positive word like "resilient" fits logically.',
  },
  {
    topicName: 'Fill in the Blanks',
    difficulty: 'Difficult',
    questionText: 'The central bank’s intervention was _____ rather than reactive, calming forex markets before panic spread.',
    options: ['preemptive', 'belated', 'erratic', 'perfunctory'],
    correctOptionIndex: 0,
    explanation: '"Preemptive" means acting before a problem escalates, contrasting cleanly with "reactive".',
  },
  {
    topicName: 'Phrase Replacement',
    difficulty: 'Moderate',
    questionText: 'Choose the best replacement: "She is looking forward **to meet** the zonal head tomorrow."',
    options: ['to meeting', 'for meeting', 'to have met', 'No correction required'],
    correctOptionIndex: 0,
    explanation: 'In the phrasal verb "look forward to", "to" is a preposition and takes a gerund (-ing): "to meeting".',
  },
  {
    topicName: 'Phrase Replacement',
    difficulty: 'Difficult',
    questionText: 'Choose the best replacement: "No sooner **the bell rang** than the candidates stopped writing."',
    options: ['did the bell ring', 'the bell had rung', 'had the bell ring', 'No correction required'],
    correctOptionIndex: 0,
    explanation: '"No sooner" at the start of a sentence requires inversion: "No sooner did the bell ring than..."',
  },
  {
    topicName: 'Spelling Check',
    difficulty: 'Easy',
    questionText: 'Select the CORRECTLY spelled word:',
    options: ['Accomodation', 'Accommodation', 'Acommodation', 'Accommodasion'],
    correctOptionIndex: 1,
    explanation: '"Accommodation" has double C and double M.',
  },
  {
    topicName: 'Spelling Check',
    difficulty: 'Moderate',
    questionText: 'Select the CORRECTLY spelled word:',
    options: ['Recession', 'Recesion', 'Ression', 'Resession'],
    correctOptionIndex: 0,
    explanation: '"Recession" is spelled R-E-C-E-S-S-I-O-N (single C, double S).',
  },
];

// ============================================================
// Verified Procedural Generators (Quant / Reasoning / GA)
// ============================================================

function generateProceduralQuantQuestion(
  id: string,
  difficulty: PracticeDifficulty,
  sectionName: string,
  rng: () => number,
  variantIndex: number
): PracticeQuestion {
  const kind = variantIndex % 6;

  if (kind === 0) {
    // Simplification / Percentage
    const pctChoices = difficulty === 'Easy' ? [10, 20, 25, 50] : [15, 35, 45, 75];
    const pct = pctChoices[randInt(rng, 0, pctChoices.length - 1)];
    const base = randInt(rng, 4, 24) * 20;
    const mulA = randInt(rng, difficulty === 'Easy' ? 4 : 11, difficulty === 'Easy' ? 12 : 24);
    const mulB = randInt(rng, 3, difficulty === 'Difficult' ? 16 : 9);
    const sub = randInt(rng, 10, 80);
    const ans = (pct * base) / 100 + mulA * mulB - sub;
    const { options, correctOptionIndex } = makeNumericOptions(ans, rng, (n) => `${n}`);
    return {
      id,
      topicId: 'simplification',
      topicName: 'Simplification & Approximation',
      sectionName,
      difficulty,
      questionText: `Find the value of (?): ${pct}% of ${base} + ${mulA} × ${mulB} − ${sub} = ?`,
      options,
      correctOptionIndex,
      explanation: `${pct}% of ${base} = ${(pct * base) / 100}. ${mulA} × ${mulB} = ${mulA * mulB}. Adding and subtracting ${sub}: ${(pct * base) / 100} + ${mulA * mulB} − ${sub} = ${ans}.`,
    };
  }

  if (kind === 1) {
    // Missing Number Series (quadratic or geometric differences)
    if (difficulty === 'Easy') {
      const start = randInt(rng, 5, 25);
      const d = randInt(rng, 4, 11);
      const terms = [start, start + d, start + 2 * d, start + 3 * d, start + 4 * d];
      const ans = start + 5 * d;
      const { options, correctOptionIndex } = makeNumericOptions(ans, rng, (n) => `${n}`);
      return {
        id,
        topicId: 'number-series',
        topicName: 'Number Series',
        sectionName,
        difficulty,
        questionText: `Find the missing number in the series: ${terms.join(', ')}, ?`,
        options,
        correctOptionIndex,
        explanation: `Constant arithmetic difference of +${d}. Therefore, ${terms[4]} + ${d} = ${ans}.`,
      };
    }
    const start = randInt(rng, 3, 18);
    const k = randInt(rng, 2, 5);
    const diffs = [k, k + 3, k + 6, k + 9, k + 12];
    const terms: number[] = [start];
    for (let i = 0; i < 4; i++) terms.push(terms[i] + diffs[i]);
    const ans = terms[4] + diffs[4];
    const { options, correctOptionIndex } = makeNumericOptions(ans, rng, (n) => `${n}`);
    return {
      id,
      topicId: 'number-series',
      topicName: 'Number Series',
      sectionName,
      difficulty,
      questionText: `Find the missing term in the series: ${terms.join(', ')}, ?`,
      options,
      correctOptionIndex,
      explanation: `Differences increase by +3 each step (${diffs.slice(0, 4).map((d) => `+${d}`).join(', ')}). Next difference is +${diffs[4]}, giving ${terms[4]} + ${diffs[4]} = ${ans}.`,
    };
  }

  if (kind === 2) {
    // Profit & Loss
    const cp = randInt(rng, 4, 25) * 100;
    const profitPct = [10, 12, 15, 20, 25][randInt(rng, 0, 4)];
    const sp = cp + (cp * profitPct) / 100;
    const { options, correctOptionIndex } = makeNumericOptions(sp, rng, (n) => `₹${n}`, [25, 50, 75, 100, 120, 150, 200]);
    return {
      id,
      topicId: 'profit-loss',
      topicName: 'Profit & Loss',
      sectionName,
      difficulty,
      questionText: `An article bought for ₹${cp} is sold at a profit of ${profitPct}%. What is its selling price?`,
      options,
      correctOptionIndex,
      explanation: `Selling Price = CP × (1 + ${profitPct}/100) = ${cp} + ${(cp * profitPct) / 100} = ₹${sp}.`,
    };
  }

  if (kind === 3) {
    // Simple Interest (or CI 2 yrs for Difficult)
    const principal = randInt(rng, 2, 12) * 1000;
    const rate = [5, 8, 10, 12, 20][randInt(rng, 0, 4)];
    if (difficulty === 'Difficult') {
      const ci = Math.round(principal * ((1 + rate / 100) ** 2 - 1));
      const { options, correctOptionIndex } = makeNumericOptions(ci, rng, (n) => `₹${n}`, [20, 40, 60, 80, 100, 120, 150, 200]);
      return {
        id,
        topicId: 'si-ci',
        topicName: 'Compound Interest',
        sectionName,
        difficulty,
        questionText: `Find the compound interest on ₹${principal} at ${rate}% per annum compounded annually for 2 years.`,
        options,
        correctOptionIndex,
        explanation: `CI = P × [(1 + R/100)² − 1] = ${principal} × [(1 + ${rate}/100)² − 1] = ₹${ci}.`,
      };
    }
    const years = randInt(rng, 2, 5);
    const si = (principal * rate * years) / 100;
    const { options, correctOptionIndex } = makeNumericOptions(si, rng, (n) => `₹${n}`, [100, 200, 250, 300, 400, 500]);
    return {
      id,
      topicId: 'si-ci',
      topicName: 'Simple Interest',
      sectionName,
      difficulty,
      questionText: `Calculate the Simple Interest earned on ₹${principal} at ${rate}% per annum for ${years} years.`,
      options,
      correctOptionIndex,
      explanation: `SI = (P × R × T) / 100 = (${principal} × ${rate} × ${years}) / 100 = ₹${si}.`,
    };
  }

  if (kind === 4) {
    // Time & Work (integer answer via LCM pairs)
    const pairs: Array<[number, number, number]> = [
      [12, 12, 6],
      [10, 15, 6],
      [12, 24, 8],
      [15, 30, 10],
      [20, 30, 12],
      [18, 36, 12],
      [24, 48, 16],
      [16, 48, 12],
      [30, 60, 20],
      [20, 60, 15],
    ];
    const [a, b, together] = pairs[randInt(rng, 0, pairs.length - 1)];
    const { options, correctOptionIndex } = makeNumericOptions(together, rng, (n) => `${n} days`, [1, 2, 3, 4, 5, 6]);
    return {
      id,
      topicId: 'time-work',
      topicName: 'Time & Work',
      sectionName,
      difficulty,
      questionText: `Worker A can complete a task in ${a} days and Worker B can complete the same task in ${b} days. Working together, how many days will they take?`,
      options,
      correctOptionIndex,
      explanation: `Combined 1-day work = 1/${a} + 1/${b} = (${a + b})/${a * b} = 1/${together}. So together they finish in ${together} days.`,
    };
  }

  // Time, Speed & Distance (exact integer speed × time)
  const speed = randInt(rng, 6, 16) * 5; // 30 to 80 km/h
  const hours = randInt(rng, 2, 6);
  const dist = speed * hours;
  const { options, correctOptionIndex } = makeNumericOptions(dist, rng, (n) => `${n} km`, [10, 15, 20, 25, 30, 40, 50]);
  return {
    id,
    topicId: 'tsd',
    topicName: 'Time, Speed & Distance',
    sectionName,
    difficulty,
    questionText: `A train travels steadily at ${speed} km/h for ${hours} hours. What total distance does it cover?`,
    options,
    correctOptionIndex,
    explanation: `Distance = Speed × Time = ${speed} × ${hours} = ${dist} km.`,
  };
}

function generateProceduralReasoningQuestion(
  id: string,
  difficulty: PracticeDifficulty,
  sectionName: string,
  rng: () => number,
  variantIndex: number
): PracticeQuestion {
  const kind = variantIndex % 5;

  if (kind === 0) {
    // Mathematically verified Inequalities
    const names = shuffleWithRng(['A', 'B', 'C', 'D', 'E', 'M', 'N', 'P', 'Q', 'R', 'S', 'T'], rng).slice(0, 5);
    const vals = names.map(() => randInt(rng, 1, 9));
    // Build relations directly from numeric values
    const op = (x: number, y: number): string => (x > y ? '>' : x < y ? '<' : '=');
    const statement = `${names[0]} ${op(vals[0], vals[1])} ${names[1]} ${op(vals[1], vals[2])} ${names[2]} ${op(vals[2], vals[3])} ${names[3]} ${op(vals[3], vals[4])} ${names[4]}`;
    const c1True = vals[0] > vals[2];
    const c2True = vals[1] < vals[4];
    const correctOptionIndex = c1True && c2True ? 2 : c1True ? 0 : c2True ? 1 : 3;
    return {
      id,
      topicId: 'inequalities',
      topicName: 'Inequalities',
      sectionName,
      difficulty,
      questionText: `Statement: ${statement}\nConclusions:\nI. ${names[0]} > ${names[2]}\nII. ${names[1]} < ${names[4]}`,
      options: [
        'Only I follows',
        'Only II follows',
        'Both I and II follow',
        'Neither I nor II follows',
      ],
      correctOptionIndex,
      explanation: `Verify chain strictly (${names[0]}=${vals[0]}, ${names[1]}=${vals[1]}, ${names[2]}=${vals[2]}, ${names[3]}=${vals[3]}, ${names[4]}=${vals[4]}): Conclusion I is ${c1True ? 'TRUE' : 'FALSE'} and Conclusion II is ${c2True ? 'TRUE' : 'FALSE'}.`,
    };
  }

  if (kind === 1) {
    // Exact Alphanumeric Series Counting
    const pool = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'M', 'N', 'P', 'R', 'S', 'T', '2', '3', '4', '5', '6', '7', '8', '9', '@', '#', '$', '%', '&'];
    const seq: string[] = [];
    for (let i = 0; i < 14; i++) {
      seq.push(pool[randInt(rng, 0, pool.length - 1)]);
    }
    const isDigit = (c: string) => /^[0-9]$/.test(c);
    const isSymbol = (c: string) => !/^[A-Z0-9]$/.test(c);
    let count = 0;
    for (let i = 1; i < seq.length - 1; i++) {
      if (isDigit(seq[i]) && isSymbol(seq[i - 1])) count++;
    }
    const ansIdx = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : 3;
    const explanationNote = count >= 3 ? `${count} (3 or more)` : `${count}`;
    return {
      id,
      topicId: 'alphanumeric',
      topicName: 'Alphanumeric Series',
      sectionName,
      difficulty,
      questionText: `Series: ${seq.join(' ')}\nHow many numbers are immediately preceded by a symbol?`,
      options: ['None', 'One', 'Two', 'Three or more'],
      correctOptionIndex: ansIdx,
      explanation: `Scanning left to right for (symbol)(digit) pairs gives exactly ${explanationNote}.`,
    };
  }

  if (kind === 2) {
    // Exact Direction Sense (Pythagorean triples)
    const triples: Array<[number, number, number]> = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [9, 12, 15],
      [8, 15, 17],
      [12, 16, 20],
      [7, 24, 25],
      [15, 20, 25],
      [10, 24, 26],
      [20, 21, 29],
      [9, 40, 41],
      [18, 24, 30],
    ];
    const [n, e, h] = triples[Math.floor(variantIndex / 5) % triples.length];
    const { options, correctOptionIndex } = makeNumericOptions(h, rng, (x) => `${x} km`, [1, 2, 3, 4, 5, 6]);
    return {
      id,
      topicId: 'direction-sense',
      topicName: 'Direction Sense',
      sectionName,
      difficulty,
      questionText: `An aspirant walks ${n} km North from home, then turns right and walks ${e} km East. What is the shortest straight-line distance from home?`,
      options,
      correctOptionIndex,
      explanation: `Shortest distance = √(${n}² + ${e}²) = √(${n * n} + ${e * e}) = √${n * n + e * e} = ${h} km.`,
    };
  }

  if (kind === 3) {
    // Exact Order & Ranking
    const total = randInt(rng, 25, 58);
    const fromTop = randInt(rng, 6, Math.min(20, total - 5));
    const fromBottom = total - fromTop + 1;
    const { options, correctOptionIndex } = makeNumericOptions(fromBottom, rng, (x) => `${x}`, [1, 2, 3, 4, 5]);
    return {
      id,
      topicId: 'order-ranking',
      topicName: 'Order & Ranking',
      sectionName,
      difficulty,
      questionText: `In a merit list of ${total} candidates, Rohan ranks ${fromTop}th from the top. What is his rank from the bottom?`,
      options,
      correctOptionIndex,
      explanation: `Rank from bottom = Total − Rank from top + 1 = ${total} − ${fromTop} + 1 = ${fromBottom}.`,
    };
  }

  // Coding-Decoding (+shift letter substitution)
  const words = [
    'BANK', 'LOAN', 'RATE', 'CASH', 'FUND', 'GOLD', 'BOND', 'RISK',
    'SAVE', 'NOTE', 'MINT', 'DEBT', 'BILL', 'FLOW', 'GROW', 'SAFE',
  ];
  const slot = Math.floor(variantIndex / 5);
  const word = words[slot % words.length];
  const shift = (slot % 4) + 1;
  const encode = (w: string) =>
    w
      .split('')
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65))
      .join('');
  const wrong1 = word.split('').map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift + 1) % 26) + 65)).join('');
  const wrong2 = word.split('').map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift + 2) % 26) + 65)).join('');
  const wrong3 = word.split('').map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + (shift === 1 ? 4 : shift - 1)) % 26) + 65)).join('');
  const encoded = encode(word);
  const allOpts = shuffleWithRng([encoded, wrong1, wrong2, wrong3], rng);
  return {
    id,
    topicId: 'coding-decoding',
    topicName: 'Coding-Decoding',
    sectionName,
    difficulty,
    questionText: `In a certain code language, every letter is shifted forward by +${shift} in the English alphabet. How is "${word}" written in that code?`,
    options: allOpts,
    correctOptionIndex: allOpts.indexOf(encoded),
    explanation: `Shifting each letter of "${word}" forward by +${shift} positions yields "${encoded}".`,
  };
}

// Procedural numeric Banking/RBI awareness generator for remaining GA slots in 80Q RBI Grade B mocks
function generateStaticGaQuestion(
  id: string,
  sectionName: string,
  poolIndex: number,
  rng: () => number
): PracticeQuestion {
  const facts: Array<{ q: string; a: string; d: [string, string, string]; exp: string; topic: string }> = [
    {
      topic: 'Monetary Aggregates',
      q: 'Which RBI monetary aggregate is most commonly known as "Broad Money"?',
      a: 'M3',
      d: ['M0', 'M1', 'M2'],
      exp: 'M3 (M1 + Time Deposits with banks) is referred to as Broad Money in India.',
    },
    {
      topic: 'Monetary Aggregates',
      q: 'Which RBI monetary aggregate is termed "Reserve Money" or "High-Powered Money"?',
      a: 'M0',
      d: ['M1', 'M2', 'M4'],
      exp: 'M0 comprises currency in circulation + bankers’ deposits with RBI + other deposits with RBI.',
    },
    {
      topic: 'Banking Regulation',
      q: 'Which section of the Banking Regulation Act, 1949 prohibits banks from paying brokerage/commission beyond prescribed limits or engaging in trading?',
      a: 'Section 8',
      d: ['Section 17', 'Section 22', 'Section 35'],
      exp: 'Section 8 of the Banking Regulation Act, 1949 restricts banks from directly or indirectly buying/selling goods.',
    },
    {
      topic: 'RBI Structure',
      q: 'How many Deputy Governors can serve simultaneously at the Reserve Bank of India under the RBI Act?',
      a: 'Up to 4',
      d: ['Up to 2', 'Up to 3', 'Up to 6'],
      exp: 'The RBI Central Board includes 1 Governor and not more than 4 Deputy Governors.',
    },
    {
      topic: 'Negotiable Instruments',
      q: 'Which section of the Negotiable Instruments Act, 1881 defines a "Cheque"?',
      a: 'Section 6',
      d: ['Section 4', 'Section 5', 'Section 13'],
      exp: 'Section 4 = Promissory Note, Section 5 = Bill of Exchange, Section 6 = Cheque.',
    },
    {
      topic: 'Digital Banking',
      q: 'What is the maximum single-transaction cap on normal UPI peer-to-peer payments as standardized by NPCI?',
      a: '₹1,00,000',
      d: ['₹25,000', '₹50,000', '₹5,00,000'],
      exp: 'Standard UPI P2P limit is ₹1 Lakh per day (higher ₹5 Lakh applies to select categories like hospitals, education, and tax payments).',
    },
    {
      topic: 'Banking History',
      q: 'In which year were 14 major Indian commercial banks nationalized in the first wave?',
      a: '1969',
      d: ['1949', '1955', '1980'],
      exp: '14 commercial banks were nationalized on 19 July 1969; 6 more were nationalized in April 1980.',
    },
    {
      topic: 'NABARD & Rural Credit',
      q: 'What is the maximum loan limit under the Kisan Credit Card (KCC) scheme without collateral security (RBI guideline revised in 2024)?',
      a: '₹2.0 Lakh',
      d: ['₹50,000', '₹1.0 Lakh', '₹5.0 Lakh'],
      exp: 'RBI raised the collateral-free agricultural loan limit (including KCC) from ₹1.6 Lakh to ₹2.0 Lakh effective January 2025.',
    },
  ];
  const item = facts[poolIndex % facts.length];
  const opts = shuffleWithRng([item.a, ...item.d], rng);
  return {
    id,
    topicId: 'ga-banking',
    topicName: item.topic,
    sectionName,
    difficulty: poolIndex % 3 === 0 ? 'Difficult' : 'Moderate',
    questionText: `[Q${poolIndex + 1} Set] ${item.q}`,
    options: opts,
    correctOptionIndex: opts.indexOf(item.a),
    explanation: item.exp,
  };
}

function buildSectionQuestions(
  mockId: string,
  section: FullLengthMockSectionBlueprint,
  rng: () => number,
  isOpeningSection: boolean
): PracticeQuestion[] {
  const secSlug = section.kind;
  const target = section.questionCount;
  const results: PracticeQuestion[] = [];
  const usedTexts = new Set<string>();

  const pushUnique = (q: PracticeQuestion): boolean => {
    const key = q.questionText.trim().slice(0, 80);
    if (usedTexts.has(key)) return false;
    usedTexts.add(key);
    results.push({
      ...q,
      id: `${mockId}-${secSlug}-${results.length + 1}`,
      sectionName: section.name,
    });
    return true;
  };

  // 1. Pull curated pools matching section kind
  let curated: PracticeQuestion[] = [];
  if (section.kind === 'quant') {
    curated = [
      ...EXTRA_PROGRESSIVE_QUANT_QUESTIONS,
      ...(QUANT_QUESTIONS_POOL as unknown as PracticeQuestion[]),
    ];
  } else if (section.kind === 'reasoning') {
    curated = [
      ...EXTRA_PROGRESSIVE_REASONING_QUESTIONS,
      ...REASONING_QUESTIONS_POOL,
    ];
  } else if (section.kind === 'english') {
    curated = [
      ...EXTRA_PROGRESSIVE_ENGLISH_QUESTIONS,
      ...ENGLISH_QUESTIONS_POOL,
      ...EXTRA_ENGLISH_MCQS.map((q, i) => ({
        id: `eng-extra-${i}`,
        topicId: q.topicName.toLowerCase().replace(/\s+/g, '-'),
        ...q,
      })),
    ];
  } else {
    const caItems = VERIFIED_CA_QUIZZES.flatMap((qz) =>
      qz.questions.map((cq) => ({
        id: cq.id,
        topicId: qz.category.toLowerCase().replace(/\s+/g, '-'),
        topicName: qz.category,
        difficulty: 'Moderate' as PracticeDifficulty,
        questionText: cq.questionText,
        options: cq.options,
        correctOptionIndex: cq.correctOptionIndex,
        explanation: cq.explanation,
      }))
    );
    curated = [
      ...caItems,
      ...STATIC_BANKING_GA_BANK.map((q, i) => ({
        id: `ga-static-${i}`,
        topicId: q.topicName.toLowerCase().replace(/\s+/g, '-'),
        ...q,
      })),
    ];
  }

  // Order curated questions progressively: Easy -> Moderate -> Difficult
  const easyC = shuffleWithRng(curated.filter((q) => q.difficulty === 'Easy'), rng);
  const modC = shuffleWithRng(curated.filter((q) => q.difficulty === 'Moderate'), rng);
  const diffC = shuffleWithRng(curated.filter((q) => q.difficulty === 'Difficult'), rng);

  // Opening section puts Easy/Moderate first to guarantee Q1-Q10 warm-up curve
  const orderedCurated = isOpeningSection
    ? [...easyC.slice(0, 6), ...modC.slice(0, 6), ...easyC.slice(6), ...modC.slice(6), ...diffC]
    : [...easyC, ...modC, ...diffC];

  for (const q of orderedCurated) {
    if (results.length >= target) break;
    pushUnique(q);
  }

  // 2. Fill remaining slots to reach EXACT official full-length count (80 / 100 / 155 / 200)
  let genIdx = 0;
  while (results.length < target) {
    const progress = results.length / Math.max(1, target);
    const difficulty: PracticeDifficulty =
      results.length < 10 && isOpeningSection
        ? progress < 0.2 ? 'Easy' : 'Moderate'
        : progress < 0.4 ? 'Easy' : progress < 0.72 ? 'Moderate' : 'Difficult';

    let generated: PracticeQuestion;
    if (section.kind === 'quant') {
      generated = generateProceduralQuantQuestion(
        `${mockId}-gen-q-${genIdx}`,
        difficulty,
        section.name,
        rng,
        genIdx
      );
    } else if (section.kind === 'reasoning') {
      generated = generateProceduralReasoningQuestion(
        `${mockId}-gen-r-${genIdx}`,
        difficulty,
        section.name,
        rng,
        genIdx
      );
    } else if (section.kind === 'english') {
      const base = EXTRA_ENGLISH_MCQS[genIdx % EXTRA_ENGLISH_MCQS.length];
      const opts = shuffleWithRng([...base.options], rng);
      const correctText = base.options[base.correctOptionIndex];
      generated = {
        id: `${mockId}-gen-e-${genIdx}`,
        topicId: base.topicName.toLowerCase().replace(/\s+/g, '-'),
        topicName: base.topicName,
        sectionName: section.name,
        difficulty: base.difficulty,
        questionText: `${base.questionText}`,
        options: opts,
        correctOptionIndex: opts.indexOf(correctText),
        explanation: base.explanation,
      };
      // Allow repeating cycled english items if unique pool exhausted, by appending set label
      results.push({
        ...generated,
        id: `${mockId}-${secSlug}-${results.length + 1}`,
        questionText: `[Practice Set ${Math.floor(genIdx / EXTRA_ENGLISH_MCQS.length) + 1}] ${base.questionText}`,
      });
      genIdx++;
      continue;
    } else {
      generated = generateStaticGaQuestion(
        `${mockId}-gen-g-${genIdx}`,
        section.name,
        genIdx,
        rng
      );
      results.push({
        ...generated,
        id: `${mockId}-${secSlug}-${results.length + 1}`,
      });
      genIdx++;
      continue;
    }

    // Ensure progress even if RNG collides with an existing string
    const added = pushUnique(generated);
    if (!added) {
      results.push({
        ...generated,
        id: `${mockId}-${secSlug}-${results.length + 1}`,
        sectionName: section.name,
      });
    }
    genIdx++;
  }

  return results;
}

export function composeFullLengthMock(mockId: string): {
  blueprint: FullLengthMockBlueprint;
  questions: PracticeQuestion[];
} {
  const blueprint =
    FULL_LENGTH_MOCK_BLUEPRINTS.find((b) => b.id === mockId) ||
    FULL_LENGTH_MOCK_BLUEPRINTS[0];
  const rng = createRng(hashSeed(blueprint.id));

  const questions: PracticeQuestion[] = [];
  blueprint.sections.forEach((sec, idx) => {
    const secQuestions = buildSectionQuestions(blueprint.id, sec, rng, idx === 0);
    questions.push(...secQuestions);
  });

  return { blueprint, questions };
}
