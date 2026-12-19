/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  DailyVocabItem,
  EnglishArcadeQuestion,
  SpeedMathMode,
  SpeedMathQuestion,
  VedicQuestion,
  VedicSutra,
} from '../types/brainGames.ts';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates timed Speed Math & Quick Number Puzzle questions calibrated for Indian banking exams.
 */
export function generateSpeedMathQuestion(
  mode: SpeedMathMode,
  difficulty: 'warmup' | 'sprint' | 'pro'
): SpeedMathQuestion {
  const id = `sm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const activeMode: SpeedMathMode =
    mode === 'mixed'
      ? (['add', 'sub', 'mul', 'div', 'puzzle'][randInt(0, 4)] as SpeedMathMode)
      : mode;

  const multRange = difficulty === 'warmup' ? 12 : difficulty === 'sprint' ? 19 : 29;
  const addMax = difficulty === 'warmup' ? 95 : difficulty === 'sprint' ? 350 : 890;

  if (activeMode === 'add') {
    const a = randInt(12, addMax);
    const b = randInt(15, addMax);
    return {
      id,
      prompt: `${a} + ${b}`,
      answer: a + b,
      inputMode: 'numeric',
      explanation: `Split tens & units: (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) + (${a % 10} + ${b % 10}) = ${a + b}`,
      categoryLabel: 'Fast Addition',
    };
  }

  if (activeMode === 'sub') {
    const b = randInt(14, Math.floor(addMax * 0.7));
    const a = b + randInt(12, Math.floor(addMax * 0.6));
    return {
      id,
      prompt: `${a} − ${b}`,
      answer: a - b,
      inputMode: 'numeric',
      explanation: `Round ${b} up or count difference in steps: ${a} − ${b} = ${a - b}`,
      categoryLabel: 'Fast Subtraction',
    };
  }

  if (activeMode === 'mul') {
    const a = randInt(6, multRange);
    const b = randInt(4, difficulty === 'warmup' ? 12 : 18);
    return {
      id,
      prompt: `${a} × ${b}`,
      answer: a * b,
      inputMode: 'numeric',
      explanation: `${a} × ${b} = (${a} × ${Math.floor(b / 10) * 10}) + (${a} × ${b % 10}) = ${a * b}`,
      categoryLabel: 'Speed Multiplication',
    };
  }

  if (activeMode === 'div') {
    const divisor = randInt(3, difficulty === 'warmup' ? 12 : 19);
    const quotient = randInt(4, difficulty === 'pro' ? 45 : 28);
    const dividend = divisor * quotient;
    return {
      id,
      prompt: `${dividend} ÷ ${divisor}`,
      answer: quotient,
      inputMode: 'numeric',
      explanation: `${divisor} × ${quotient} = ${dividend}, so ${dividend} ÷ ${divisor} = ${quotient}`,
      categoryLabel: 'Exact Division',
    };
  }

  // Quick Puzzle mode: Missing Number Series, Missing Operand, or Equation Balance
  const puzzleType = randInt(0, 2);
  if (puzzleType === 0) {
    // Arithmetic / Square difference series
    const start = randInt(3, 18);
    const step = randInt(4, 15);
    const n1 = start;
    const n2 = start + step;
    const n3 = n2 + step * 2;
    const n4 = n3 + step * 3;
    const ans = n4 + step * 4;
    const distractors = Array.from(
      new Set([ans + step, ans - step, ans + 4, ans - 6].filter((v) => v !== ans && v > 0))
    ).slice(0, 3);
    const choices = [ans, ...distractors]
      .sort(() => Math.random() - 0.5)
      .map(String);
    return {
      id,
      prompt: `Find the missing number:  ${n1},  ${n2},  ${n3},  ${n4},  ?`,
      hint: 'Check the difference between consecutive terms',
      answer: ans,
      choices,
      inputMode: 'choices',
      explanation: `Differences grow by +${step}: +${step}, +${step * 2}, +${step * 3}, so next is ${n4} + ${step * 4} = ${ans}.`,
      categoryLabel: 'Number Series Puzzle',
    };
  }

  if (puzzleType === 1) {
    // Missing operand puzzle: a × ? + c = result
    const a = randInt(3, 12);
    const x = randInt(4, 16);
    const c = randInt(5, 25);
    const rhs = a * x + c;
    const distractors = [x + 1, Math.max(1, x - 1), x + 3].map(String);
    const choices = [String(x), ...distractors].sort(() => Math.random() - 0.5);
    return {
      id,
      prompt: `Solve for ?:   (${a} × ?) + ${c} = ${rhs}`,
      hint: 'Subtract the constant first, then divide',
      answer: x,
      choices,
      inputMode: 'choices',
      explanation: `${rhs} − ${c} = ${a * x}, and ${a * x} ÷ ${a} = ${x}.`,
      categoryLabel: 'Equation Balance Puzzle',
    };
  }

  // Percentage quick puzzle
  const pctChoices = [10, 20, 25, 50];
  const pct = pctChoices[randInt(0, pctChoices.length - 1)];
  const mult = randInt(3, 24);
  const base = pct === 25 ? mult * 4 : pct === 20 ? mult * 5 : pct === 50 ? mult * 2 : mult * 10;
  const ans = (pct * base) / 100;
  const choices = [ans, ans + 5, Math.max(1, ans - 4), ans + 10]
    .sort(() => Math.random() - 0.5)
    .map(String);
  return {
    id,
    prompt: `Quick % Puzzle:   ${pct}% of ${base} = ?`,
    hint: `Convert ${pct}% into a simple fraction`,
    answer: ans,
    choices,
    inputMode: 'choices',
    explanation: `${pct}% = 1/${100 / pct}, so ${base} ÷ ${100 / pct} = ${ans}.`,
    categoryLabel: 'Quick % Puzzle',
  };
}

/**
 * Interactive Vedic Maths Sutras for fast Banking & Insurance calculations
 */
export const VEDIC_SUTRAS: VedicSutra[] = [
  {
    id: 'vedic_square_5',
    title: 'Squares Ending in 5',
    sanskritName: 'Ekadhikena Purvena',
    shortRule: 'Multiply the tens digit n by (n + 1), then append 25.',
    bestUsedFor: 'Squaring numbers like 25, 35, 65, 85, 115 in under 2 seconds.',
    exampleProblem: '75 × 75 = ?',
    steps: [
      'Take the digit(s) before 5: here n = 7.',
      'Multiply n by (n + 1): 7 × 8 = 56.',
      'Always append 25 at the end: 56 | 25 -> 5625.',
    ],
    exampleAnswer: '5625',
  },
  {
    id: 'vedic_mul_11',
    title: 'Lightning Multiply by 11',
    sanskritName: 'Antyayoreva (11-Pattern)',
    shortRule: 'Keep outer digits; put their sum in the middle (carry 1 if sum ≥ 10).',
    bestUsedFor: 'Data Interpretation & Mensuration (π = 22/7 uses 11!).',
    exampleProblem: '54 × 11 = ?',
    steps: [
      'Write outer digits with a gap: 5 _ 4.',
      'Add the two digits for the middle slot: 5 + 4 = 9.',
      'Result: 594. (If sum ≥ 10, e.g. 67×11: 6 | 13 | 7 -> carry 1 to 6 -> 737).',
    ],
    exampleAnswer: '594',
  },
  {
    id: 'vedic_nikhilam_100',
    title: 'Near-100 Multiplication',
    sanskritName: 'Nikhilam Sutra (Base 100)',
    shortRule: 'Subtract deviations from 100 cross-wise for left half; multiply deviations for right half.',
    bestUsedFor: 'Multiplying 91–99 or 101–109 instantly without long multiplication.',
    exampleProblem: '96 × 93 = ?',
    steps: [
      'Find deficits from 100: 96 is (-4), 93 is (-7).',
      'Left part (cross-subtract): 96 − 7 = 89 (or 93 − 4 = 89).',
      'Right part (multiply deficits in 2 digits): (-4) × (-7) = 28 -> Answer: 8928.',
    ],
    exampleAnswer: '8928',
  },
  {
    id: 'vedic_complement_sub',
    title: 'All From 9, Last From 10',
    sanskritName: 'Nikhilam Navatashcaramam Dashatah',
    shortRule: 'Subtract every digit from 9, and the final non-zero digit from 10.',
    bestUsedFor: 'Fast subtraction from 1000 or 10000 in Profit/Loss & DI differences.',
    exampleProblem: '1000 − 368 = ?',
    steps: [
      'First digit from 9: 9 − 3 = 6.',
      'Second digit from 9: 9 − 6 = 3.',
      'Last digit from 10: 10 − 8 = 2 -> Result: 632.',
    ],
    exampleAnswer: '632',
  },
  {
    id: 'vedic_criss_cross',
    title: '2-Digit Criss-Cross',
    sanskritName: 'Urdhva-Tiryagbhyam',
    shortRule: 'Vertical right, Criss-Cross middle, Vertical left (with carry forward).',
    bestUsedFor: 'Multiplying any arbitrary 2-digit numbers in one mental line.',
    exampleProblem: '23 × 14 = ?',
    steps: [
      'Right vertical: 3 × 4 = 12 (write 2, carry 1).',
      'Criss-cross: (2×4) + (3×1) + carry 1 = 8 + 3 + 1 = 12 (write 2, carry 1).',
      'Left vertical: (2×1) + carry 1 = 3 -> Result: 322.',
    ],
    exampleAnswer: '322',
  },
  {
    id: 'vedic_pct_fraction',
    title: 'Fraction Split Percentages',
    sanskritName: 'Banking DI Speed Shortcut',
    shortRule: 'Swap % into standard fractions (12.5% = 1/8, 16.66% = 1/6, 37.5% = 3/8) or use a% of b = b% of a.',
    bestUsedFor: 'Simplification & DI approximations in IBPS/SBI Prelims.',
    exampleProblem: '16% of 25 = ?',
    steps: [
      'Reverse the percentage rule: a% of b equals b% of a.',
      '16% of 25 = 25% of 16.',
      '25% is simply 1/4, so 16 ÷ 4 = 4.',
    ],
    exampleAnswer: '4',
  },
];

export function generateVedicQuestions(sutraId: string, count = 6): VedicQuestion[] {
  const qs: VedicQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const id = `vq_${sutraId}_${i}_${Date.now()}`;
    if (sutraId === 'vedic_square_5') {
      const tensPool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      const n = tensPool[(i * 3 + randInt(0, 2)) % tensPool.length];
      const num = n * 10 + 5;
      const ans = num * num;
      qs.push({
        id,
        sutraId,
        prompt: `${num}² = ?`,
        hintStep: `Multiply ${n} × ${n + 1} = ${n * (n + 1)}, then append 25.`,
        answer: ans,
        explanation: `${n} × (${n}+1) = ${n * (n + 1)} | 25 -> ${ans}`,
      });
    } else if (sutraId === 'vedic_mul_11') {
      const a = randInt(12, 89);
      const ans = a * 11;
      const d1 = Math.floor(a / 10);
      const d2 = a % 10;
      qs.push({
        id,
        sutraId,
        prompt: `${a} × 11 = ?`,
        hintStep: `Put ${d1} and ${d2} outside; middle digit is ${d1} + ${d2} = ${d1 + d2}.`,
        answer: ans,
        explanation: `${d1} | (${d1}+${d2}) | ${d2} -> ${ans}`,
      });
    } else if (sutraId === 'vedic_nikhilam_100') {
      const isAbove = i % 2 === 1;
      const d1 = randInt(2, 9);
      const d2 = randInt(2, 9);
      const a = isAbove ? 100 + d1 : 100 - d1;
      const b = isAbove ? 100 + d2 : 100 - d2;
      const ans = a * b;
      const left = isAbove ? a + d2 : a - d2;
      qs.push({
        id,
        sutraId,
        prompt: `${a} × ${b} = ?`,
        hintStep: isAbove
          ? `Both above 100 (+${d1}, +${d2}): Left = ${a} + ${d2} = ${left}, Right = ${d1}×${d2} in 2 digits.`
          : `Both below 100 (-${d1}, -${d2}): Left = ${a} − ${d2} = ${left}, Right = ${d1}×${d2} in 2 digits.`,
        answer: ans,
        explanation: `Left: ${left}, Right: ${String(d1 * d2).padStart(2, '0')} -> ${ans}`,
      });
    } else if (sutraId === 'vedic_complement_sub') {
      const sub = randInt(124, 897);
      const cleanSub = sub % 10 === 0 ? sub + 3 : sub;
      const ans = 1000 - cleanSub;
      const s = String(cleanSub);
      qs.push({
        id,
        sutraId,
        prompt: `1000 − ${cleanSub} = ?`,
        hintStep: `9−${s[0]} = ${9 - Number(s[0])}, 9−${s[1]} = ${9 - Number(s[1])}, 10−${s[2]} = ${10 - Number(s[2])}.`,
        answer: ans,
        explanation: `All from 9, last from 10 -> ${ans}`,
      });
    } else if (sutraId === 'vedic_criss_cross') {
      const a = randInt(12, 43);
      const b = randInt(12, 34);
      const ans = a * b;
      const a1 = Math.floor(a / 10);
      const a2 = a % 10;
      const b1 = Math.floor(b / 10);
      const b2 = b % 10;
      qs.push({
        id,
        sutraId,
        prompt: `${a} × ${b} = ?`,
        hintStep: `Units: ${a2}×${b2}=${a2 * b2}, Cross: (${a1}×${b2})+(${a2}×${b1})=${a1 * b2 + a2 * b1}, Tens: ${a1}×${b1}=${a1 * b1}.`,
        answer: ans,
        explanation: `Urdhva-Tiryagbhyam criss-cross product: ${a} × ${b} = ${ans}`,
      });
    } else {
      // vedic_pct_fraction
      const pairs: Array<{ p: string; hint: string; ans: number }> = [
        { p: '16% of 25', hint: 'Swap: 25% of 16 = 16 ÷ 4', ans: 4 },
        { p: '28% of 50', hint: 'Swap: 50% of 28 = 28 ÷ 2', ans: 14 },
        { p: '36% of 25', hint: 'Swap: 25% of 36 = 36 ÷ 4', ans: 9 },
        { p: '12.5% of 96', hint: '12.5% = 1/8, so 96 ÷ 8', ans: 12 },
        { p: '37.5% of 80', hint: '37.5% = 3/8, so (80 ÷ 8) × 3', ans: 30 },
        { p: '48% of 50', hint: 'Swap: 50% of 48 = 48 ÷ 2', ans: 24 },
        { p: '64% of 25', hint: 'Swap: 25% of 64 = 64 ÷ 4', ans: 16 },
        { p: '12.5% of 120', hint: '12.5% = 1/8, so 120 ÷ 8', ans: 15 },
      ];
      const item = pairs[(i + randInt(0, 2)) % pairs.length];
      qs.push({
        id,
        sutraId,
        prompt: `${item.p} = ?`,
        hintStep: item.hint,
        answer: item.ans,
        explanation: `${item.hint} = ${item.ans}`,
      });
    }
  }
  return qs;
}

/**
 * Generates a mixed rapid-fire Vedic Maths Sprint covering:
 * 1. Squares ending in 5
 * 2. Percentage-to-fraction conversions
 * 3. Fast 2-digit multiplication
 * 4. Banking simplification approximations
 */
export function generateVedicSprintQuestions(count = 16): VedicQuestion[] {
  const qs: VedicQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const id = `vsprint_${i}_${Date.now()}_${randInt(10, 99)}`;
    const category = i % 4;

    if (category === 0) {
      // Squares ending in 5
      const tensPool = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      const n = tensPool[randInt(0, tensPool.length - 1)];
      const num = n * 10 + 5;
      const ans = num * num;
      qs.push({
        id,
        sutraId: 'vedic_square_5',
        prompt: `${num}² = ?`,
        hintStep: `Multiply ${n} × (${n}+1) and append 25.`,
        answer: ans,
        explanation: `Square ending in 5: ${n} × ${n + 1} = ${n * (n + 1)}, append 25 → ${ans}.`,
      });
    } else if (category === 1) {
      // Percentage-to-fraction conversions
      const pctBank = [
        { p: '12.5% of 96', trick: '12.5% = 1/8 → 96 ÷ 8 = 12', ans: 12 },
        { p: '16.66% of 72', trick: '16.66% = 1/6 → 72 ÷ 6 = 12', ans: 12 },
        { p: '37.5% of 64', trick: '37.5% = 3/8 → (64 ÷ 8) × 3 = 24', ans: 24 },
        { p: '62.5% of 80', trick: '62.5% = 5/8 → (80 ÷ 8) × 5 = 50', ans: 50 },
        { p: '14.28% of 84', trick: '14.28% = 1/7 → 84 ÷ 7 = 12', ans: 12 },
        { p: '11.11% of 108', trick: '11.11% = 1/9 → 108 ÷ 9 = 12', ans: 12 },
        { p: '25% of 148', trick: '25% = 1/4 → 148 ÷ 4 = 37', ans: 37 },
        { p: '16% of 25', trick: 'Swap: 25% of 16 = 16 ÷ 4 = 4', ans: 4 },
        { p: '28% of 50', trick: 'Swap: 50% of 28 = 28 ÷ 2 = 14', ans: 14 },
        { p: '8.33% of 144', trick: '8.33% = 1/12 → 144 ÷ 12 = 12', ans: 12 },
      ];
      const item = pctBank[randInt(0, pctBank.length - 1)];
      qs.push({
        id,
        sutraId: 'vedic_pct_fraction',
        prompt: `${item.p} = ?`,
        hintStep: item.trick,
        answer: item.ans,
        explanation: item.trick,
      });
    } else if (category === 2) {
      // Fast 2-digit multiplication
      const subType = randInt(0, 2);
      if (subType === 0) {
        const a = randInt(13, 78);
        const ans = a * 11;
        const d1 = Math.floor(a / 10);
        const d2 = a % 10;
        qs.push({
          id,
          sutraId: 'vedic_mul_11',
          prompt: `${a} × 11 = ?`,
          hintStep: `Keep ${d1} and ${d2} outside; put ${d1}+${d2}=${d1 + d2} inside (carry if ≥10).`,
          answer: ans,
          explanation: `×11 trick: outer digits ${d1} & ${d2} with middle sum ${d1 + d2} → ${ans}.`,
        });
      } else if (subType === 1) {
        const d1 = randInt(2, 8);
        const d2 = randInt(2, 8);
        const a = 100 - d1;
        const b = 100 - d2;
        const ans = a * b;
        qs.push({
          id,
          sutraId: 'vedic_nikhilam_100',
          prompt: `${a} × ${b} = ?`,
          hintStep: `Base 100 deficits (-${d1}, -${d2}): ${a}−${d2}=${a - d2}, ${d1}×${d2}=${String(d1 * d2).padStart(2, '0')}.`,
          answer: ans,
          explanation: `Nikhilam Base 100: ${a}−${d2} = ${a - d2} | ${String(d1 * d2).padStart(2, '0')} → ${ans}.`,
        });
      } else {
        const a = randInt(12, 34);
        const b = randInt(12, 26);
        const ans = a * b;
        qs.push({
          id,
          sutraId: 'vedic_criss_cross',
          prompt: `${a} × ${b} = ?`,
          hintStep: `Split: ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10}.`,
          answer: ans,
          explanation: `2-digit split/criss-cross: (${a}×${Math.floor(b / 10) * 10}) + (${a}×${b % 10}) = ${ans}.`,
        });
      }
    } else {
      // Approximation
      const approxBank = [
        {
          p: 'Approx: 49.96% of 640 ≈ ?',
          trick: 'Round 49.96% → 50% (1/2), so 640 ÷ 2 = 320.',
          ans: 320,
        },
        {
          p: 'Approx: 24.92% of 360 ≈ ?',
          trick: 'Round 24.92% → 25% (1/4), so 360 ÷ 4 = 90.',
          ans: 90,
        },
        {
          p: 'Approx: 19.98% of 450 ≈ ?',
          trick: 'Round 19.98% → 20% (1/5), so 450 ÷ 5 = 90.',
          ans: 90,
        },
        {
          p: 'Approx: 199.9 × 14 ≈ ?',
          trick: 'Round 199.9 → 200, then 200 × 14 = 2800.',
          ans: 2800,
        },
        {
          p: 'Approx: 1249.8 ÷ 25 ≈ ?',
          trick: 'Round 1249.8 → 1250, then 1250 ÷ 25 = 50.',
          ans: 50,
        },
        {
          p: 'Approx: 39.95% of 250 ≈ ?',
          trick: 'Round 39.95% → 40% (2/5), so (250 ÷ 5) × 2 = 100.',
          ans: 100,
        },
        {
          p: 'Approx: 299.8 + 150.1 − 49.9 ≈ ?',
          trick: 'Round to nearest whole numbers: 300 + 150 − 50 = 400.',
          ans: 400,
        },
        {
          p: 'Approx: 12.48% of 800 ≈ ?',
          trick: 'Round 12.48% → 12.5% (1/8), so 800 ÷ 8 = 100.',
          ans: 100,
        },
      ];
      const item = approxBank[randInt(0, approxBank.length - 1)];
      qs.push({
        id,
        sutraId: 'vedic_approx',
        prompt: item.p,
        hintStep: item.trick,
        answer: item.ans,
        explanation: item.trick,
      });
    }
  }

  return qs;
}

/**
 * Curated English Word, Grammar & Phrase Arcade Question Bank
 */
export const ENGLISH_ARCADE_QUESTIONS: EnglishArcadeQuestion[] = [
  // VOCABULARY
  {
    id: 'eng_v_1',
    mode: 'vocab',
    prompt: 'Choose the closest synonym for "MITIGATE":',
    contextSentence: 'The central bank intervened to mitigate liquidity pressure across rural branches.',
    options: ['Alleviate', 'Aggravate', 'Prohibit', 'Fabricate'],
    correctIndex: 0,
    ruleOrMeaning: 'Mitigate means to make less severe or painful — synonymous with Alleviate.',
  },
  {
    id: 'eng_v_2',
    mode: 'vocab',
    prompt: 'Choose the antonym (opposite) of "PRUDENT":',
    contextSentence: 'RBI advised lenders to maintain prudent underwriting standards.',
    options: ['Cautious', 'Reckless', 'Frugal', 'Judicious'],
    correctIndex: 1,
    ruleOrMeaning: 'Prudent means wise and careful; its direct opposite is Reckless.',
  },
  {
    id: 'eng_v_3',
    mode: 'vocab',
    prompt: 'What does "TRANSIENT" mean in economic editorials?',
    contextSentence: 'Analysts expect vegetable price inflation to remain transient.',
    options: ['Permanent', 'Temporary', 'Unavoidable', 'Fraudulent'],
    correctIndex: 1,
    ruleOrMeaning: 'Transient means lasting only for a short period (temporary).',
  },
  {
    id: 'eng_v_4',
    mode: 'vocab',
    prompt: 'Choose the closest synonym for "BOLSTER":',
    contextSentence: 'Fresh capital infusion will bolster public-sector bank balance sheets.',
    options: ['Undermine', 'Strengthen', 'Postpone', 'Inspect'],
    correctIndex: 1,
    ruleOrMeaning: 'Bolster means to support or strengthen.',
  },
  {
    id: 'eng_v_5',
    mode: 'vocab',
    prompt: 'Select the best meaning of "ONEROUS":',
    contextSentence: 'Small borrowers struggled with onerous compliance paperwork.',
    options: ['Effortless', 'Burdensome', 'Lucrative', 'Optional'],
    correctIndex: 1,
    ruleOrMeaning: 'Onerous describes a task or responsibility involving great difficulty or burden.',
  },
  {
    id: 'eng_v_6',
    mode: 'vocab',
    prompt: 'Choose the closest synonym for "STRINGENT":',
    contextSentence: 'SEBI introduced stringent disclosure norms for listed companies.',
    options: ['Lenient', 'Strict', 'Ambiguous', 'Casual'],
    correctIndex: 1,
    ruleOrMeaning: 'Stringent means strict, precise, and exacting.',
  },
  {
    id: 'eng_v_7',
    mode: 'vocab',
    prompt: 'Choose the antonym of "ABUNDANT":',
    contextSentence: 'Abundant liquidity supported credit growth in Q3.',
    options: ['Plentiful', 'Scarce', 'Ample', 'Prosperous'],
    correctIndex: 1,
    ruleOrMeaning: 'Abundant means plentiful; its antonym is Scarce.',
  },
  {
    id: 'eng_v_8',
    mode: 'vocab',
    prompt: 'What does "PROLIFERATE" mean?',
    contextSentence: 'UPI-based micro-merchants continued to proliferate across tier-3 towns.',
    options: ['Multiply rapidly', 'Shrink steadily', 'Remain stagnant', 'Expire soon'],
    correctIndex: 0,
    ruleOrMeaning: 'Proliferate means to increase rapidly in numbers or spread quickly.',
  },

  // GRAMMAR SPOTTER
  {
    id: 'eng_g_1',
    mode: 'grammar',
    prompt: 'Pick the grammatically correct completion:',
    contextSentence: 'Neither the branch manager nor the two clerks ___ present at the audit briefing.',
    options: ['was', 'were', 'is', 'has been'],
    correctIndex: 1,
    ruleOrMeaning: 'With "Neither...nor", the verb agrees with the nearer subject ("two clerks" -> plural "were").',
  },
  {
    id: 'eng_g_2',
    mode: 'grammar',
    prompt: 'Fix the underlined error:',
    contextSentence: 'Hardly had the customer entered the branch THAN the alarm sounded.',
    options: ['when the alarm sounded', 'then the alarm sounded', 'before the alarm sound', 'than alarm had sounded'],
    correctIndex: 0,
    ruleOrMeaning: '"Hardly / Scarcely" is always paired with "when" (never "than"; "No sooner" pairs with "than").',
  },
  {
    id: 'eng_g_3',
    mode: 'grammar',
    prompt: 'Choose the correct form after "look forward to":',
    contextSentence: 'We look forward to ___ our revised rural credit framework next month.',
    options: ['launch', 'launching', 'launched', 'be launch'],
    correctIndex: 1,
    ruleOrMeaning: 'In "look forward to", "to" is a preposition, so it takes a gerund (-ing verb: "launching").',
  },
  {
    id: 'eng_g_4',
    mode: 'grammar',
    prompt: 'Identify the correct subject-verb agreement:',
    contextSentence: 'Each of the shortlisted RBI Grade B candidates ___ required to carry original ID.',
    options: ['are', 'were', 'is', 'have been'],
    correctIndex: 2,
    ruleOrMeaning: '"Each of + plural noun" always takes a singular verb ("is").',
  },
  {
    id: 'eng_g_5',
    mode: 'grammar',
    prompt: 'Select the accurate conditional structure:',
    contextSentence: 'If the bank had verified the KYC earlier, the settlement ___ delayed.',
    options: ['would not have been', 'will not be', 'would not be', 'had not been'],
    correctIndex: 0,
    ruleOrMeaning: 'Type-3 Conditional: If + past perfect ("had verified") -> "would have + V3".',
  },
  {
    id: 'eng_g_6',
    mode: 'grammar',
    prompt: 'Choose the right preposition:',
    contextSentence: 'The new insurance policy complies ___ all updated IRDAI guidelines.',
    options: ['to', 'with', 'for', 'against'],
    correctIndex: 1,
    ruleOrMeaning: 'The verb "comply" is always followed by the preposition "with".',
  },
  {
    id: 'eng_g_7',
    mode: 'grammar',
    prompt: 'Correct the tense error:',
    contextSentence: 'She has been preparing for IBPS PO ___ two years.',
    options: ['since', 'from', 'for', 'during'],
    correctIndex: 2,
    ruleOrMeaning: 'Use "for" with a duration of time ("two years") and "since" with a starting point ("2024").',
  },

  // PHRASES & IDIOMS
  {
    id: 'eng_p_1',
    mode: 'phrases',
    prompt: 'What does the phrasal verb "BEAR OUT" mean?',
    contextSentence: 'Latest deposit data bears out the economist’s projection.',
    options: ['Confirm or support', 'Cancel abruptly', 'Delay until later', 'Reject firmly'],
    correctIndex: 0,
    ruleOrMeaning: '"Bear out" means to confirm the truth or accuracy of a claim.',
  },
  {
    id: 'eng_p_2',
    mode: 'phrases',
    prompt: 'Choose the exact meaning of "CALL OFF":',
    contextSentence: 'The committee decided to call off the unscheduled review meeting.',
    options: ['Telephone everyone', 'Cancel', 'Postpone indefinitely', 'Celebrate'],
    correctIndex: 1,
    ruleOrMeaning: '"Call off" means to cancel an event or planned activity.',
  },
  {
    id: 'eng_p_3',
    mode: 'phrases',
    prompt: 'What does the idiom "READ BETWEEN THE LINES" mean?',
    contextSentence: 'Investors must read between the lines of the monetary policy statement.',
    options: ['Skip boring paragraphs', 'Understand the hidden or implied meaning', 'Count the exact words', 'Memorize definitions'],
    correctIndex: 1,
    ruleOrMeaning: 'To infer an unstated or subtle meaning behind what is explicitly written.',
  },
  {
    id: 'eng_p_4',
    mode: 'phrases',
    prompt: 'Select the best meaning of "CUT CORNERS":',
    contextSentence: 'Regulators warned fintechs never to cut corners on cybersecurity checks.',
    options: ['Do something poorly to save time/money', 'Reduce office rent', 'Expand branch corners', 'Work overtime'],
    correctIndex: 0,
    ruleOrMeaning: '"Cut corners" means taking shortcuts that sacrifice quality or safety.',
  },
  {
    id: 'eng_p_5',
    mode: 'phrases',
    prompt: 'What does "TURN DOWN" mean in an exam passage?',
    contextSentence: 'The lender had to turn down the loan application due to missing collateral.',
    options: ['Approve immediately', 'Reject or refuse', 'Reduce volume', 'Review twice'],
    correctIndex: 1,
    ruleOrMeaning: '"Turn down" means to refuse or reject an offer or request.',
  },
  {
    id: 'eng_p_6',
    mode: 'phrases',
    prompt: 'Meaning of "WEATHER THE STORM":',
    contextSentence: 'Well-capitalized banks managed to weather the storm of global rate hikes.',
    options: ['Forecast rainfall', 'Survive a difficult situation safely', 'Close operations temporarily', 'Complain publicly'],
    correctIndex: 1,
    ruleOrMeaning: '"Weather the storm" means to endure and come through a crisis safely.',
  },
  {
    id: 'eng_p_7',
    mode: 'phrases',
    prompt: 'What does "PUT OFF" mean?',
    contextSentence: 'Never put off your revision until the final week before Prelims.',
    options: ['Extinguish', 'Postpone / delay', 'Wear quickly', 'Explain clearly'],
    correctIndex: 1,
    ruleOrMeaning: '"Put off" means to postpone or delay doing something.',
  },
  // ONE-WORD SUBSTITUTION
  {
    id: 'eng_ows_1',
    mode: 'vocab',
    prompt: 'One-Word Substitution: "One who is present everywhere at the same time"',
    contextSentence: 'Digital payment touchpoints have become virtually present everywhere across India.',
    options: ['Omniscient', 'Omnipresent', 'Omnipotent', 'Fastidious'],
    correctIndex: 1,
    ruleOrMeaning: 'Omnipresent means present everywhere; Omniscient = all-knowing; Omnipotent = all-powerful.',
  },
  {
    id: 'eng_ows_2',
    mode: 'vocab',
    prompt: 'One-Word Substitution: "A remedy for all diseases or difficulties"',
    contextSentence: 'Low interest rates alone cannot serve as a cure-all for structural unemployment.',
    options: ['Panacea', 'Placebo', 'Verbatim', 'Epitome'],
    correctIndex: 0,
    ruleOrMeaning: 'Panacea means a universal solution or cure-all for every difficulty.',
  },
  {
    id: 'eng_ows_3',
    mode: 'vocab',
    prompt: 'One-Word Substitution: "Speaking or writing using too many words than needed"',
    contextSentence: 'Exam precis summaries penalize unnecessarily wordy sentences.',
    options: ['Concise', 'Verbose', 'Laconic', 'Taciturn'],
    correctIndex: 1,
    ruleOrMeaning: 'Verbose means using more words than required; Laconic and Concise mean brief.',
  },
  // QUICK ERROR SPOTTING (CHOOSE FAULTY PHRASE)
  {
    id: 'eng_err_1',
    mode: 'grammar',
    prompt: 'Error Spotting — Choose the faulty phrase:',
    contextSentence: '(A) One of the newly recruited officers / (B) were asked to submit / (C) all original KYC documents / (D) before Friday.',
    options: [
      '(A) One of the newly recruited officers',
      '(B) were asked to submit',
      '(C) all original KYC documents',
      '(D) before Friday',
    ],
    correctIndex: 1,
    ruleOrMeaning: '"One of the + plural noun" takes a singular verb — replace "were asked" with "was asked".',
  },
  {
    id: 'eng_err_2',
    mode: 'grammar',
    prompt: 'Error Spotting — Choose the faulty phrase:',
    contextSentence: '(A) No sooner did the RBI announce / (B) the repo rate pause / (C) when bond yields dropped / (D) across tenors.',
    options: [
      '(A) No sooner did the RBI announce',
      '(B) the repo rate pause',
      '(C) when bond yields dropped',
      '(D) across tenors',
    ],
    correctIndex: 2,
    ruleOrMeaning: '"No sooner" always pairs with "than" (never "when") — write "than bond yields dropped".',
  },
  {
    id: 'eng_err_3',
    mode: 'grammar',
    prompt: 'Error Spotting — Choose the faulty phrase:',
    contextSentence: '(A) Despite of heavy rainfall, / (B) all regional rural bank branches / (C) remained open for / (D) pension disbursement.',
    options: [
      '(A) Despite of heavy rainfall,',
      '(B) all regional rural bank branches',
      '(C) remained open for',
      '(D) pension disbursement',
    ],
    correctIndex: 0,
    ruleOrMeaning: 'Never use "of" after "Despite" — use either "Despite heavy rainfall" or "In spite of heavy rainfall".',
  },
];

/**
 * Rotating Daily Words (3/day) + Phrases (2/day) bank for the Morning Study -> Night Recall Quiz loop
 */
export const DAILY_VOCAB_AND_PHRASES_BANK: DailyVocabItem[] = [
  // WORDS
  {
    id: 'dw_1',
    term: 'Resilient',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Able to recover quickly from shocks, downturns, or difficult conditions.',
    examExample: 'India’s banking sector remained resilient despite global market volatility.',
    memoryTip: 'Think of a spring bouncing back after pressure.',
    nightQuestion: 'Which sentence uses today’s word "Resilient" accurately?',
    nightOptions: [
      'Capital buffers kept the bank resilient during liquidity stress.',
      'He resilient the application form before noon.',
      'The ink was too resilient to read clearly.',
      'Resilient means completely unable to adapt.',
    ],
    nightCorrectIndex: 0,
  },
  {
    id: 'dw_2',
    term: 'Pragmatic',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Dealing with things sensibly and realistically based on practical results rather than theory.',
    examExample: 'The RBI governor praised a pragmatic approach to digital lending regulation.',
    memoryTip: 'PRAGmatic = PRACtical.',
    nightQuestion: 'What is the closest meaning of today’s word "Pragmatic"?',
    nightOptions: [
      'Impractical and dreamy',
      'Practical and realistic',
      'Aggressive and impulsive',
      'Secretive and hidden',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dw_3',
    term: 'Augment',
    kind: 'word',
    partOfSpeech: 'Verb',
    meaning: 'To make something greater by adding to it; to increase or expand.',
    examExample: 'Rural co-operative banks aim to augment credit flow to small farmers.',
    memoryTip: 'Augment = Add + Grow.',
    nightQuestion: 'Which word is an ANTONYM (opposite) of today’s word "Augment"?',
    nightOptions: ['Expand', 'Boost', 'Diminish', 'Supplement'],
    nightCorrectIndex: 2,
  },
  {
    id: 'dw_4',
    term: 'Ubiquitous',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Present, appearing, or found everywhere at the same time.',
    examExample: 'QR code payments have become ubiquitous across Indian retail stores.',
    memoryTip: 'Ubiq- = "you see it everywhere".',
    nightQuestion: 'If UPI is described as "Ubiquitous", what does that mean?',
    nightOptions: [
      'Available everywhere',
      'Restricted to metro cities',
      'Extremely expensive',
      'Outdated technology',
    ],
    nightCorrectIndex: 0,
  },
  {
    id: 'dw_5',
    term: 'Culminate',
    kind: 'word',
    partOfSpeech: 'Verb',
    meaning: 'To reach a climax or final point of highest development.',
    examExample: 'Months of disciplined mock analysis will culminate in your final selection.',
    memoryTip: 'Culminate = reach the summit/climax.',
    nightQuestion: 'Fill in the blank using today’s word: "The three-month audit will ___ in a board report."',
    nightOptions: ['Culminate', 'Evade', 'Deteriorate', 'Isolate'],
    nightCorrectIndex: 0,
  },
  {
    id: 'dw_6',
    term: 'Scrutiny',
    kind: 'word',
    partOfSpeech: 'Noun',
    meaning: 'Critical, thorough observation or close official examination.',
    examExample: 'High-value corporate loans undergo strict regulatory scrutiny.',
    memoryTip: 'Scrutiny = Inspect under a magnifying glass.',
    nightQuestion: 'What does "under close scrutiny" mean in banking news?',
    nightOptions: [
      'Ignored by officials',
      'Examined very carefully',
      'Approved automatically',
      'Delayed due to holidays',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dw_7',
    term: 'Ephemeral',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Lasting for a very short time.',
    examExample: 'Speculative stock rallies are often ephemeral without earnings growth.',
    memoryTip: 'Like a morning dew drop — gone quickly.',
    nightQuestion: 'Choose the closest synonym for today’s word "Ephemeral":',
    nightOptions: ['Everlasting', 'Short-lived', 'Massive', 'Mandatory'],
    nightCorrectIndex: 1,
  },
  {
    id: 'dw_8',
    term: 'Lucrative',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Producing a great deal of profit or high financial return.',
    examExample: 'Wealth management has become a lucrative fee-income segment for insurers.',
    memoryTip: 'LUCK-rative = profitable.',
    nightQuestion: 'Which sector would an analyst call "Lucrative"?',
    nightOptions: [
      'One generating strong profits',
      'One facing heavy losses',
      'One with zero revenue',
      'One under liquidation',
    ],
    nightCorrectIndex: 0,
  },
  {
    id: 'dw_9',
    term: 'Exacerbate',
    kind: 'word',
    partOfSpeech: 'Verb',
    meaning: 'To make a problem, bad situation, or negative feeling worse.',
    examExample: 'Unchecked fiscal deficits can exacerbate inflationary pressures.',
    memoryTip: 'Ex-acer-bate = Extra bitter / worse.',
    nightQuestion: 'What does "Exacerbate" mean?',
    nightOptions: ['Calm down', 'Make worse', 'Solve permanently', 'Measure accurately'],
    nightCorrectIndex: 1,
  },
  {
    id: 'dw_10',
    term: 'Meticulous',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Showing great attention to detail; very careful and precise.',
    examExample: 'Clearing NICL AO requires meticulous revision of insurance principles.',
    memoryTip: 'Every minute detail checked.',
    nightQuestion: 'A "Meticulous" aspirant is someone who:',
    nightOptions: [
      'Guesses randomly in Prelims',
      'Checks every detail carefully',
      'Skips mock analysis',
      'Studies only headlines',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dw_11',
    term: 'Disparity',
    kind: 'word',
    partOfSpeech: 'Noun',
    meaning: 'A great difference or inequality between two things.',
    examExample: 'Digital banking is helping bridge the credit disparity between urban and rural areas.',
    memoryTip: 'Dis-parity = Not equal / lack of parity.',
    nightQuestion: 'What is the opposite of "Disparity"?',
    nightOptions: ['Equality', 'Gap', 'Imbalance', 'Contrast'],
    nightCorrectIndex: 0,
  },
  {
    id: 'dw_12',
    term: 'Tangible',
    kind: 'word',
    partOfSpeech: 'Adjective',
    meaning: 'Perceptible by touch; clear and definite enough to be measured or seen.',
    examExample: 'Daily speed drills produced tangible improvements in her Quant attempts.',
    memoryTip: 'Tangible = Touchable / concrete.',
    nightQuestion: 'Choose the meaning of "Tangible results":',
    nightOptions: [
      'Measurable, real results',
      'Imaginary promises',
      'Hidden failures',
      'Unverified rumors',
    ],
    nightCorrectIndex: 0,
  },

  // PHRASES & IDIOMS
  {
    id: 'dp_1',
    term: 'A Blessing in Disguise',
    kind: 'phrase',
    partOfSpeech: 'Idiom',
    meaning: 'Something that seems bad or unlucky at first, but results in something good later.',
    examExample: 'Missing one easy mock cutoff was a blessing in disguise because it fixed his accuracy.',
    memoryTip: 'Hidden benefit inside an initial setback.',
    nightQuestion: 'In today’s Night Check, what does "A blessing in disguise" mean?',
    nightOptions: [
      'An unexpected misfortune with no benefit',
      'An apparent setback that turns out beneficial',
      'A secret financial loan',
      'A formal award ceremony',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dp_2',
    term: 'Bring About',
    kind: 'phrase',
    partOfSpeech: 'Phrasal Verb',
    meaning: 'To cause something to happen; to make a change occur.',
    examExample: 'Account Aggregator frameworks aim to bring about faster MSME credit access.',
    memoryTip: 'Bring + About = Cause to happen.',
    nightQuestion: 'Choose the right meaning for today’s phrasal verb "Bring about":',
    nightOptions: ['Cause to happen', 'Cancel a plan', 'Withdraw funds', 'Ignore feedback'],
    nightCorrectIndex: 0,
  },
  {
    id: 'dp_3',
    term: 'Hold Water',
    kind: 'phrase',
    partOfSpeech: 'Idiom',
    meaning: 'To appear valid, sound, or reasonable when closely examined (usually in "doesn’t hold water").',
    examExample: 'The borrower’s excuse for late repayment did not hold water during verification.',
    memoryTip: 'A good bucket holds water without leaking; a good argument holds up.',
    nightQuestion: 'If an argument "does not hold water", it is:',
    nightOptions: [
      'Logical and convincing',
      'Unconvincing or flawed',
      'Related to irrigation',
      'Approved unanimously',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dp_4',
    term: 'Iron Out',
    kind: 'phrase',
    partOfSpeech: 'Phrasal Verb',
    meaning: 'To resolve minor difficulties, wrinkles, or disagreements smoothly.',
    examExample: 'NPCI and partner banks worked to iron out settlement glitches before launch.',
    memoryTip: 'Ironing wrinkles out of a shirt -> smoothing out issues.',
    nightQuestion: 'What does "iron out the differences" mean?',
    nightOptions: [
      'Escalate an argument',
      'Resolve minor problems smoothly',
      'Postpone talks forever',
      'Calculate metal prices',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dp_5',
    term: 'By Leaps and Bounds',
    kind: 'phrase',
    partOfSpeech: 'Idiom',
    meaning: 'Very rapidly; with remarkably fast progress.',
    examExample: 'Fintech adoption in India grew by leaps and bounds over the past five years.',
    memoryTip: 'Jumping forward in huge strides.',
    nightQuestion: 'If preparation improves "by leaps and bounds", it improves:',
    nightOptions: ['Very slowly', 'Very rapidly', 'Only on weekends', 'With heavy errors'],
    nightCorrectIndex: 1,
  },
  {
    id: 'dp_6',
    term: 'Fall Short Of',
    kind: 'phrase',
    partOfSpeech: 'Phrasal Verb',
    meaning: 'To fail to reach an expected target, amount, or standard.',
    examExample: 'Tax collections fell slightly short of the revised quarterly estimate.',
    memoryTip: 'Stop just before the finish line.',
    nightQuestion: 'Choose the correct usage of "Fall short of":',
    nightOptions: [
      'Exports fell short of the $450B target.',
      'She fell short of sleeping early.',
      'The train fell short of tickets inside.',
      'Falling short of means exceeding targets.',
    ],
    nightCorrectIndex: 0,
  },
  {
    id: 'dp_7',
    term: 'In the Pipeline',
    kind: 'phrase',
    partOfSpeech: 'Idiom',
    meaning: 'Currently being planned, prepared, or developed for future release.',
    examExample: 'Several green-bond guidelines are currently in the pipeline at SEBI.',
    memoryTip: 'Already flowing toward delivery.',
    nightQuestion: 'What does "Two new RBI circulars are in the pipeline" mean?',
    nightOptions: [
      'They were scrapped last year',
      'They are in preparation/coming soon',
      'They apply only to oil companies',
      'They were leaked illegally',
    ],
    nightCorrectIndex: 1,
  },
  {
    id: 'dp_8',
    term: 'Account For',
    kind: 'phrase',
    partOfSpeech: 'Phrasal Verb',
    meaning: 'To form a particular portion of a total, OR to explain the reason for something.',
    examExample: 'Retail loans now account for nearly 32% of the bank’s domestic advances.',
    memoryTip: 'Either "explain why" or "make up X%".',
    nightQuestion: 'In "Agriculture accounts for 18% of GVA", what does "accounts for" mean?',
    nightOptions: ['Contributes / makes up', 'Borrows from', 'Audits annually', 'Opposes'],
    nightCorrectIndex: 0,
  },
];

/**
 * Deterministically picks 3 Daily Words + 2 Daily Phrases for any YYYY-MM-DD date.
 */
export function getDailyWordsAndPhrasesForDate(dateStr: string): DailyVocabItem[] {
  const words = DAILY_VOCAB_AND_PHRASES_BANK.filter((i) => i.kind === 'word');
  const phrases = DAILY_VOCAB_AND_PHRASES_BANK.filter((i) => i.kind === 'phrase');

  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) {
    seed = (seed * 31 + dateStr.charCodeAt(i)) % 100000;
  }

  const pickedWords: DailyVocabItem[] = [];
  for (let i = 0; i < 3; i++) {
    pickedWords.push(words[(seed + i * 3) % words.length]);
  }

  const pickedPhrases: DailyVocabItem[] = [];
  for (let i = 0; i < 2; i++) {
    pickedPhrases.push(phrases[(seed + i * 2) % phrases.length]);
  }

  return [...pickedWords, ...pickedPhrases];
}
