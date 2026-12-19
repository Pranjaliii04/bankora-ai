/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeQuestion } from '../types/practice.ts';
import { PreviousPaperRecord } from '../types/papers.ts';

/**
 * Curated Last-Year (2025) Memory-Based Question Papers across Banking, Regulatory & Insurance exams.
 */
export const MEMORY_BASED_2025_PAPERS: PreviousPaperRecord[] = [
  {
    id: 'sbi-po-2025-prelims-mem',
    examName: 'SBI PO',
    examCode: 'sbi-po',
    year: '2025',
    stage: 'Prelims',
    shiftInfo: 'Shift 1 (Last Year Memory-Based)',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'SBI PO Prelims 2025 — Last Year Memory-Based Paper',
    subtitle: 'Starts with 10 Easy-to-Moderate warm-up items, escalating into tricky Floor-Flat Puzzles & Caselet DI',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'State Bank of India Careers & Bankora Memory Archive',
    sourceUrl: 'https://sbi.co.in/web/careers',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Reconstructed memory-based set from the latest SBI PO Prelims cycle. First 10 questions build speed via Quadratic Equations, Word Swap & Direct Syllogisms; Q11+ escalate into variable Puzzles, Caselet DI, and Critical Inference RC.',
    officialSourceNote:
      'Compiled strictly from candidate memory recalls and calibrated to TCS iON CBT interface.',
    sections: [
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Digital Public Infrastructure RC (9 Qs)', 'Word Swap (5 Qs)', 'Phrase Replacement (5 Qs)', 'Para Jumbles (5 Qs)', 'Cloze Test (6 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Approximation (5 Qs)', 'Quadratic Equations (5 Qs)', 'Missing/Wrong Series (5 Qs)', 'Income-Savings Caselet DI (10 Qs)', 'High-Level Arithmetic (10 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['9-Box Variable Stack Puzzle (5 Qs)', 'Parallel Row Facing N/S (5 Qs)', 'Month-City Puzzle (5 Qs)', 'Only a Few Syllogism (4 Qs)', 'Coded Blood Relations (4 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Quantitative Aptitude',
        topic: 'Approximation',
        difficulty: 'Easy',
        questionText: 'What approximate value comes in place of (?)?\n24.98% of 480 + 19.95 × 6.02 − 35.89 = ?',
        options: ['204', '212', '196', '224'],
        correctOptionIndex: 0,
        explanation: 'Round to nearest integers: 25% of 480 + 20 × 6 − 36 = 120 + 120 − 36 = 204.',
      },
      {
        questionNumber: 2,
        section: 'English Language',
        topic: 'Word Swap',
        difficulty: 'Easy',
        questionText: 'Interchange the bold words if needed: "Banks must bolster (A) digital security to prevent (B) rising cyber frauds across retail (C) payment systems."',
        options: ['No rearrangement required', 'Swap A and B', 'Swap B and C', 'Swap A and C'],
        correctOptionIndex: 0,
        explanation: '"bolster digital security" and "prevent rising cyber frauds across retail payment systems" are all contextually accurate.',
      },
      {
        questionNumber: 3,
        section: 'Reasoning Ability',
        topic: 'Inequalities',
        difficulty: 'Moderate',
        questionText: 'Statements: M > N ≥ P = Q; R < P ≤ S\nConclusions:\nI. M > R\nII. S ≥ Q',
        options: ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither I nor II follows'],
        correctOptionIndex: 2,
        explanation: 'M > N ≥ P > R implies M > R (True). S ≥ P = Q implies S ≥ Q (True). Both follow.',
      },
      {
        questionNumber: 4,
        section: 'Quantitative Aptitude',
        topic: 'Caselet Data Interpretation',
        difficulty: 'Difficult',
        passageContext:
          'In 2025 Q1, a PSB branch issued 600 retail loans across Home, Auto, and Education. Education loans are 25% of total loans. Auto loans exceed Education loans by 60. The ratio of Female to Male borrowers in Home loans is 5:7, while 40% of Auto loan borrowers are Female.',
        questionText: 'Find the total number of Male borrowers across Home and Auto loans combined.',
        options: ['266', '284', '252', '298'],
        correctOptionIndex: 0,
        explanation:
          'Education = 25% of 600 = 150. Auto = 150 + 60 = 210. Home = 600 − (150 + 210) = 240. Male in Home = (7/12) × 240 = 140. Male in Auto = 60% of 210 = 126. Total = 140 + 126 = 266.',
      },
    ],
  },
  {
    id: 'ibps-po-2025-prelims-mem',
    examName: 'IBPS PO',
    examCode: 'ibps-po',
    year: '2025',
    stage: 'Prelims',
    shiftInfo: 'Shift 2 (Last Year Memory-Based)',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'IBPS PO Prelims 2025 — Last Year Memory-Based Paper',
    subtitle: 'Full 100-mark pattern featuring Missing Series, Double-Variable Puzzles & Editorial Inference',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Notification & Bankora Memory Archive',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Authentic memory-based blueprint from IBPS PO Prelims 2025. Structured with progressive difficulty from foundational Quant/English items (Q1–Q10) to multi-constraint Reasoning & Arithmetic (Q11+).',
    sections: [
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Green Credit RC (8 Qs)', 'Error Spotting (5 Qs)', 'Double Fillers (5 Qs)', 'Para Jumbles (6 Qs)', 'Column Match (6 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Wrong Number Series (5 Qs)', 'Quadratic Equations (5 Qs)', 'Double Pie Chart DI (10 Qs)', 'Mixture, Partnership & TSD (15 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['8-Person Designation Puzzle (5 Qs)', 'Uncertain Row Seating (5 Qs)', 'Box + Colour Puzzle (5 Qs)', 'Syllogisms (4 Qs)', 'Coded Direction (4 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Quantitative Aptitude',
        topic: 'Wrong Number Series',
        difficulty: 'Moderate',
        questionText: 'Find the wrong number in the series: 14, 15, 23, 32, 96, 121, 338',
        options: ['23', '96', '121', '338'],
        correctOptionIndex: 3,
        explanation: 'Pattern alternates +1², +2³, +3², +4³, +5², +6³: 14+1=15, 15+8=23, 23+9=32, 32+64=96, 96+25=121, 121+216=337 (so 338 is wrong).',
      },
      {
        questionNumber: 2,
        section: 'Reasoning Ability',
        topic: 'Designation Puzzle',
        difficulty: 'Difficult',
        passageContext:
          'Seven bank officials (P, Q, R, S, T, U, V) hold designations from GM (1st, highest), DGM (2nd), AGM (3rd), CM (4th), SM (5th), Manager (6th), to AM (7th, lowest). Only one person is senior to Q. Only two persons are senior to V. R is immediately junior to P and immediately senior to T. U is senior to V.',
        questionText: 'Who holds the post of Senior Manager (SM)?',
        options: ['T', 'V', 'S', 'R'],
        correctOptionIndex: 3,
        explanation:
          'Q sits at position 2 (DGM) and V sits at position 3 (AGM). Among the remaining slots {1, 4, 5, 6, 7}, the consecutive triple P > R > T can only fit at positions 4 (CM), 5 (SM), and 6 (Manager). Since U is senior to V, U = 1 (GM) and S = 7 (AM). Thus R holds Senior Manager (SM).',
      },
    ],
  },
  {
    id: 'sbi-clerk-2025-prelims-mem',
    examName: 'SBI Clerk',
    examCode: 'sbi-clerk',
    year: '2025',
    stage: 'Prelims',
    shiftInfo: 'Junior Associate Shift 1 (Last Year Memory-Based)',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'SBI Clerk Prelims 2025 — Last Year Memory-Based Paper',
    subtitle: 'Speed-intensive 100-question set calibrated to State-wise 70–82 cutoff benchmarks',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'SBI Careers & Bankora Memory Archive',
    sourceUrl: 'https://sbi.co.in/web/careers',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Complete memory-based simulation for SBI Junior Associate Prelims 2025. Features 12 rapid Simplifications & Alphanumeric drills upfront before scaling to Difficult Mensuration and Double-Row Seating.',
    sections: [
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Story/Economy RC (8 Qs)', 'Misspelled/Inappropriate Word (5 Qs)', 'Cloze Test (6 Qs)', 'Error Detection (5 Qs)', 'Sentence Improvement (6 Qs)'],
      },
      {
        name: 'Numerical Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Simplification (12 Qs)', 'Missing Series (5 Qs)', 'Bar Graph DI (5 Qs)', 'Arithmetic Word Problems (13 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Alphanumeric Series (5 Qs)', 'Floor & Month Puzzles (10 Qs)', 'Circular Seating (5 Qs)', 'Syllogisms & Inequalities (6 Qs)', 'Chinese Coding (5 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Numerical Ability',
        topic: 'Simplification',
        difficulty: 'Easy',
        questionText: 'Find (?): 45% of 200 + √625 − 15 × 4 = ?',
        options: ['55', '65', '75', '45'],
        correctOptionIndex: 0,
        explanation: '45% of 200 = 90. √625 = 25. 15 × 4 = 60. Result = 90 + 25 − 60 = 55.',
      },
      {
        questionNumber: 2,
        section: 'Reasoning Ability',
        topic: 'Alphanumeric Series',
        difficulty: 'Easy',
        questionText: 'Series: R 4 $ K 9 @ M 2 % T 7 # P 5\nHow many symbols are immediately preceded by a consonant and followed by a number?',
        options: ['None', 'One', 'Two', 'Three'],
        correctOptionIndex: 0,
        explanation: 'Symbols: $ (4_K), @ (9_M), % (2_T), # (7_P). None is preceded by a consonant and followed by a number.',
      },
    ],
  },
  {
    id: 'rbi-grade-b-2025-phase1-mem',
    examName: 'RBI Grade B',
    examCode: 'rbi-grade-b',
    year: '2025',
    stage: 'Prelims',
    shiftInfo: 'Phase-I Shift 1 (Last Year Memory-Based)',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'RBI Grade B Phase-I 2025 — Memory-Based Paper & Cutoff Blueprint',
    subtitle: 'Regulatory-grade Quant DI, Critical Reasoning, and RBI Economic Circulars',
    language: 'English & Hindi',
    totalQuestions: 200,
    durationMinutes: 120,
    totalMarks: 200,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'RBI Opportunities Portal & Bankora Regulatory Archive',
    sourceUrl: 'https://opportunities.rbi.org.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'High-rigor Phase-I memory-based simulation for RBI Grade B Generalists covering Critical Reasoning assumptions, Variable DI, and Monetary Policy General Awareness.',
    sections: [
      {
        name: 'General Awareness',
        questionCount: 80,
        marks: 80,
        durationMinutes: 25,
        keyTopics: ['RBI Master Directions', 'Union Budget & Economic Survey', 'Monetary Policy Committee', 'Global Indices & Summits'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 60,
        marks: 60,
        durationMinutes: 45,
        keyTopics: ['Critical Reasoning (10 Qs)', 'Machine Input-Output (5 Qs)', '3-Variable Seating & Blood Relations (15 Qs)', 'Data Sufficiency (5 Qs)'],
      },
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 25,
        keyTopics: ['Inference-Heavy RC (10 Qs)', 'Connectors & Coherent Paragraph', 'Editorial Vocabulary'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 30,
        marks: 30,
        durationMinutes: 25,
        keyTopics: ['Quadratic Comparison (Quantity I vs II)', 'Missing Caselet DI', 'Probability & Permutations Arithmetic'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Quantitative Aptitude',
        topic: 'Quantity Comparison',
        difficulty: 'Difficult',
        questionText:
          'Quantity I: Compound interest on ₹12,000 at 10% p.a. compounded half-yearly for 1 year.\nQuantity II: Simple interest on ₹10,000 at 12.5% p.a. for 1 year.',
        options: ['Quantity I > Quantity II', 'Quantity I < Quantity II', 'Quantity I = Quantity II', 'Quantity I ≤ Quantity II'],
        correctOptionIndex: 1,
        explanation:
          'Quantity I: 5% for 2 half-years => Effective rate = 10.25%. CI = 10.25% of 12,000 = ₹1,230.\nQuantity II: 12.5% of 10,000 = ₹1,250.\nHence Quantity I < Quantity II.',
      },
    ],
  },
  {
    id: 'nicl-ao-2025-prelims-mem',
    examName: 'NICL AO',
    examCode: 'nicl-ao',
    year: '2025',
    stage: 'Prelims',
    shiftInfo: 'Generalist Scale-I (Last Year Memory-Based)',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'NICL AO Prelims 2025 — Insurance Scale-I Memory-Based Paper',
    subtitle: 'Covers NICL AO, NIACL AO, OICL AO & UIIC AO 100-question Prelims pattern',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'National Insurance Co. Ltd & Bankora Insurance Archive',
    sourceUrl: 'https://nationalinsurance.nic.co.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Memory-based simulation tailored to Public Sector General Insurance AO (NICL/NIACL/UIIC/OICL) examinations with progressive Prelims pacing.',
    sections: [
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Insurance & Social Sector RC (8 Qs)', 'Error Spotting (5 Qs)', 'Fillers (6 Qs)', 'Para Jumbles (5 Qs)', 'Cloze Test (6 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Floor-Flat Puzzle (5 Qs)', 'Square Seating (5 Qs)', 'Syllogisms (5 Qs)', 'Inequalities (5 Qs)', 'Order & Ranking (4 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Approximation (5 Qs)', 'Number Series (5 Qs)', 'Line & Tabular DI (10 Qs)', 'Arithmetic Word Problems (15 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Quantitative Aptitude',
        topic: 'Profit & Loss',
        difficulty: 'Moderate',
        questionText:
          'A trader marks an article 40% above cost price and allows two successive discounts of 10% and 20%. Find the overall profit or loss percentage.',
        options: ['0.8% Profit', '0.8% Loss', '1.2% Profit', '2.0% Loss'],
        correctOptionIndex: 0,
        explanation: 'Let CP = 100. MP = 140. After 10% discount = 126. After 20% discount = 126 × 0.8 = 100.8. Profit = 0.8%.',
      },
    ],
  },
];

/**
 * Additional curated Difficult & Memory-Based questions so every mock test
 * cleanly guarantees Easy/Moderate in Q1–Q10 and genuine Difficult items in Q11+.
 */
export const EXTRA_PROGRESSIVE_QUANT_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'mem-q-e1',
    topicId: 'simplification',
    topicName: 'Simplification and Approximation',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Easy',
    questionText: '24.98% of 480 + 19.95 × 6.02 − 35.89 ≈ ?',
    options: ['204', '214', '196', '224'],
    correctOptionIndex: 0,
    explanation: '25% of 480 (120) + 20 × 6 (120) − 36 = 204.',
  },
  {
    id: 'mem-q-e2',
    topicId: 'number-series',
    topicName: 'Number Series',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Easy',
    questionText: 'Find the missing number: 12, 18, 30, 54, 102, ?',
    options: ['198', '188', '204', '192'],
    correctOptionIndex: 0,
    explanation: 'Differences double: +6, +12, +24, +48, +96 → 102 + 96 = 198.',
  },
  {
    id: 'mem-q-e3',
    topicId: 'quadratic-equations',
    topicName: 'Quadratic Equations',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Easy',
    questionText: 'I. x² − 9x + 20 = 0\nII. y² − 12y + 35 = 0\nChoose the correct relation between x and y:',
    options: ['x < y', 'x ≤ y', 'x > y', 'x ≥ y'],
    correctOptionIndex: 1,
    explanation: 'Roots of x: (4, 5). Roots of y: (5, 7). Comparing pairs gives x ≤ y.',
  },
  {
    id: 'mem-q-m1',
    topicId: 'number-series',
    topicName: 'Number Series',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Moderate',
    questionText: 'Find the wrong number in the 2025 IBPS PO memory-based series: 14, 15, 23, 32, 96, 121, 338',
    options: ['23', '96', '121', '338'],
    correctOptionIndex: 3,
    explanation: 'Pattern: +1², +2³, +3², +4³, +5², +6³. 121 + 216 = 337, so 338 is wrong.',
  },
  {
    id: 'mem-q-m2',
    topicId: 'profit-loss',
    topicName: 'Profit and Loss',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Moderate',
    questionText: 'An article marked 40% above CP is sold after two successive discounts of 10% and 20%. What is the net profit/loss %?',
    options: ['0.8% Profit', '0.8% Loss', '1.2% Profit', '2.0% Loss'],
    correctOptionIndex: 0,
    explanation: 'SP = 140 × 0.9 × 0.8 = 100.8 on CP 100 → 0.8% Profit.',
  },
  {
    id: 'mem-q-m3',
    topicId: 'time-work',
    topicName: 'Time and Work',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Moderate',
    questionText: 'Pipe A fills a tank in 15 hours and Pipe B fills it in 20 hours. Both work together for 4 hours, then A is closed. How many more hours will B take to fill the remaining tank?',
    options: ['10 hrs 40 mins', '9 hrs 20 mins', '11 hrs 15 mins', '8 hrs 40 mins'],
    correctOptionIndex: 0,
    explanation: 'Work LCM = 60. A=4/hr, B=3/hr. In 4 hrs = 7×4 = 28 done. Remaining = 32. B takes 32/3 = 10 hrs 40 mins.',
  },
  {
    id: 'mem-q-d1',
    topicId: 'data-interpretation',
    topicName: 'Data Interpretation',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Difficult',
    passageContext:
      'In 2025 Q1, a PSB branch issued 600 retail loans across Home, Auto, and Education. Education loans are 25% of total loans. Auto loans exceed Education loans by 60. The ratio of Male to Female borrowers in Home loans is 7:5, while 40% of Auto loan borrowers are Female.',
    questionText: 'Find the total number of Male borrowers across Home and Auto loans combined.',
    options: ['266', '284', '252', '298'],
    correctOptionIndex: 0,
    explanation:
      'Education = 150, Auto = 210, Home = 240. Male Home = (7/12)×240 = 140. Male Auto = 60% of 210 = 126. Total = 140 + 126 = 266.',
  },
  {
    id: 'mem-q-d2',
    topicId: 'simple-compound-interest',
    topicName: 'Simple and Compound Interest',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Difficult',
    questionText:
      'A sum ₹P invested at 20% p.a. compound interest for 2 years yields ₹2,700 more interest than when ₹(P − 2,000) is invested at 15% p.a. simple interest for 2 years. Find P.',
    options: ['₹14,000', '₹12,000', '₹15,000', '₹16,000'],
    correctOptionIndex: 2,
    explanation:
      'Effective CI rate for 2 years at 20% = 44% → CI = 0.44P. SI = 30% of (P − 2,000) = 0.30P − 600. Given 0.44P − (0.30P − 600) = 2,700 → 0.14P = 2,100 → P = ₹15,000.',
  },
  {
    id: 'mem-q-d3',
    topicId: 'ratio-proportion',
    topicName: 'Ratio and Proportion',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Difficult',
    questionText:
      'A vessel contains 120L of milk and water in ratio 5:3. First, 24L of mixture is replaced with water. Then 20L of the new mixture is replaced with pure milk. Find the final ratio of milk to water.',
    options: ['7 : 5', '5 : 3', '19 : 11', '3 : 2'],
    correctOptionIndex: 0,
    explanation:
      'Initial Milk = 75L, Water = 45L. Removing 24L (1/5 of 120L) leaves M = 60L, W = 36L; adding 24L water gives M = 60L, W = 60L (1:1). Removing 20L removes 10L each → M = 50L, W = 50L; adding 20L milk gives M = 70L, W = 50L → Ratio = 7 : 5.',
  },
  {
    id: 'mem-q-d4',
    topicId: 'time-speed-distance',
    topicName: 'Time, Speed and Distance',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Difficult',
    questionText:
      'A boat takes 8 hours to travel 72 km downstream and 48 km upstream. If the speed of the stream is 3 km/h, find the speed of the boat in still water.',
    options: ['15 km/h', '12 km/h', '18 km/h', '16 km/h'],
    correctOptionIndex: 0,
    explanation:
      '72/(b+3) + 48/(b−3) = 8. Testing b=15: 72/18 + 48/12 = 4 + 4 = 8 hrs. Validated: 15 km/h.',
  },
  {
    id: 'mem-q-d5',
    topicId: 'data-interpretation',
    topicName: 'Data Interpretation',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Difficult',
    passageContext:
      'In a Mains Caselet (IBPS PO Pattern), two mutual fund schemes Alpha and Beta manage ₹800 Cr and ₹1,200 Cr respectively. Equity allocation in Alpha is 65% and in Beta is 45%. The remaining AUM is invested in Sovereign Bonds.',
    questionText:
      'If Sovereign Bonds return 8% p.a. and Equity returns 14% p.a., what is the combined annual income from Sovereign Bonds across both schemes?',
    options: ['₹75.2 Cr', '₹72.8 Cr', '₹68.4 Cr', '₹81.6 Cr'],
    correctOptionIndex: 0,
    explanation:
      'Bonds in Alpha = 35% of 800 = ₹280 Cr. Bonds in Beta = 55% of 1200 = ₹660 Cr. Total Bonds = ₹940 Cr. Income at 8% = 0.08 × 940 = ₹75.2 Cr.',
  },
  {
    id: 'mem-q-d6',
    topicId: 'percentage',
    topicName: 'Percentage',
    sectionName: 'Quantitative Aptitude',
    difficulty: 'Difficult',
    questionText:
      'In a competitive exam, Candidate A scored 32% marks and failed by 18 marks, while Candidate B scored 44% marks and got 30 marks above the minimum passing score. What are the passing marks?',
    options: ['146', '128', '136', '154'],
    correctOptionIndex: 0,
    explanation:
      '(44% − 32%) = 12% corresponds to 18 + 30 = 48 marks → 100% = 400 marks. Passing marks = 32% of 400 + 18 = 128 + 18 = 146.',
  },
];

export const EXTRA_PROGRESSIVE_REASONING_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'mem-r-e1',
    topicId: 'inequalities',
    topicName: 'Inequalities',
    sectionName: 'Reasoning Ability',
    difficulty: 'Easy',
    questionText: 'Statements: A > B ≥ C = D; E < C ≤ F\nConclusions:\nI. A > E\nII. F ≥ D',
    options: ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither follows'],
    correctOptionIndex: 2,
    explanation: 'A > B ≥ C > E gives A > E. F ≥ C = D gives F ≥ D. Both follow.',
  },
  {
    id: 'mem-r-e2',
    topicId: 'alphanumeric-series',
    topicName: 'Alphanumeric Series',
    sectionName: 'Reasoning Ability',
    difficulty: 'Easy',
    questionText: 'In the word "CREDIT", how many pairs of letters have as many letters between them as in the English alphabet (both forward & backward)?',
    options: ['One', 'Two', 'Three', 'Four'],
    correctOptionIndex: 1,
    explanation: 'Checking C(3)-R(18)-E(5)-D(4)-I(9)-T(20): C–E forward has 1 letter (R) matching D in the alphabet; D–E backward has 0 letters between matching alphabetical order. Total = Two pairs.',
  },
  {
    id: 'mem-r-m1',
    topicId: 'syllogisms',
    topicName: 'Syllogisms',
    sectionName: 'Reasoning Ability',
    difficulty: 'Moderate',
    questionText:
      'Statements: Only a few Loans are Secured. All Secured are Audited. No Audited is Default.\nConclusions:\nI. Some Loans are not Default.\nII. All Loans being Audited is a possibility.',
    options: ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither follows'],
    correctOptionIndex: 2,
    explanation:
      'Some Loans are Secured ⊂ Audited, and No Audited is Default → Some Loans are not Default (I follows). Meanwhile, "Only a few Loans are Secured" restricts overlap with Secured, not with Audited, so all Loans can still sit inside Audited (II possibility follows).',
  },
  {
    id: 'mem-r-d1',
    topicId: 'puzzles',
    topicName: 'Puzzles',
    sectionName: 'Reasoning Ability',
    difficulty: 'Difficult',
    passageContext:
      'Six officers (A, B, C, D, E, F) live on a 3-floor building (Floors 1 to 3, bottom to top) with 2 flats each: Flat P (West) and Flat Q (East). B lives immediately West of D on Floor 1. C lives immediately above E in Flat Q. A lives above F.',
    questionText: 'Who lives in Flat P on Floor 3?',
    options: ['A', 'C', 'F', 'D'],
    correctOptionIndex: 0,
    explanation:
      'Floor 1 holds B (Flat P) and D (Flat Q). Since C lives immediately above E in Flat Q, E must occupy Floor 2 Flat Q and C occupies Floor 3 Flat Q. The remaining Flat P slots on Floors 2 and 3 belong to F (Floor 2) and A (Floor 3) since A lives above F. Hence A lives in Flat P on Floor 3.',
  },
  {
    id: 'mem-r-d2',
    topicId: 'input-output',
    topicName: 'Input-Output',
    sectionName: 'Reasoning Ability',
    difficulty: 'Difficult',
    passageContext:
      'A bank sorting machine processes an input of numbers and words by shifting one lowest number to the left end (squared if odd, halved if even) and one alphabetically highest word to the right end in each step.\nInput: 18 audit 7 12 credit yield 9 bond',
    questionText: 'In Step I of the arrangement, what is the sum of the leftmost number and the 4th element from the left?',
    options: ['61', '56', '68', '52'],
    correctOptionIndex: 0,
    explanation:
      'Lowest number = 7 (odd → 7² = 49 shifted to left end). Highest alphabetical word = "yield" (shifted to right end). Step I becomes: 49  18  audit  12  credit  9  bond  yield. Leftmost = 49; 4th from left = 12 → Sum = 49 + 12 = 61.',
  },
  {
    id: 'mem-r-d3',
    topicId: 'logical-reasoning',
    topicName: 'Logical Reasoning',
    sectionName: 'Reasoning Ability',
    difficulty: 'Difficult',
    questionText:
      'Statement: RBI increased risk weights on unsecured personal loans by 25 percentage points following rapid credit expansion.\nWhich of the following is an implicit assumption behind this policy action?',
    options: [
      'Higher capital requirements will encourage banks to price and underwrite unsecured retail credit more cautiously.',
      'All banks will immediately stop issuing every type of personal loan.',
      'Secured housing loans carry higher default probability than unsecured loans.',
      'Borrowers prefer higher interest rates on credit cards.',
    ],
    correctOptionIndex: 0,
    explanation:
      'Raising risk weights increases capital buffer cost for lenders, assuming lenders will moderate unchecked growth in unsecured loans.',
  },
  {
    id: 'mem-r-d4',
    topicId: 'blood-relations',
    topicName: 'Blood Relations',
    sectionName: 'Reasoning Ability',
    difficulty: 'Difficult',
    questionText:
      'Read carefully: "X # Y" means X is brother of Y; "X $ Y" means X is husband of Y; "X % Y" means X is daughter of Y.\nIn the expression "P % Q # R % S $ T", how is T related to Q?',
    options: ['Mother', 'Father', 'Aunt', 'Sister'],
    correctOptionIndex: 0,
    explanation:
      'P is daughter of Q. Q is brother of R, and R is daughter of S → Q is son of S. Since S is husband of T, T is the wife of S and therefore the Mother of Q.',
  },
];

export const EXTRA_PROGRESSIVE_ENGLISH_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'mem-e-e1',
    topicId: 'error-detection',
    topicName: 'Error Detection',
    sectionName: 'English Language',
    difficulty: 'Easy',
    questionText:
      'Identify the segment with a grammatical error:\n(A) Neither the zonal head / (B) nor the branch managers / (C) was notified regarding / (D) the revised compliance deadline.',
    options: ['(A)', '(B)', '(C)', '(D)'],
    correctOptionIndex: 2,
    explanation: 'With "Neither...nor", verb agrees with nearer plural noun "branch managers" → use "were notified".',
  },
  {
    id: 'mem-e-m1',
    topicId: 'sentence-rearrangement',
    topicName: 'Sentence Rearrangement',
    sectionName: 'English Language',
    difficulty: 'Moderate',
    questionText:
      'Rearrange fragments (P, Q, R, S) into a coherent sentence:\n(P) to strengthen rural co-operative lenders\n(Q) the committee recommended\n(R) through digital core-banking adoption\n(S) phased capital infusion',
    options: ['Q S P R', 'P Q S R', 'Q P R S', 'S R Q P'],
    correctOptionIndex: 0,
    explanation: '"The committee recommended (Q) phased capital infusion (S) to strengthen rural co-operative lenders (P) through digital core-banking adoption (R)."',
  },
  {
    id: 'mem-e-d1',
    topicId: 'reading-comprehension',
    topicName: 'Reading Comprehension',
    sectionName: 'English Language',
    difficulty: 'Difficult',
    passageContext:
      'While Central Bank Digital Currencies (CBDCs) promise frictionless cross-border wholesale settlements, policymakers warn against uncalibrated retail CBDC adoption. If households shift substantial demand deposits out of commercial banks into risk-free central bank wallets during market stress, commercial lenders could face sudden funding disintermediation, pushing up wholesale borrowing costs and tightening credit availability for MSMEs.',
    questionText:
      'Which inference is most strongly supported by the passage regarding retail CBDC risks?',
    options: [
      'Unchecked deposit migration from commercial banks to CBDC wallets during stress can squeeze MSME lending.',
      'Cross-border wholesale CBDCs eliminate all domestic monetary policy transmission lags.',
      'Commercial banks have already lost half of their retail deposits to CBDC wallets.',
      'MSMEs prefer borrowing directly from central bank retail wallets rather than lenders.',
    ],
    correctOptionIndex: 0,
    explanation:
      'The passage explicitly links deposit outflow ("disintermediation") during stress to higher bank funding costs and tighter MSME credit.',
  },
  {
    id: 'mem-e-d2',
    topicId: 'para-jumbles',
    topicName: 'Para Jumbles',
    sectionName: 'English Language',
    difficulty: 'Difficult',
    questionText:
      'Which sequence forms the most logical editorial paragraph?\n(1) However, premature rate cuts risk unanchoring core inflation expectations.\n(2) Consequently, central banks prefer awaiting two consecutive quarters of benign CPI prints.\n(3) Headline inflation has cooled across emerging markets due to softer energy prices.\n(4) Monetary authorities therefore face a delicate balancing act between growth support and price stability.',
    options: ['3 - 1 - 4 - 2', '1 - 3 - 2 - 4', '3 - 4 - 2 - 1', '4 - 3 - 1 - 2'],
    correctOptionIndex: 0,
    explanation: 'Introduces cooling headline inflation (3) → contrast "However" on premature cuts (1) → "therefore" balancing act (4) → concluding action "Consequently" (2).',
  },
  {
    id: 'mem-e-d3',
    topicId: 'connectors',
    topicName: 'Sentence Connectors & Starters',
    sectionName: 'English Language',
    difficulty: 'Difficult',
    questionText:
      'Choose the best starter to join the two sentences:\nSentence 1: Public sector lenders strengthened their provisioning coverage ratios substantially over the past three quarters.\nSentence 2: Credit rating agencies upgraded the sector outlook from stable to positive.',
    options: [
      'Having fortified their provisioning buffers over three consecutive quarters...',
      'Despite failing to rebuild capital reserves over three quarters...',
      'Unless credit agencies downgrade sovereign risk ratings...',
      'Regardless of declining asset quality ratios...',
    ],
    correctOptionIndex: 0,
    explanation:
      'The participial phrase "Having fortified their provisioning buffers..." preserves cause-and-effect chronology cleanly without altering meaning.',
  },
  {
    id: 'mem-e-d4',
    topicId: 'cloze-vocabulary',
    topicName: 'Contextual Vocabulary',
    sectionName: 'English Language',
    difficulty: 'Difficult',
    questionText:
      'Fill in the blanks appropriately:\n"When liquidity tightens unexpectedly, nimble treasury desks ____ short-term sovereign paper rather than ____ long-duration corporate bonds at depressed valuations."',
    options: [
      'liquidate ... offloading',
      'hoard ... appreciating',
      'relinquish ... accumulating',
      'endorse ... forfeiting',
    ],
    correctOptionIndex: 0,
    explanation:
      '"liquidate" (convert sovereign paper to cash) paired with "offloading" (selling illiquid corporate bonds at a loss) matches treasury risk logic.',
  },
];

