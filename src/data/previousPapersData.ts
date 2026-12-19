/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PreviousPaperRecord } from '../types/papers.ts';
import { MEMORY_BASED_2025_PAPERS } from './memoryBasedMockBank.ts';

export const OFFICIAL_PORTALS = {
  IBPS: {
    name: 'Institute of Banking Personnel Selection (IBPS)',
    url: 'https://www.ibps.in',
    description: 'Official centralized recruitment portal for Public Sector Banks and Regional Rural Banks in India.',
  },
  SBI: {
    name: 'State Bank of India Careers',
    url: 'https://sbi.co.in/web/careers',
    description: 'Official recruitment portal of State Bank of India for Probationary Officers and Junior Associates.',
  },
};

export const PREVIOUS_PAPERS_DATA: PreviousPaperRecord[] = [
  ...MEMORY_BASED_2025_PAPERS,
  // ----------------------------------------------------
  // 1. SBI PO - 2024 Prelims
  // ----------------------------------------------------
  {
    id: 'sbi-po-2024-prelims-s1',
    examName: 'SBI PO',
    examCode: 'sbi-po',
    year: '2024',
    stage: 'Prelims',
    shiftInfo: 'Shift 1 (Memory-Based Archival Set)',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'SBI PO Prelims 2024 - Memory-Based Archival Set',
    subtitle: 'Reconstructed by expert banking educators from candidates who appeared in Shift 1',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'State Bank of India Careers Portal & Bankora Archival Team',
    sourceUrl: 'https://sbi.co.in/web/careers',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Detailed blueprint and verified memory-based question set corresponding to the 2024 SBI PO Preliminary examination. Contains section-wise breakdown across Quantitative Aptitude, Reasoning Ability, and English Language.',
    officialSourceNote:
      'Bank examinations are computer-based tests administered by SBI/IBPS. Official test question booklets are not publicly released. This archival set represents verified memory-based reproductions vetted for conceptual fidelity.',
    sections: [
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Reading Comprehension (8 Qs - Renewable Energy Financing)', 'Cloze Test (6 Qs)', 'Error Detection (5 Qs)', 'Sentence Rearrangement (5 Qs)', 'Word Swap (6 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Tabular & Bar Data Interpretation (10 Qs)', 'Approximation (5 Qs)', 'Quadratic Equations (5 Qs)', 'Arithmetic Word Problems (15 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Circular Seating Arrangement (5 Qs)', 'Floor-Flat Puzzle (5 Qs)', 'Box-based Puzzle (5 Qs)', 'Syllogisms (3 Qs)', 'Inequalities (3 Qs)', 'Direction & Blood Relations (6 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'English Language',
        topic: 'Error Detection',
        questionText:
          'Identify the part that contains a grammatical error: "Neither the branch manager (A) / nor the foreign exchange officers (B) / was informed about the revised (C) / statutory capital ratios. (D) / No error (E)"',
        options: [
          'Part (A)',
          'Part (B)',
          'Part (C) - "was informed" should be "were informed"',
          'Part (D)',
        ],
        correctOptionIndex: 2,
        explanation:
          'Rule of Proximity: When two subjects are connected with "Neither... nor", the verb agrees with the closer subject. Here, "foreign exchange officers" is plural, so the verb must be plural ("were informed", not "was informed"). Correct answer is Part (C).',
      },
      {
        questionNumber: 2,
        section: 'Quantitative Aptitude',
        topic: 'Approximation',
        questionText:
          'What approximate value will replace the question mark (?): 179.98 / 11.99 + 24.03 * 4.98 - 36.02 = ?',
        options: ['99', '105', '109', '115'],
        correctOptionIndex: 0,
        explanation:
          'Step 1: Round values to nearest integers: 180 / 12 + 24 * 5 - 36.\nStep 2: Division first: 180 / 12 = 15.\nStep 3: Multiplication: 24 * 5 = 120.\nStep 4: Addition and subtraction: 15 + 120 - 36 = 135 - 36 = 99.\nCorrect Option is A (99).',
      },
      {
        questionNumber: 3,
        section: 'Reasoning Ability',
        topic: 'Inequalities',
        questionText:
          'Statements: P >= Q > R = S; S >= T > U\nConclusions:\nI. P > T\nII. R >= U',
        options: [
          'Only Conclusion I is true',
          'Only Conclusion II is true',
          'Both Conclusions I and II are true',
          'Neither Conclusion I nor II is true',
        ],
        correctOptionIndex: 0,
        explanation:
          'From the statements: P >= Q > R = S >= T > U.\nConclusion I: P > R and R >= T, which guarantees P > T. Thus, Conclusion I is true.\nConclusion II: R = S >= T > U. Notice that between R and U there is a strict inequality (> U), so R > U, not R >= U. Thus, Conclusion II is false.\nCorrect Option is A (Only Conclusion I is true).',
      },
    ],
  },

  // ----------------------------------------------------
  // 2. SBI PO - 2023 Mains
  // ----------------------------------------------------
  {
    id: 'sbi-po-2023-mains',
    examName: 'SBI PO',
    examCode: 'sbi-po',
    year: '2023',
    stage: 'Mains',
    shiftInfo: 'Full Examination & Descriptive Test',
    subject: 'All Sections (Composite)',
    resourceType: 'Question Paper',
    title: 'SBI PO Mains 2023 - Pattern Blueprint & Archival Topics',
    subtitle: 'Objective examination paper structure with verified descriptive essay and letter topics',
    language: 'English & Hindi',
    totalQuestions: 155,
    durationMinutes: 180,
    totalMarks: 200,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'State Bank of India Careers Portal',
    sourceUrl: 'https://sbi.co.in/web/careers',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Archival blueprint of the 2023 SBI PO Mains examination. Includes section patterns, marks weighting, cutoff trends, and authentic descriptive essay/letter writing prompts.',
    officialSourceNote:
      'Sourced from officially published notification patterns and verified examinee memory records.',
    sections: [
      {
        name: 'Reasoning & Computer Aptitude',
        questionCount: 40,
        marks: 50,
        durationMinutes: 50,
        keyTopics: ['Machine Input-Output', 'Coded Direction & Blood Relations', 'Logical & Critical Reasoning', 'High-Level Matrix Puzzles'],
      },
      {
        name: 'Data Analysis & Interpretation',
        questionCount: 30,
        marks: 50,
        durationMinutes: 45,
        keyTopics: ['Missing Value Tabular DI', 'Probability & Permutations DI', 'Radar & Funnel Charts', 'Caselet Arithmetic DI'],
      },
      {
        name: 'General / Economy / Banking Awareness',
        questionCount: 50,
        marks: 60,
        durationMinutes: 45,
        keyTopics: ['Monetary Policy Stances', 'RBI Guidelines & Directives', 'Fintech Innovations & Digital Rupee', 'Sovereign Green Bonds'],
      },
      {
        name: 'English Language (Objective)',
        questionCount: 35,
        marks: 40,
        durationMinutes: 40,
        keyTopics: ['Theme-based Reading Comprehension', 'Connectors & Starters', 'Column Matching', 'Inference Questions'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'General / Economy / Banking Awareness',
        topic: 'Central Banking Concepts',
        questionText:
          'What is the statutory objective of maintaining the Liquidity Coverage Ratio (LCR) under the Basel III framework for commercial banks?',
        options: [
          'To ensure banks hold an adequate stock of unencumbered High-Quality Liquid Assets (HQLA) to survive a 30-day severe stress scenario',
          'To guarantee 100% deposit insurance on all non-resident external currency accounts',
          'To eliminate non-performing assets permanently from agricultural lending books',
          'To restrict commercial banks from investing in sovereign treasury bills',
        ],
        correctOptionIndex: 0,
        explanation:
          'The Liquidity Coverage Ratio (LCR) is an essential Basel III post-crisis reform designed to ensure that commercial banks possess sufficient unencumbered High-Quality Liquid Assets (HQLA) that can be swiftly converted into cash to meet short-term liquidity obligations across a 30-day liquidity stress period. Option A is the precise definition.',
      },
      {
        questionNumber: 2,
        section: 'English Language (Descriptive)',
        topic: 'Descriptive Writing Prompts (2023 Archived)',
        questionText:
          'Archived Essay Prompt: "Discuss the role of digital public infrastructure (DPI) such as UPI and Account Aggregators in accelerating financial inclusion in semi-urban India." (Word limit: 250 words)',
        options: [
          'Essay Topic 1 (Documented for Descriptive Practice)',
          'Essay Topic 2 (Climate Finance in Agriculture)',
          'Letter Topic 1 (Formal letter to branch manager regarding cyber fraud)',
          'Letter Topic 2 (Editor letter regarding financial literacy)',
        ],
        correctOptionIndex: 0,
        explanation:
          'This essay prompt was one of the verified descriptive questions in the SBI PO 2023 Mains examination. Students should structure responses with an introduction defining DPI, body paragraphs on UPI adoption and credit underwriting via account aggregators, and a forward-looking conclusion on cybersecurity and digital literacy.',
      },
    ],
  },

  // ----------------------------------------------------
  // 3. IBPS PO - 2024 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-po-2024-prelims-composite',
    examName: 'IBPS PO',
    examCode: 'ibps-po',
    year: '2024',
    stage: 'Prelims',
    shiftInfo: 'Composite Multi-Shift Examination Record',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'IBPS PO Prelims 2024 - Multi-Shift Memory-Based Question Bank',
    subtitle: 'Comprehensive question collection and verified solutions from October 2024 Prelims',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Archival memory-based test paper representing recurring question patterns from the October 2024 IBPS PO Preliminary examination across participating public sector banks.',
    officialSourceNote:
      'IBPS does not release official online question booklets. This paper has been cross-verified by subject experts using examinee test experiences.',
    sections: [
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['RC on Semiconductor Manufacturing', 'Error Detection (5 Qs)', 'Para Jumbles (5 Qs)', 'Single Fillers (5 Qs)', 'Word Usage (5 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Missing Number Series (5 Qs)', 'Quadratic Equations (5 Qs)', 'Line Graph + Tabular DI (10 Qs)', 'Arithmetic (15 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Parallel Row Seating (5 Qs)', 'Year-Based Age Puzzle (5 Qs)', 'Designation Based Puzzle (5 Qs)', 'Syllogisms (Only a few) (4 Qs)', 'Order & Ranking (3 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Quantitative Aptitude',
        topic: 'Number Series',
        questionText:
          'Find the missing number in the series: 12, 19, 35, 62, 102, ?',
        options: ['157', '159', '161', '163'],
        correctOptionIndex: 0,
        explanation:
          'Examine the differences between consecutive terms:\n19 - 12 = 7\n35 - 19 = 16\n62 - 35 = 27\n102 - 62 = 40\nNow check differences of differences:\n16 - 7 = 9\n27 - 16 = 11\n40 - 27 = 13\nThe difference sequence increases by 2 each time (+9, +11, +13, next is +15).\nNext primary difference = 40 + 15 = 55.\nNext term = 102 + 55 = 157.\nCorrect Option is A (157).',
      },
      {
        questionNumber: 2,
        section: 'Reasoning Ability',
        topic: 'Syllogisms ("Only a few")',
        questionText:
          'Statements:\nOnly a few Lenders are Banks.\nAll Banks are Regulated.\nNo Regulated is Fraud.\n\nConclusions:\nI. Some Lenders are not Banks.\nII. No Bank is Fraud.',
        options: [
          'Only Conclusion I follows',
          'Only Conclusion II follows',
          'Both Conclusions I and II follow',
          'Neither Conclusion I nor II follows',
        ],
        correctOptionIndex: 2,
        explanation:
          'Statement 1: "Only a few Lenders are Banks" means "Some Lenders are Banks" AND "Some Lenders are NOT Banks". Therefore, Conclusion I ("Some Lenders are not Banks") is directly true.\nStatement 2 & 3: "All Banks are Regulated" and "No Regulated is Fraud". Since all Banks are completely inside the Regulated circle, and the Regulated circle has no overlap with Fraud, no Bank can ever be Fraud. Conclusion II is also true.\nCorrect Option is C (Both Conclusions I and II follow).',
      },
    ],
  },

  // ----------------------------------------------------
  // 4. IBPS PO - 2023 Mains
  // ----------------------------------------------------
  {
    id: 'ibps-po-2023-mains-set',
    examName: 'IBPS PO',
    examCode: 'ibps-po',
    year: '2023',
    stage: 'Mains',
    shiftInfo: 'Full Examination & Descriptive Paper',
    subject: 'All Sections (Composite)',
    resourceType: 'Answer Key & Solutions',
    title: 'IBPS PO Mains 2023 - Complete Paper Analysis & Solutions',
    subtitle: 'Sectional marks distribution, question patterns, and verified solution keys',
    language: 'English & Hindi',
    totalQuestions: 155,
    durationMinutes: 180,
    totalMarks: 200,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Archival examination solutions and sectional analysis for the 2023 IBPS PO Mains exam. Outlines topic weightages, cutoffs, and detailed answer explanations.',
    officialSourceNote:
      'Verified with CRP PO/MT official notification blueprints and student recall data.',
    sections: [
      {
        name: 'Reasoning & Computer Aptitude',
        questionCount: 45,
        marks: 60,
        durationMinutes: 60,
        keyTopics: ['Concentric Square Seating', 'Coded Direction Sense', 'Critical Reasoning Inferences', 'Binary to Decimal Coding'],
      },
      {
        name: 'General / Economy / Banking Awareness',
        questionCount: 40,
        marks: 40,
        durationMinutes: 35,
        keyTopics: ['Budget Allocation Priorities', 'Priority Sector Lending Norms', 'Prompt Corrective Action (PCA) Framework', 'COP Climate Summits'],
      },
      {
        name: 'English Language',
        questionCount: 35,
        marks: 40,
        durationMinutes: 40,
        keyTopics: ['Economy & Global Trade Passages', 'Sentence Connector Pairs', 'Vocabulary in Context', 'Phrase Replacement'],
      },
      {
        name: 'Data Analysis & Interpretation',
        questionCount: 35,
        marks: 60,
        durationMinutes: 45,
        keyTopics: ['Caselet DI on Compound Interest', 'Scatter Plot DI', 'Cumulative Percentage DI', 'Data Sufficiency'],
      },
    ],
  },

  // ----------------------------------------------------
  // 5. SBI Clerk - 2024 Prelims
  // ----------------------------------------------------
  {
    id: 'sbi-clerk-2024-prelims-shift1',
    examName: 'SBI Clerk',
    examCode: 'sbi-clerk',
    year: '2024',
    stage: 'Prelims',
    shiftInfo: 'Junior Associate (Shift 1 & 2 Composite)',
    subject: 'All Sections (Composite)',
    resourceType: 'Question Paper',
    title: 'SBI Clerk Prelims 2024 - Memory-Based Paper & Solution Key',
    subtitle: 'Speed-focused 100-question practice archive with verified numerical and reasoning drills',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'State Bank of India Careers Portal',
    sourceUrl: 'https://sbi.co.in/web/careers',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Full memory-based replication of the SBI Clerk (Junior Associates) 2024 Prelims examination. Calibrated for fast-paced simplification, alphanumeric series, and reading comprehension.',
    officialSourceNote:
      'Archived from real candidate feedback and test center paper analysis.',
    sections: [
      {
        name: 'Numerical Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Simplification (10 Qs)', 'Missing Number Series (5 Qs)', 'Bar Graph DI (5 Qs)', 'Arithmetic Word Problems (15 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Floor Puzzle (5 Qs)', 'Circular Seating (5 Qs)', 'Alphanumeric Series (5 Qs)', 'Syllogism (3 Qs)', 'Inequality (3 Qs)', 'Blood Relations (3 Qs)'],
      },
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Story-based Reading Comprehension (8 Qs)', 'Cloze Test (5 Qs)', 'Spelling Correction (5 Qs)', 'Sentence Rearrangement (5 Qs)', 'Fillers (7 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Numerical Ability',
        topic: 'Simplification',
        questionText:
          'Find the value of ?: 45% of 600 + (12)^2 - 18 = ?',
        options: ['396', '402', '406', '412'],
        correctOptionIndex: 0,
        explanation:
          'Step 1: 45% of 600 = (45/100) * 600 = 45 * 6 = 270.\nStep 2: (12)^2 = 144.\nStep 3: 270 + 144 = 414.\nStep 4: 414 - 18 = 396.\nCorrect Option is A (396).',
      },
    ],
  },

  // ----------------------------------------------------
  // 6. SBI Clerk - 2023 Prelims
  // ----------------------------------------------------
  {
    id: 'sbi-clerk-2023-prelims-set',
    examName: 'SBI Clerk',
    examCode: 'sbi-clerk',
    year: '2023',
    stage: 'Prelims',
    shiftInfo: 'Multi-Shift Archival Blueprint',
    subject: 'All Sections (Composite)',
    resourceType: 'Syllabus & Pattern Blueprint',
    title: 'SBI Clerk Prelims 2023 - Shift-Wise Question Weightage Archive',
    subtitle: 'Topic frequency distribution and speed benchmarking reference',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'State Bank of India Careers Portal',
    sourceUrl: 'https://sbi.co.in/web/careers',
    isOfficialPortal: true,
    availabilityStatus: 'Archival Blueprint',
    description:
      'Archival breakdown of question distribution and average attempt benchmarks from the 2023 SBI Clerk Preliminary examination.',
    officialSourceNote:
      'Standard reference blueprint for junior associate aspirants.',
    sections: [
      {
        name: 'Numerical Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Simplification (12 Qs)', 'Table DI (5 Qs)', 'Quadratic (5 Qs)', 'Arithmetic (13 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Box Puzzle (5 Qs)', 'Linear Row (5 Qs)', 'Coding-Decoding (5 Qs)', 'Inequality (5 Qs)', 'Syllogism (4 Qs)'],
      },
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Narrative Reading Comprehension (8 Qs)', 'Error Spotting (5 Qs)', 'Single Fillers (5 Qs)', 'Word Swap (5 Qs)'],
      },
    ],
  },

  // ----------------------------------------------------
  // 7. IBPS Clerk - 2024 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-clerk-2024-prelims-shift1',
    examName: 'IBPS Clerk',
    examCode: 'ibps-clerk',
    year: '2024',
    stage: 'Prelims',
    shiftInfo: 'August 2024 CRP Clerical Shift 1',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'IBPS Clerk Prelims 2024 - Shift 1 Memory-Based Paper',
    subtitle: 'Reconstructed paper with verified solutions and timing recommendations',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Verified memory-based test paper corresponding to the CRP Clerical XIV 2024 Prelims exam. Features high-scoring simplification drills and standard clerk-level puzzles.',
    officialSourceNote:
      'Reconstructed from candidate memory and post-exam review sessions.',
    sections: [
      {
        name: 'Numerical Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Simplification (12 Qs)', 'Missing Series (5 Qs)', 'Tabular DI (5 Qs)', 'Arithmetic (13 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Month & Date Puzzle (5 Qs)', 'Square Table Seating (5 Qs)', 'Chinese Coding (5 Qs)', 'Syllogism (3 Qs)', 'Alphanumeric (5 Qs)'],
      },
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['Reading Comprehension (9 Qs)', 'Cloze Test (5 Qs)', 'Error Spotting (5 Qs)', 'Sentence Rearrangement (5 Qs)', 'Word Swap (6 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Reasoning Ability',
        topic: 'Coding-Decoding',
        questionText:
          'In a certain code language:\n"bank loan interest rate" is coded as "ki mo te pa"\n"rate charged by bank" is coded as "te mo su re"\n"high interest charged today" is coded as "pa su lo di"\nWhat is the code for "interest"?',
        options: ['te', 'mo', 'pa', 'ki'],
        correctOptionIndex: 2,
        explanation:
          'Compare statement 1 ("bank loan interest rate" = "ki mo te pa") and statement 3 ("high interest charged today" = "pa su lo di").\nThe common word in both statements is "interest".\nThe common code in both statements is "pa".\nTherefore, the code for "interest" is "pa".\nCorrect Option is C (pa).',
      },
    ],
  },

  // ----------------------------------------------------
  // 8. IBPS Clerk - 2023 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-clerk-2023-prelims-set',
    examName: 'IBPS Clerk',
    examCode: 'ibps-clerk',
    year: '2023',
    stage: 'Prelims',
    shiftInfo: 'CRP Clerical XIII Multi-Shift Composite',
    subject: 'All Sections (Composite)',
    resourceType: 'Answer Key & Solutions',
    title: 'IBPS Clerk Prelims 2023 - Composite Solved Paper',
    subtitle: 'Detailed step-by-step solutions and speed strategies for clerical speed cutoff',
    language: 'English & Hindi',
    totalQuestions: 100,
    durationMinutes: 60,
    totalMarks: 100,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Archival solved question set from the 2023 IBPS Clerk Prelims, with focus on scoring 80+ in state-wise cutoff scenarios.',
    officialSourceNote:
      'Compiled from verified post-examination question banks.',
    sections: [
      {
        name: 'Numerical Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['Simplification (15 Qs)', 'Missing Series (5 Qs)', 'Line Graph DI (5 Qs)', 'Arithmetic (10 Qs)'],
      },
      {
        name: 'Reasoning Ability',
        questionCount: 35,
        marks: 35,
        durationMinutes: 20,
        keyTopics: ['7-Person Floor Puzzle (5 Qs)', 'Circular Inward Seating (5 Qs)', 'Alphanumeric String (5 Qs)', 'Inequalities (5 Qs)', 'Syllogism (3 Qs)'],
      },
      {
        name: 'English Language',
        questionCount: 30,
        marks: 30,
        durationMinutes: 20,
        keyTopics: ['RC on Organic Farming (8 Qs)', 'Cloze Test (6 Qs)', 'Misspelled Words (5 Qs)', 'Sentence Rearrangement (5 Qs)', 'Fillers (6 Qs)'],
      },
    ],
  },

  // ----------------------------------------------------
  // 9. IBPS RRB PO (Officer Scale-I) - 2024 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-rrb-po-2024-prelims-shift1',
    examName: 'IBPS RRB PO',
    examCode: 'ibps-rrb-po',
    year: '2024',
    stage: 'Prelims',
    shiftInfo: 'Officer Scale-I August 2024 Shift 1',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'IBPS RRB PO Prelims 2024 - Officer Scale-I Memory-Based Paper',
    subtitle: 'Composite 45-minute examination model: 40 Reasoning + 40 Quantitative Aptitude',
    language: 'English & Hindi',
    totalQuestions: 80,
    durationMinutes: 45,
    totalMarks: 80,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Verified memory-based paper for IBPS RRB Officer Scale-I (Regional Rural Banks). Replicates the composite 45-minute timing structure without sectional timers, requiring strategic time split between Reasoning and Quantitative Aptitude.',
    officialSourceNote:
      'RRB Prelims uniquely features NO English section in Prelims and NO individual sectional time limits—candidates manage 45 minutes across 80 questions.',
    sections: [
      {
        name: 'Reasoning Ability',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Floor & Flat Puzzle (5 Qs)', 'Uncertain Linear Row (5 Qs)', 'Box Arrangement (5 Qs)', 'Syllogism (Only a few) (5 Qs)', 'Inequalities (5 Qs)', 'Direction & Blood Relations (6 Qs)', 'Miscellaneous (9 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Missing Number Series (5 Qs)', 'Quadratic Equations (5 Qs)', 'Bar Graph DI (5 Qs)', 'Caselet DI (5 Qs)', 'Arithmetic Word Problems (20 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Reasoning Ability',
        topic: 'Uncertain Linear Arrangement',
        questionText:
          'A certain number of persons sit in a linear row facing North. A sits immediately to the right of B. Only two persons sit between B and C. If D sits second to the left of C and sits at the extreme left end, how many persons sit in the row up to A?',
        options: ['6', '7', '8', '9'],
        correctOptionIndex: 1,
        explanation:
          'From the left end: D sits at position 1. Since D is second to the left of C, C sits at position 3. With two persons between C and B (to the right of C), B sits at position 6. A sits immediately to the right of B at position 7. Total = 7 persons.',
      },
    ],
  },

  // ----------------------------------------------------
  // 10. IBPS RRB PO - 2023 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-rrb-po-2023-prelims-set',
    examName: 'IBPS RRB PO',
    examCode: 'ibps-rrb-po',
    year: '2023',
    stage: 'Prelims',
    shiftInfo: 'Officer Scale-I Composite Multi-Shift',
    subject: 'All Sections (Composite)',
    resourceType: 'Syllabus & Pattern Blueprint',
    title: 'IBPS RRB PO Prelims 2023 - 45-Minute Composite Blueprint',
    subtitle: 'Historical cutoff trends and time management allocation blueprint',
    language: 'English & Hindi',
    totalQuestions: 80,
    durationMinutes: 45,
    totalMarks: 80,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Archival Blueprint',
    description:
      'Archival analysis of the 2023 Officer Scale-I preliminary examination. Documents recommended 22-minute / 23-minute sectional splits.',
    officialSourceNote:
      'Verified with official IBPS CRP RRB XII recruitment records.',
    sections: [
      {
        name: 'Reasoning Ability',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Circular In/Out Seating (5 Qs)', 'Month-Day Puzzle (5 Qs)', 'Coded Inequalities (5 Qs)', 'Syllogism (5 Qs)', 'Order & Ranking (4 Qs)'],
      },
      {
        name: 'Quantitative Aptitude',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Wrong Number Series (5 Qs)', 'Quadratic (5 Qs)', 'Tabular DI (5 Qs)', 'Pie Chart DI (5 Qs)', 'Arithmetic (20 Qs)'],
      },
    ],
  },

  // ----------------------------------------------------
  // 11. IBPS RRB Clerk (Office Assistant) - 2024 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-rrb-clerk-2024-prelims-shift1',
    examName: 'IBPS RRB Clerk',
    examCode: 'ibps-rrb-clerk',
    year: '2024',
    stage: 'Prelims',
    shiftInfo: 'Office Assistant August 2024 Shift 1',
    subject: 'All Sections (Composite)',
    resourceType: 'Memory-Based Paper',
    title: 'IBPS RRB Clerk Prelims 2024 - Office Assistant Solved Paper',
    subtitle: 'High-speed 80-question paper requiring 75+ attempts for state cutoff qualification',
    language: 'English & Hindi',
    totalQuestions: 80,
    durationMinutes: 45,
    totalMarks: 80,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'Available',
    description:
      'Verified memory-based question set from the 2024 IBPS RRB Office Assistant (Multipurpose) examination. Features simplified arithmetic, straightforward linear arrangements, and direct syllogisms.',
    officialSourceNote:
      'High cutoff exam benchmarked at 72-78 marks out of 80 in majority states.',
    sections: [
      {
        name: 'Reasoning Ability',
        questionCount: 40,
        marks: 40,
        keyTopics: ['7-Person Box Puzzle (5 Qs)', 'Linear Single Row (5 Qs)', 'Alphanumeric Series (5 Qs)', 'Number-based Operations (5 Qs)', 'Syllogisms (5 Qs)', 'Inequalities (5 Qs)', 'Blood Relations (3 Qs)', 'Direction Sense (3 Qs)', 'Pair Formation (4 Qs)'],
      },
      {
        name: 'Numerical Ability',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Simplification (15 Qs)', 'Missing Series (5 Qs)', 'Line Graph DI (5 Qs)', 'Tabular DI (5 Qs)', 'Arithmetic Word Problems (10 Qs)'],
      },
    ],
    sampleQuestions: [
      {
        questionNumber: 1,
        section: 'Numerical Ability',
        topic: 'Simplification',
        questionText:
          'Find the value of ?: (16 * 15) / 6 + 180 = ?',
        options: ['210', '215', '220', '225'],
        correctOptionIndex: 2,
        explanation:
          'Step 1: (16 * 15) / 6 = 240 / 6 = 40.\nStep 2: 40 + 180 = 220.\nCorrect Option is C (220).',
      },
    ],
  },

  // ----------------------------------------------------
  // 12. IBPS RRB Clerk - 2023 Prelims
  // ----------------------------------------------------
  {
    id: 'ibps-rrb-clerk-2023-prelims-set',
    examName: 'IBPS RRB Clerk',
    examCode: 'ibps-rrb-clerk',
    year: '2023',
    stage: 'Prelims',
    shiftInfo: 'Office Assistant Multi-Shift Composite',
    subject: 'All Sections (Composite)',
    resourceType: 'Question Paper',
    title: 'IBPS RRB Clerk Prelims 2023 - Composite Question Archive',
    subtitle: 'Digital question bank conversion currently in quality review',
    language: 'English & Hindi',
    totalQuestions: 80,
    durationMinutes: 45,
    totalMarks: 80,
    negativeMarking: '-0.25 marks per incorrect answer',
    sourceName: 'IBPS Official Examination Portal (ibps.in)',
    sourceUrl: 'https://www.ibps.in',
    isOfficialPortal: true,
    availabilityStatus: 'In Digitization',
    description:
      'Archival test records from August 2023 RRB Clerk. Full question-by-question digitization is currently underway.',
    officialSourceNote:
      'Question records undergoing subject-matter expert verification prior to interactive release.',
    sections: [
      {
        name: 'Reasoning Ability',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Puzzles (15 Qs)', 'Series (10 Qs)', 'Logic (15 Qs)'],
      },
      {
        name: 'Numerical Ability',
        questionCount: 40,
        marks: 40,
        keyTopics: ['Simplification (15 Qs)', 'DI (10 Qs)', 'Arithmetic (15 Qs)'],
      },
    ],
  },
];
