/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CAQuiz } from '../types/currentAffairs.ts';

export const VERIFIED_CA_QUIZZES: CAQuiz[] = [
  {
    id: 'quiz-ca-daily-01',
    title: 'Daily Current Affairs & Regulatory Updates Drill',
    category: 'Daily Current Affairs',
    description:
      'Test your immediate recall on recent RBI circulars, digital payment limits, and monetary policy changes.',
    timeLimitMinutes: 8,
    questions: [
      {
        id: 'qca-d1',
        questionText:
          'In October 2024, the Reserve Bank of India enhanced the wallet balance limit for UPI Lite from ₹2,000 to which amount?',
        options: ['₹3,000', '₹4,000', '₹5,000', '₹10,000'],
        correctOptionIndex: 2,
        explanation:
          'The RBI enhanced the UPI Lite wallet limit from ₹2,000 to ₹5,000, while raising the per-transaction ceiling from ₹500 to ₹1,000.',
        sourceName: 'Reserve Bank of India (RBI)',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'October 9, 2024',
      },
      {
        id: 'qca-d2',
        questionText:
          'What is the revised monetary policy stance adopted by the RBI Monetary Policy Committee in October 2024 after holding repo rate at 6.50%?',
        options: [
          'Accommodative',
          'Neutral',
          'Calibrated Tightening',
          'Withdrawal of Accommodation',
        ],
        correctOptionIndex: 1,
        explanation:
          'The MPC unanimously shifted its monetary policy stance to "Neutral" after maintaining "Withdrawal of Accommodation" for over 2.5 years.',
        sourceName: 'Reserve Bank of India (RBI)',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'October 9, 2024',
      },
      {
        id: 'qca-d3',
        questionText:
          'Under the Pradhan Mantri Mudra Yojana (PMMY), what is the newly introduced maximum loan limit under the "Tarun Plus" category for repeat successful borrowers?',
        options: ['₹12 Lakh', '₹15 Lakh', '₹20 Lakh', '₹25 Lakh'],
        correctOptionIndex: 2,
        explanation:
          'The Union Budget 2024-25 introduced the Tarun Plus category, raising the Mudra cap from ₹10 Lakh to ₹20 Lakh for entrepreneurs who have repaid previous loans.',
        sourceName: 'Ministry of Finance (Union Budget 2024-25)',
        sourceUrl: 'https://www.indiabudget.gov.in/',
        eventDate: 'July 23, 2024',
      },
      {
        id: 'qca-d4',
        questionText:
          'The 16th BRICS Summit was held in October 2024 under the Russian chairmanship in which city?',
        options: ['Moscow', 'Saint Petersburg', 'Kazan', 'Sochi'],
        correctOptionIndex: 2,
        explanation:
          'The 16th BRICS Summit took place in Kazan, Russia from October 22–24, 2024, resulting in the adoption of the Kazan Declaration.',
        sourceName: 'Ministry of External Affairs (MEA)',
        sourceUrl: 'https://www.mea.gov.in/',
        eventDate: 'October 22, 2024',
      },
      {
        id: 'qca-d5',
        questionText:
          'Who among the following was awarded the 2024 Nobel Memorial Prize in Economic Sciences for studies on how institutions are formed and affect prosperity?',
        options: [
          'Claudia Goldin',
          'Daron Acemoglu, Simon Johnson, and James A. Robinson',
          'Ben Bernanke, Douglas Diamond, and Philip Dybvig',
          'Paul Milgrom and Robert Wilson',
        ],
        correctOptionIndex: 1,
        explanation:
          'Daron Acemoglu, Simon Johnson, and James A. Robinson received the 2024 Nobel Economics Prize for demonstrating that societies with inclusive institutions sustain economic prosperity.',
        sourceName: 'The Nobel Foundation',
        sourceUrl: 'https://www.nobelprize.org/',
        eventDate: 'October 14, 2024',
      },
    ],
  },
  {
    id: 'quiz-ca-bank-01',
    title: 'Core Banking & Financial Awareness Mastery Quiz',
    category: 'Banking and Financial Awareness',
    description:
      'Rigorous test on statutory ratios, DICGC insurance caps, Prompt Corrective Action triggers, and PSL rules.',
    timeLimitMinutes: 10,
    questions: [
      {
        id: 'qca-b1',
        questionText:
          'Under current DICGC guidelines, what is the maximum insurance coverage provided per depositor per bank in India?',
        options: ['₹1 Lakh', '₹2 Lakh', '₹5 Lakh', '₹10 Lakh'],
        correctOptionIndex: 2,
        explanation:
          'Under the DICGC Act (amended 2021), depositors are insured up to ₹5 Lakh (combining principal and accrued interest) per bank across all branches.',
        sourceName: 'DICGC (RBI Subsidiary)',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'Statutory Standard',
      },
      {
        id: 'qca-b2',
        questionText:
          'What is the minimum transaction amount required to initiate a transfer via Real Time Gross Settlement (RTGS)?',
        options: ['₹50,000', '₹1,00,000', '₹2,00,000', 'No minimum limit'],
        correctOptionIndex: 2,
        explanation:
          'RTGS has a statutory minimum limit of ₹2,00,000 (₹2 Lakh) with no upper cap. NEFT has no minimum limit (starts from ₹1).',
        sourceName: 'Reserve Bank of India (RBI)',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'Payment System Standard',
      },
      {
        id: 'qca-b3',
        questionText:
          'What is the overall Priority Sector Lending (PSL) target for Domestic Scheduled Commercial Banks in India?',
        options: ['30% of ANBC', '40% of ANBC', '50% of ANBC', '75% of ANBC'],
        correctOptionIndex: 1,
        explanation:
          'Domestic commercial banks must allocate 40% of Adjusted Net Bank Credit (ANBC) to priority sectors. For Regional Rural Banks (RRBs) and Small Finance Banks (SFBs), the target is 75%.',
        sourceName: 'RBI Master Directions - Priority Sector Lending',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'Regulatory Standard',
      },
      {
        id: 'qca-b4',
        questionText:
          'What is the minimum Capital to Risk-Weighted Assets Ratio (CRAR) enforced by the RBI for Indian Scheduled Commercial Banks under Basel III (excluding CCB)?',
        options: ['8.0%', '9.0%', '10.5%', '11.5%'],
        correctOptionIndex: 1,
        explanation:
          'The RBI prescribes a minimum total CRAR of 9.0% for Indian banks (1% higher than the global Basel baseline of 8%). Including the 2.5% Capital Conservation Buffer (CCB), total requirement is 11.5%.',
        sourceName: 'RBI Basel III Regulations',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'Prudential Standard',
      },
      {
        id: 'qca-b5',
        questionText:
          'The Monetary Policy Committee (MPC) is constituted under which section of the Reserve Bank of India Act, 1934?',
        options: ['Section 22', 'Section 42(1)', 'Section 45ZB', 'Section 49'],
        correctOptionIndex: 2,
        explanation:
          'The MPC is constituted by the Central Government under Section 45ZB of the Reserve Bank of India Act, 1934.',
        sourceName: 'Reserve Bank of India Act, 1934',
        sourceUrl: 'https://www.rbi.org.in/',
        eventDate: 'Statutory Standard',
      },
    ],
  },
  {
    id: 'quiz-ca-monthly-01',
    title: 'Monthly Pre-Exam General Awareness Simulation',
    category: 'Monthly Current Affairs',
    description:
      'Pre-exam test covering Budget allocations, fiscal deficit figures, national park benchmarks, and international days.',
    timeLimitMinutes: 10,
    questions: [
      {
        id: 'qca-m1',
        questionText:
          'In the Union Budget 2024-25, what is the estimated Fiscal Deficit target for FY 2024-25 as a percentage of GDP?',
        options: ['4.5%', '4.9%', '5.1%', '5.6%'],
        correctOptionIndex: 1,
        explanation:
          'The Fiscal Deficit for FY 2024-25 was estimated at 4.9% of GDP, with a commitment to reduce it below 4.5% by FY 2025-26.',
        sourceName: 'Union Budget 2024-25',
        sourceUrl: 'https://www.indiabudget.gov.in/',
        eventDate: 'July 23, 2024',
      },
      {
        id: 'qca-m2',
        questionText:
          'What is the total financial outlay approved by the Union Cabinet for the PM-Surya Ghar: Muft Bijli Yojana?',
        options: ['₹50,000 Crore', '₹65,000 Crore', '₹75,021 Crore', '₹1,00,000 Crore'],
        correctOptionIndex: 2,
        explanation:
          'The scheme was approved with a total outlay of ₹75,021 Crore to provide up to 300 units of free power monthly to 1 crore households.',
        sourceName: 'Press Information Bureau (PIB)',
        sourceUrl: 'https://pib.gov.in/',
        eventDate: 'February 29, 2024',
      },
      {
        id: 'qca-m3',
        questionText:
          'World Food Day is celebrated annually on October 16 to commemorate the foundation of which international organization in 1945?',
        options: [
          'World Health Organization (WHO)',
          'Food and Agriculture Organization (FAO)',
          'World Food Programme (WFP)',
          'International Fund for Agricultural Development (IFAD)',
        ],
        correctOptionIndex: 1,
        explanation:
          'World Food Day commemorates the founding of the UN Food and Agriculture Organization (FAO) on October 16, 1945 in Rome, Italy.',
        sourceName: 'FAO / United Nations',
        sourceUrl: 'https://www.fao.org/',
        eventDate: 'October 16, 2024',
      },
      {
        id: 'qca-m4',
        questionText:
          'Which Indian National Park is the focal site for the historic Project Cheetah (reintroduction of African cheetahs)?',
        options: [
          'Jim Corbett National Park',
          'Kaziranga National Park',
          'Kuno National Park',
          'Ranthambore National Park',
        ],
        correctOptionIndex: 2,
        explanation:
          'Kuno National Park, located in the Sheopur district of Madhya Pradesh, is the site chosen for the reintroduction of African cheetahs under Project Cheetah.',
        sourceName: 'National Tiger Conservation Authority (NTCA)',
        sourceUrl: 'https://ntca.gov.in/',
        eventDate: 'Benchmark',
      },
      {
        id: 'qca-m5',
        questionText:
          'Who was appointed as the Cabinet Secretary of India in August 2024 for a tenure of two years?',
        options: ['Rajiv Gauba', 'Dr. T.V. Somanathan', 'Ajit Doval', 'Suman Bery'],
        correctOptionIndex: 1,
        explanation:
          'Dr. T.V. Somanathan, former Finance Secretary, was appointed Cabinet Secretary of India for a 2-year tenure succeeding Rajiv Gauba.',
        sourceName: 'Appointments Committee of the Cabinet (ACC)',
        sourceUrl: 'https://pib.gov.in/',
        eventDate: 'August 10, 2024',
      },
    ],
  },
];
