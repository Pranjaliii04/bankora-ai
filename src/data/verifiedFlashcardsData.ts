/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Flashcard } from '../types/revision.ts';

export const VERIFIED_FLASHCARDS_DATA: Flashcard[] = [
  // =========================================================================
  // QUANTITATIVE APTITUDE
  // =========================================================================
  {
    id: 'fc-quant-01',
    subject: 'Quantitative Aptitude',
    topic: 'Simplification & Mental Math',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'What are the fraction equivalents for 12.5%, 37.5%, 62.5%, and 87.5%?',
    backExplanation:
      '• 12.5% = 1/8\n• 37.5% = 3/8\n• 62.5% = 5/8\n• 87.5% = 7/8\n\nThese multiples of 1/8 appear constantly in percentage calculations and Data Interpretation.',
    mnemonicOrTip: 'Base is 1/8 = 12.5%. Multiply by 3, 5, 7 for odd eighths.',
    sourceReference: 'Vedic Math & Bank Exam Percentage Standards',
    tags: ['Percentages', 'Fractions', 'Mental Math'],
  },
  {
    id: 'fc-quant-02',
    subject: 'Quantitative Aptitude',
    topic: 'Simplification & Mental Math',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'What are the percentage equivalents for 1/6, 1/7, 1/9, 1/11, and 1/14?',
    backExplanation:
      '• 1/6 = 16.66% (16 2/3%)\n• 1/7 = 14.28% (14 2/7%)\n• 1/9 = 11.11% (11 1/9%)\n• 1/11 = 9.09% (9 1/11%)\n• 1/14 = 7.14% (7 1/7%)\n\nMemorizing these cuts Simplification calculation time by 70%.',
    mnemonicOrTip: 'Notice the reciprocal rhythm: 1/9 has 11s (11.11%), while 1/11 has 9s (9.09%)!',
    sourceReference: 'Fraction-to-Percentage Reference Matrix',
    tags: ['Percentages', 'Simplification', 'Speed Math'],
  },
  {
    id: 'fc-quant-03',
    subject: 'Quantitative Aptitude',
    topic: 'Quadratic Equations',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Prelims',
    frontPrompt: 'What is the "Negative Constant" instant elimination rule in Quadratic Equations?',
    backExplanation:
      'If both quadratic equations have negative constant terms (i.e. -c1 and -c2 in ax² + bx - c1 = 0 and dy² + ey - c2 = 0), each equation will have one positive root and one negative root.\n\nTherefore, the relationship is ALWAYS "Cannot be determined (CND) or x = y".\n\nYou do NOT need to calculate the factors!',
    mnemonicOrTip: 'Both constant signs negative (-c)? Answer is immediately "Relationship cannot be determined"!',
    sourceReference: 'Quadratic Equation Sign Method',
    tags: ['Quadratic Equations', 'Algebra', 'Speed Trick'],
  },
  {
    id: 'fc-quant-04',
    subject: 'Quantitative Aptitude',
    topic: 'Quadratic Equations',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'What are the final root signs for the 4 standard quadratic forms:\n1. +bx, +c\n2. -bx, +c\n3. +bx, -c\n4. -bx, -c?',
    backExplanation:
      '1. ax² + bx + c = 0 → Roots: ( - , - )\n2. ax² - bx + c = 0 → Roots: ( + , + )\n3. ax² + bx - c = 0 → Roots: ( - , + )\n4. ax² - bx - c = 0 → Roots: ( + , - )\n\n(Note: Larger factor takes the first sign, smaller factor takes the second sign).',
    mnemonicOrTip: 'If equation has "-b and +c", both roots become positive (+, +). If "+b and +c", both roots are negative (-,-).',
    sourceReference: 'Quadratic Equation Sign Method',
    tags: ['Quadratic Equations', 'Signs', 'Shortcuts'],
  },
  {
    id: 'fc-quant-05',
    subject: 'Quantitative Aptitude',
    topic: 'Simple & Compound Interest',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the formula for the difference between Compound Interest (CI) and Simple Interest (SI) for 2 years and 3 years?',
    backExplanation:
      '• For 2 Years: Diff = P × (R / 100)²\n\n• For 3 Years: Diff = P × (R / 100)² × (3 + R / 100)\n\nWhere P = Principal, R = Annual interest rate.',
    mnemonicOrTip: '2-year difference is just P × (r)². 3-year difference is (2-year diff) × (3 + R/100).',
    sourceReference: 'Commercial Arithmetic Standard Formulae',
    tags: ['Arithmetic', 'Interest', 'CI-SI Difference'],
  },
  {
    id: 'fc-quant-06',
    subject: 'Quantitative Aptitude',
    topic: 'Time & Work',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'If A completes a work in "a" days and B completes it in "b" days, how do you find their combined time without reciprocal fractions?',
    backExplanation:
      'Use the LCM / Unit Work Method:\n1. Total Work = LCM(a, b) units.\n2. Efficiency of A = Total Work / a (units/day).\n3. Efficiency of B = Total Work / b (units/day).\n4. Combined Time = Total Work / (Eff_A + Eff_B).\n\nFormula shortcut for two workers: (a × b) / (a + b) days.',
    mnemonicOrTip: 'Product divided by Sum: (a × b) / (a + b)',
    sourceReference: 'Unitary Work Efficiency Models',
    tags: ['Time and Work', 'Arithmetic', 'Efficiency'],
  },
  {
    id: 'fc-quant-07',
    subject: 'Quantitative Aptitude',
    topic: 'Mixtures & Alligation',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the fundamental formula of the Alligation Cross-Rule?',
    backExplanation:
      '(Quantity of Cheaper) / (Quantity of Dearer) = (Price of Dearer - Mean Price) / (Mean Price - Price of Cheaper)\n\nRatio = (d - m) / (m - c)\n\nCrucial Rule: All three values (Cheaper, Dearer, Mean) must be expressed in the same cost price unit and category.',
    mnemonicOrTip: 'Cross subtract: Upper Right = Dearer - Mean; Lower Right = Mean - Cheaper.',
    sourceReference: 'Alligation & Mixtures Principles',
    tags: ['Alligation', 'Arithmetic', 'Ratio'],
  },
  {
    id: 'fc-quant-08',
    subject: 'Quantitative Aptitude',
    topic: 'Speed, Time & Distance',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'In Boats and Streams, how do you calculate Still Water Speed and Stream Speed from Downstream (D) and Upstream (U) speeds?',
    backExplanation:
      '• Speed of Boat in Still Water (B) = (Downstream + Upstream) / 2 = (D + U) / 2\n\n• Speed of Current/Stream (S) = (Downstream - Upstream) / 2 = (D - U) / 2\n\nWhere D = B + S and U = B - S.',
    mnemonicOrTip: 'Boat is the average (sum / 2). Stream is the difference divided by 2.',
    sourceReference: 'Relative Motion & Kinematics',
    tags: ['Boats and Streams', 'Speed Time Distance', 'Arithmetic'],
  },

  // =========================================================================
  // REASONING ABILITY
  // =========================================================================
  {
    id: 'fc-reas-01',
    subject: 'Reasoning Ability',
    topic: 'Syllogism',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Both',
    frontPrompt: 'What are the two simultaneous conditions established by the statement: "Only a few A are B"?',
    backExplanation:
      '"Only a few A are B" ALWAYS means:\n1. Some A are B (Definite affirmative)\n2. Some A are NOT B (Definite negative)\n\nDefinite False Conclusions:\n✗ "All A being B is a possibility" (Always FALSE!)\n\nValid True Conclusions:\n✓ "Some A are not B" (Always TRUE)\n✓ "All B being A is a possibility" (Always TRUE)',
    mnemonicOrTip: '"Only a few" = Some + Some Not. A can never fully enter B!',
    sourceReference: 'Modern Banking Syllogism Framework (IBPS Standard)',
    tags: ['Syllogism', 'Only A Few', 'Deductive Logic'],
  },
  {
    id: 'fc-reas-02',
    subject: 'Reasoning Ability',
    topic: 'Syllogism',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Prelims',
    frontPrompt: 'What does "Only A is B" mean in modern banking reasoning?',
    backExplanation:
      '"Only A is B" translates to:\n"All B are A", AND B has an exclusive, restricted relationship with A.\n\nCrucial Rule: B cannot have ANY positive relationship with any other element except A! Therefore, "Some B are C is a possibility" is strictly FALSE.',
    mnemonicOrTip: '"Only A is B" = Reverse the terms to "All B are A", and lock B inside A!',
    sourceReference: 'Exclusive Predicate Logic Rules',
    tags: ['Syllogism', 'Exclusive Predicates', 'Logic'],
  },
  {
    id: 'fc-reas-03',
    subject: 'Reasoning Ability',
    topic: 'Inequalities',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'When does a coded inequality statement between two variables result in "No Definite Relation"?',
    backExplanation:
      'Whenever opposite sign symbols appear along the path between two variables (e.g. > and <, or ≥ and ≤):\nExample: A > B < C → Relationship between A and C is indefinite.\n\nIn "Either-Or" questions with opposite signs, all THREE possibilities (A > C, A = C, A < C) must be covered for Either-Or to hold true.',
    mnemonicOrTip: 'Opposite arrows facing each other (>< or <>) create a barrier: no definite comparison possible.',
    sourceReference: 'Mathematical Inequalities Deductive Logic',
    tags: ['Inequalities', 'Signs', 'Deduction'],
  },
  {
    id: 'fc-reas-04',
    subject: 'Reasoning Ability',
    topic: 'Seating Arrangement',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'In Circular Seating Arrangement, what are the left and right directions for persons facing INWARD vs OUTWARD?',
    backExplanation:
      '• Facing Inward (Towards the centre):\n  - Clockwise movement = LEFT\n  - Anti-clockwise movement = RIGHT\n\n• Facing Outward (Away from the centre):\n  - Clockwise movement = RIGHT\n  - Anti-clockwise movement = LEFT',
    mnemonicOrTip: 'Facing Inward: Watch your clock! Clockwise is LEFT.',
    sourceReference: 'Spatial Orientation Conventions',
    tags: ['Seating Arrangement', 'Circular Arrangement', 'Puzzles'],
  },
  {
    id: 'fc-reas-05',
    subject: 'Reasoning Ability',
    topic: 'Blood Relations',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'What standard diagramming symbols prevent confusion in Blood Relation family trees?',
    backExplanation:
      '• Male: [ + ] or Box [ ]\n• Female: [ - ] or Circle ( )\n• Married Couple: Double horizontal line (=)\n• Siblings: Single horizontal line (-)\n• Generations: Vertical line (|)\n\nRule: Never assume gender from a person’s name unless explicitly stated or determined by familial role!',
    mnemonicOrTip: 'Double line (=) for marriage bond, vertical line (|) for generation drop.',
    sourceReference: 'Standard Blood Relation Symbolic System',
    tags: ['Blood Relations', 'Family Tree', 'Deductive Logic'],
  },
  {
    id: 'fc-reas-06',
    subject: 'Reasoning Ability',
    topic: 'Puzzles',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Both',
    frontPrompt: 'What is the optimal strategy when solving Floor & Flat puzzles with multiple variables?',
    backExplanation:
      '1. Create a structured matrix: Floors numbered 1 (bottom) to N (top) on vertical axis; Flats (Flat 1, Flat 2) on horizontal columns.\n2. Maintain two parallel cases (Case 1 and Case 2) from the start.\n3. Map definite negative conditions immediately (e.g. "X lives on an even floor but not Flat 1").\n4. If a condition says "A lives northeast of B", A is on a higher floor AND a flat to the right of B.',
    mnemonicOrTip: 'Always run 2 cases simultaneously; eliminate the invalid case within 90 seconds.',
    sourceReference: 'Multi-Variable Floor Puzzle Architecture',
    tags: ['Puzzles', 'Floor and Flat', 'Reasoning Strategy'],
  },

  // =========================================================================
  // ENGLISH LANGUAGE
  // =========================================================================
  {
    id: 'fc-eng-01',
    subject: 'English Language',
    topic: 'Subject-Verb Agreement',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'When two subjects are joined by "Either...or", "Neither...nor", or "Not only...but also", which subject determines the verb?',
    backExplanation:
      'The verb agrees in number and person with the PROXIMATE (closest / second) subject!\n\nExamples:\n• "Neither the manager nor the clerks WERE present." (Agrees with plural "clerks")\n• "Neither the clerks nor the manager WAS present." (Agrees with singular "manager")',
    mnemonicOrTip: 'Rule of Proximity: Look only at the subject directly preceding the verb.',
    sourceReference: 'Standard English Grammatical Invariants (Wren & Martin / Banking English)',
    tags: ['Grammar', 'Subject-Verb Agreement', 'Error Spotting'],
  },
  {
    id: 'fc-eng-02',
    subject: 'English Language',
    topic: 'Subject-Verb Agreement',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'When two subjects are connected by "as well as", "along with", "together with", "accompanied by", or "in addition to", which subject governs the verb?',
    backExplanation:
      'The verb agrees STRICTLY with the FIRST subject!\n\nExample:\n• "The Prime Minister, along with his cabinet ministers, HAS arrived." (Singular verb "has" agrees with "The Prime Minister", ignoring plural "ministers").',
    mnemonicOrTip: 'First come, first served! Intervening phrases enclosed by commas do not change the first subject.',
    sourceReference: 'Parenthetical Subject Rules in English Syntax',
    tags: ['Grammar', 'Subject-Verb Agreement', 'Error Detection'],
  },
  {
    id: 'fc-eng-03',
    subject: 'English Language',
    topic: 'Conditional Sentences',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the Third Conditional (Past Unreal) formula frequently tested in banking Error Spotting?',
    backExplanation:
      'Formula: If + Past Perfect (had + V3) , Subject + would/could/might + have + V3\n\nExample:\n✓ "If the RBI had intervened earlier, the currency depreciation WOULD HAVE BEEN mitigated."\n\nCommon Exam Trap:\n✗ "If the RBI would have intervened..." (NEVER use "would have" in the "if" clause!).',
    mnemonicOrTip: 'No "would" in the "if" hood! "If had done... would have happened".',
    sourceReference: 'Conditional Mood & Subjunctive Construction',
    tags: ['Grammar', 'Conditionals', 'Error Spotting'],
  },
  {
    id: 'fc-eng-04',
    subject: 'English Language',
    topic: 'Vocabulary & Root Words',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Both',
    frontPrompt: 'What do the Latin roots "LUC / LUM" and "BEN / BENE" mean, and what high-yield banking editorial words contain them?',
    backExplanation:
      '• LUC / LUM = Light, Clear\n  - Lucid (clear, easily understood)\n  - Elucidate (make something clear, explain)\n  - Pellucid (translucently clear)\n\n• BEN / BENE = Good, Well\n  - Beneficent (doing good, charitable)\n  - Benevolent (well-meaning, kindly)\n  - Benign (favourable, non-harmful)',
    mnemonicOrTip: 'LUC = Light shines clearly. BENE = Benefit is good.',
    sourceReference: 'Etymology & Editorial Vocabulary',
    tags: ['Vocabulary', 'Roots', 'Reading Comprehension'],
  },
  {
    id: 'fc-eng-05',
    subject: 'English Language',
    topic: 'Prepositional Idioms',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'What are the correct fixed prepositions for: Refrain, Accused, Abide, Comply, and Prohibit?',
    backExplanation:
      '• Refrain + FROM (doing something)\n• Accused + OF (a crime / offense)\n• Abide + BY (rules / decisions)\n• Comply + WITH (regulations)\n• Prohibit + FROM (doing something)\n\nFrequent trap: Writing "Refrain to" or "Comply to" (both are grammatically wrong).',
    mnemonicOrTip: 'Refrain from, comply with, abide by, accused of.',
    sourceReference: 'Fixed Prepositional Collocations in Banking Exams',
    tags: ['Prepositions', 'Grammar', 'Filler Words'],
  },

  // =========================================================================
  // BANKING AWARENESS
  // =========================================================================
  {
    id: 'fc-bank-01',
    subject: 'Banking Awareness',
    topic: 'Monetary Policy & RBI',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the Monetary Policy Committee (MPC) composition, voting structure, and inflation targeting mandate?',
    backExplanation:
      '• Composition: 6 members (3 from RBI including the Governor as Chairperson + 3 external members appointed by Central Government).\n• Mandate: Maintain CPI headline inflation at 4% with a tolerance band of +/- 2% (2% to 6%).\n• Quorum & Voting: Quorum is 4 members. Each member has 1 vote; RBI Governor has a casting vote in case of a tie.\n• Frequency: Meets at least 4 times a year.',
    mnemonicOrTip: 'Mandate: 4% ± 2% (Range 2% to 6%). 6 members (3 RBI + 3 Govt).',
    sourceReference: 'RBI Act, 1934 (Section 45ZB) & Monetary Policy Framework',
    tags: ['RBI', 'Monetary Policy', 'Inflation Target'],
  },
  {
    id: 'fc-bank-02',
    subject: 'Banking Awareness',
    topic: 'Liquidity Ratios',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the statutory difference between Cash Reserve Ratio (CRR) and Statutory Liquidity Ratio (SLR)?',
    backExplanation:
      '• Cash Reserve Ratio (CRR):\n  - Percentage of Net Demand and Time Liabilities (NDTL) banks must hold strictly in CASH with the RBI.\n  - RBI pays ZERO interest on CRR balances.\n  - Governed under Section 42(1) of RBI Act, 1934.\n\n• Statutory Liquidity Ratio (SLR):\n  - Percentage of NDTL banks must maintain with THEMSELVES in liquid assets (Gold, Cash, approved Government Securities).\n  - Banks earn return/interest on G-Sec holdings.\n  - Governed under Section 24 of Banking Regulation Act, 1949.',
    mnemonicOrTip: 'CRR is kept with RBI (earns 0%). SLR is kept with Bank itself (earns interest on G-Secs).',
    sourceReference: 'RBI Act 1934 & Banking Regulation Act 1949',
    tags: ['CRR', 'SLR', 'Liquidity Management'],
  },
  {
    id: 'fc-bank-03',
    subject: 'Banking Awareness',
    topic: 'Deposit Insurance',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is DICGC, its ownership, and the maximum deposit insurance coverage per depositor?',
    backExplanation:
      '• Full Form: Deposit Insurance and Credit Guarantee Corporation.\n• Ownership: 100% subsidiary of the Reserve Bank of India (RBI).\n• Maximum Insurance Cover: ₹5 Lakh per depositor per bank (including both Principal and Interest) across all branches of that bank in same capacity.\n• Applicable to: Commercial banks, Regional Rural Banks (RRBs), Local Area Banks, and Cooperative Banks.',
    mnemonicOrTip: '₹5 Lakh per depositor per bank, fully owned by RBI.',
    sourceReference: 'DICGC Act, 1961 (amended 2021)',
    tags: ['DICGC', 'Deposit Insurance', 'Banking Regulation'],
  },
  {
    id: 'fc-bank-04',
    subject: 'Banking Awareness',
    topic: 'Priority Sector Lending (PSL)',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Both',
    frontPrompt: 'What is the overall Priority Sector Lending (PSL) target for Domestic Scheduled Commercial Banks and Foreign Banks (≥20 branches)?',
    backExplanation:
      '• Overall Target: 40% of Adjusted Net Bank Credit (ANBC) or Credit Equivalent Amount of Off-Balance Sheet Exposure (CEOBE), whichever is higher.\n\nSub-targets within 40%:\n- Agriculture: 18% (with 10% specifically for Small & Marginal Farmers)\n- Micro Enterprises: 7.5%\n- Weaker Sections: 12%\n\n• RRBs & Small Finance Banks (SFBs) have an overall PSL target of 75%!',
    mnemonicOrTip: 'Commercial banks: 40% PSL. RRBs & SFBs: 75% PSL.',
    sourceReference: 'RBI Master Directions - Priority Sector Lending (Updated 2024)',
    tags: ['PSL', 'Priority Sector Lending', 'ANBC'],
  },
  {
    id: 'fc-bank-05',
    subject: 'Banking Awareness',
    topic: 'Regulatory Frameworks',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Both',
    frontPrompt: 'What are the three core parameters monitored under the Prompt Corrective Action (PCA) framework for banks?',
    backExplanation:
      'The Revised PCA Framework by RBI monitors three key indicators:\n1. Capital to Risk-weighted Assets Ratio (CRAR) / Common Equity Tier 1 (CET1) Ratio\n2. Net Non-Performing Assets (Net NPA) Ratio\n3. Leverage Ratio (Tier 1 Capital / Total Exposure)\n\nTriggering threshold breach restricts dividend distribution, branch expansion, and management compensation.',
    mnemonicOrTip: 'Three Pillars of PCA: Capital (CRAR), Asset Quality (Net NPA), and Leverage Ratio.',
    sourceReference: 'RBI Revised Prompt Corrective Action (PCA) Framework',
    tags: ['PCA', 'NPA', 'Bank Health', 'Regulations'],
  },
  {
    id: 'fc-bank-06',
    subject: 'Banking Awareness',
    topic: 'Payment Systems',
    examTarget: 'All Banking Exams',
    stage: 'Prelims',
    frontPrompt: 'What are the minimum and maximum transaction limits for RTGS and NEFT in India?',
    backExplanation:
      '• Real Time Gross Settlement (RTGS):\n  - Minimum Transaction Limit: ₹2,00,000 (₹2 Lakh)\n  - Maximum Limit: No upper ceiling\n  - Timing: Available 24x7x365\n\n• National Electronic Funds Transfer (NEFT):\n  - Minimum Limit: No minimum limit (₹1)\n  - Maximum Limit: No upper ceiling (walk-in cash customers without account capped at ₹50,000)\n  - Timing: 24x7x365 in half-hourly batches.',
    mnemonicOrTip: 'RTGS is for large values: Minimum ₹2 Lakh. NEFT has NO minimum.',
    sourceReference: 'RBI Payment & Settlement Systems Directives',
    tags: ['RTGS', 'NEFT', 'Payment Systems'],
  },

  // =========================================================================
  // GENERAL AWARENESS & ECONOMY
  // =========================================================================
  {
    id: 'fc-ga-01',
    subject: 'General Awareness',
    topic: 'Capital Adequacy & Basel Norms',
    examTarget: 'IBPS PO / SBI PO',
    stage: 'Mains',
    frontPrompt: 'Under RBI guidelines for Basel III, what is the minimum Capital to Risk-Weighted Assets Ratio (CRAR) for Indian Scheduled Commercial Banks?',
    backExplanation:
      '• Minimum Total Capital (CRAR): 9.0% of Risk-Weighted Assets.\n• Capital Conservation Buffer (CCB): 2.5% of Common Equity Tier 1 (CET1).\n• Total Capital + CCB requirement for Indian banks: 11.5% (9% + 2.5%).\n\nNote: The Basel Committee baseline is 8% + 2.5% = 10.5%, but RBI enforces a stricter 9% + 2.5% = 11.5% prudential requirement for Indian banks.',
    mnemonicOrTip: 'Global Basel: 8% base. RBI India: 9% base + 2.5% CCB = 11.5% total.',
    sourceReference: 'RBI Master Circular - Basel III Capital Regulations',
    tags: ['Basel III', 'Capital Adequacy', 'CRAR'],
  },
  {
    id: 'fc-ga-02',
    subject: 'General Awareness',
    topic: 'Union Budget & Fiscal Deficit',
    examTarget: 'All Banking Exams',
    stage: 'Mains',
    frontPrompt: 'What is the definition and formula of Fiscal Deficit in the Union Budget?',
    backExplanation:
      'Fiscal Deficit is the excess of total government expenditure over total receipts excluding borrowings:\n\nFiscal Deficit = Total Budget Expenditure - (Revenue Receipts + Non-Debt Capital Receipts)\n\nOr simply: Total Borrowings required by the government during the fiscal year.\nIt indicates the total financing requirements of the government.',
    mnemonicOrTip: 'Fiscal Deficit = Total Expenditure minus all receipts EXCEPT borrowings.',
    sourceReference: 'Ministry of Finance - Budget Documents & FRBM Act',
    tags: ['Budget', 'Fiscal Deficit', 'Economy'],
  },
  {
    id: 'fc-ga-03',
    subject: 'General Awareness',
    topic: 'Financial Inclusion',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the RBI Financial Inclusion Index (FI-Index) and what are its three weighted parameters?',
    backExplanation:
      'The FI-Index captures the extent of financial inclusion across India on a scale of 0 to 100 (where 0 is complete exclusion, 100 is complete inclusion). Published annually in July.\n\nThree Dimensions & Weights:\n1. Access (35% weight)\n2. Usage (45% weight)\n3. Quality (20% weight)\n\nUniquely, the index does not rely on a base year.',
    mnemonicOrTip: 'Access (35) + Usage (45) + Quality (20) = 100% FI-Index.',
    sourceReference: 'RBI Financial Inclusion Index Reports',
    tags: ['Financial Inclusion', 'FI-Index', 'RBI'],
  },

  // =========================================================================
  // CURRENT AFFAIRS
  // =========================================================================
  {
    id: 'fc-ca-01',
    subject: 'Current Affairs',
    topic: 'RBI Regulations & Updates',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'What is the increased transaction limit for UPI Lite and UPI 123Pay introduced by RBI in October 2024?',
    backExplanation:
      '• UPI Lite Wallet Limit: Enhanced from ₹2,000 to ₹5,000 per wallet.\n• UPI Lite Per-Transaction Limit: Enhanced from ₹500 to ₹1,000 per transaction.\n• UPI 123Pay (for feature phones): Per-transaction limit increased from ₹5,000 to ₹10,000.\n\nWhy it matters: Banking exams heavily test numerical limit updates on digital retail payments.',
    mnemonicOrTip: 'UPI Lite wallet: ₹5,000. Per transaction: ₹1,000. Feature phone 123Pay: ₹10,000.',
    sourceReference: 'RBI Statement on Developmental and Regulatory Policies, Oct 2024',
    tags: ['UPI', 'RBI Updates', 'Digital Payments'],
  },
  {
    id: 'fc-ca-02',
    subject: 'Current Affairs',
    topic: 'Monetary Policy Updates',
    examTarget: 'All Banking Exams',
    stage: 'Both',
    frontPrompt: 'In October 2024, what major change did the RBI Monetary Policy Committee (MPC) make to its policy stance?',
    backExplanation:
      '• Policy Repo Rate: Kept unchanged at 6.50%.\n• Policy Stance: Shifted from "Withdrawal of Accommodation" to "NEUTRAL" after 2.5 years!\n\nImplication: A neutral stance gives the committee flexibility to move policy rates in either direction based on domestic inflation trajectories and global growth developments.',
    mnemonicOrTip: 'October 2024 MPC: Repo held at 6.50%, Stance changed to NEUTRAL.',
    sourceReference: 'RBI Monetary Policy Statement (October 9, 2024)',
    tags: ['Monetary Policy', 'Repo Rate', 'Current Affairs'],
  },
  {
    id: 'fc-ca-03',
    subject: 'Current Affairs',
    topic: 'Government Schemes',
    examTarget: 'All Banking Exams',
    stage: 'Mains',
    frontPrompt: 'What is the enhanced loan limit under the Pradhan Mantri Mudra Yojana (PMMY) announced in Union Budget 2024-25?',
    backExplanation:
      'A new "Tarun Plus" category was established:\n• The loan limit for entrepreneurs who have successfully repaid previous Tarun loans was doubled from ₹10 Lakh to ₹20 Lakh!\n\nMudra Tiers:\n- Shishu: Up to ₹50,000\n- Kishore: ₹50,001 to ₹5 Lakh\n- Tarun: ₹5 Lakh to ₹10 Lakh\n- Tarun Plus: ₹10 Lakh to ₹20 Lakh.',
    mnemonicOrTip: 'Tarun Plus extends Mudra cap to ₹20 Lakh for proven borrowers.',
    sourceReference: 'Union Budget 2024-25 & Ministry of Finance Notification',
    tags: ['Mudra Yojana', 'Government Schemes', 'MSME'],
  },
];
