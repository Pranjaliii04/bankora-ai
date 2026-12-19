/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeDifficulty, PracticeQuestion, PracticeTopicInfo } from '../types/practice.ts';

export const ENGLISH_TOPICS_LIST: PracticeTopicInfo[] = [
  {
    id: 'reading-comprehension',
    name: 'Reading Comprehension',
    shortTag: 'Passages & Inferences',
    description: 'Banking, macroeconomic developments, fintech evolution, tone analysis, and contextual vocabulary in reading passages.',
    weightage: 'Core (8-10 Qs in Prelims / 12-15 Qs in Mains)',
  },
  {
    id: 'cloze-test',
    name: 'Cloze Test',
    shortTag: 'Passage Fillers',
    description: 'Paragraphs with numbered blanks requiring grammatical precision, contextual collocations, and tone alignment.',
    weightage: 'High (5-7 Qs in Prelims)',
  },
  {
    id: 'error-detection',
    name: 'Error Detection',
    shortTag: 'Grammar Rules',
    description: 'Spotting grammatical errors across sentence segments: subject-verb agreement, modifiers, tenses, and prepositions.',
    weightage: 'High (5 Qs in Prelims)',
  },
  {
    id: 'sentence-improvement',
    name: 'Sentence Improvement',
    shortTag: 'Syntax & Phrasing',
    description: 'Replacing underlined or bracketed phrases with grammatically superior, idiomatic constructions.',
    weightage: 'Moderate (4-5 Qs in Prelims & Mains)',
  },
  {
    id: 'fill-in-blanks',
    name: 'Fill in the Blanks',
    shortTag: 'Single & Double Fillers',
    description: 'Selecting contextually and syntactically fitting words for single and double blank statements in economic contexts.',
    weightage: 'High (4-6 Qs in Prelims)',
  },
  {
    id: 'para-jumbles',
    name: 'Para Jumbles',
    shortTag: 'Paragraph Cohesion',
    description: 'Arranging 5-6 independent sentences into a logically coherent, sequentially sound narrative paragraph.',
    weightage: 'High (5 Qs in Prelims & Mains)',
  },
  {
    id: 'sentence-rearrangement',
    name: 'Sentence Rearrangement',
    shortTag: 'Split Sentence Order',
    description: 'Reordering four or five disjointed fragments of a single sentence to restore structural and grammatical integrity.',
    weightage: 'Moderate (4-5 Qs in Prelims)',
  },
  {
    id: 'vocab-word-usage',
    name: 'Vocabulary and Word Usage',
    shortTag: 'Contextual Word Sense',
    description: 'Identifying appropriate usage of specific banking and literary vocabulary across multiple sentence contexts.',
    weightage: 'Moderate (3-5 Qs in Prelims & Mains)',
  },
  {
    id: 'phrase-replacement',
    name: 'Phrase Replacement',
    shortTag: 'Idioms & Phrasal Verbs',
    description: 'Testing correct usage of phrasal verbs, formal business collocations, and idiomatic expressions.',
    weightage: 'Moderate (3-4 Qs in Prelims)',
  },
  {
    id: 'spelling-word-correction',
    name: 'Spelling and Word Correction',
    shortTag: 'Orthography & Inappropriate Words',
    description: 'Identifying misspelled or contextually inappropriate words highlighted within banking communications.',
    weightage: 'Moderate (3-5 Qs in Prelims)',
  },
];

export const ENGLISH_QUESTIONS_POOL: PracticeQuestion[] = [
  // ==========================================
  // TOPIC 1: READING COMPREHENSION
  // ==========================================
  {
    id: 'rc-01',
    topicId: 'reading-comprehension',
    topicName: 'Reading Comprehension',
    difficulty: 'Easy',
    passageContext:
      'Digital payments in India have witnessed exponential growth following the introduction of the Unified Payments Interface (UPI). By bridging the divide between conventional bank accounts and mobile devices, UPI transformed retail transactions from cash-dependent operations into near-instantaneous digital settlements. Small merchant establishments, which historically resisted point-of-sale terminal installations due to rental fees and merchant discount rates, readily adopted QR-code based peer-to-merchant systems. Consequently, transaction velocity surged, and micro-merchants established digital footprints that commercial lenders now evaluate for working capital credit assessment.',
    questionText:
      'According to the passage, what primary factor previously deterred small merchant establishments from adopting electronic payment terminals?',
    options: [
      'Lack of smartphone accessibility among rural customers',
      'Rental fees and merchant discount rates associated with point-of-sale terminals',
      'Regulatory prohibitions imposed by the central monetary authority',
      'Unwillingness of retail consumers to accept digital paper receipts',
    ],
    correctOptionIndex: 1,
    explanation:
      'The passage explicitly mentions: "Small merchant establishments, which historically resisted point-of-sale terminal installations due to rental fees and merchant discount rates, readily adopted QR-code based peer-to-merchant systems." Therefore, Option B is the direct and accurate answer.',
  },
  {
    id: 'rc-02',
    topicId: 'reading-comprehension',
    topicName: 'Reading Comprehension',
    difficulty: 'Moderate',
    passageContext:
      'Central banks worldwide face an intricate balancing act when utilizing interest rate levers to manage post-pandemic price pressures. Aggressive rate hikes undeniably stifle aggregate demand and suppress runaway inflation expectations; however, they simultaneously elevate sovereign borrowing costs and threaten financial stability by reducing the market value of banks\' fixed-rate sovereign bond holdings. If lenders do not insulate their balance sheets through interest-rate hedging derivatives or hold-to-maturity classifications, unrealized mark-to-market losses can erode regulatory capital buffers, precipitating credit contractions across productive sectors.',
    questionText:
      'Which of the following inferences can be logically drawn regarding the impact of aggressive policy rate increases on commercial banks?',
    options: [
      'Aggressive rate hikes permanently eliminate the risk of bad loans in commercial credit books.',
      'Banks holding unhedged fixed-rate government securities may experience balance sheet pressure through unrealized mark-to-market valuation losses.',
      'Central banks mandate all domestic financial institutions to liquidate their sovereign debt portfolios immediately.',
      'Higher interest rates invariably result in greater liquidity across all retail loan sectors.',
    ],
    correctOptionIndex: 1,
    explanation:
      'The passage states that rate hikes "elevate sovereign borrowing costs and threaten financial stability by reducing the market value of banks\' fixed-rate sovereign bond holdings" and that unhedged losses can "erode regulatory capital buffers". Option B accurately captures this direct logical inference.',
  },
  {
    id: 'rc-03',
    topicId: 'reading-comprehension',
    topicName: 'Reading Comprehension',
    difficulty: 'Difficult',
    passageContext:
      'Financial inclusion initiatives have shifted from merely opening basic savings accounts to fostering sustained account usage and digital financial literacy. While biometric identification and zero-balance banking drives successfully brought millions into the formalized financial perimeter, a significant fraction of these newly opened accounts remained dormant or were utilized solely as pass-through conduits for government welfare subventions. True inclusion mandates that low-income households access tailored micro-insurance products, emergency credit lines, and micro-pension vehicles to weather idiosyncratic economic shocks without falling prey to informal, usurious moneylenders.',
    questionText:
      'What does the author suggest is the fundamental distinction between introductory financial inclusion and true financial inclusion?',
    options: [
      'Introductory inclusion relies solely on physical currency, while true inclusion eliminates cash entirely.',
      'Introductory inclusion focuses on account proliferation, whereas true inclusion encompasses active utilization of credit, insurance, and long-term security instruments.',
      'True inclusion requires private commercial banks to assume all informal moneylending debts unconditionally.',
      'Introductory inclusion mandates stock market participation, while true inclusion prioritizes gold reserves.',
    ],
    correctOptionIndex: 1,
    explanation:
      'The passage highlights that early initiatives were about "opening basic savings accounts" which often remained dormant, whereas "true inclusion mandates that low-income households access tailored micro-insurance products, emergency credit lines, and micro-pension vehicles". Hence, Option B accurately identifies the fundamental distinction.',
  },

  // ==========================================
  // TOPIC 2: CLOZE TEST
  // ==========================================
  {
    id: 'cloze-01',
    topicId: 'cloze-test',
    topicName: 'Cloze Test',
    difficulty: 'Easy',
    passageContext:
      'Microfinance institutions play an indispensable role in extending credit to underserved demographics. By offering collateral-free microloans, they help rural entrepreneurs (1) ________ their small-scale ventures. However, excessive borrowing across multiple lenders remains a hazard that regulatory authorities continuously strive to (2) ________. As a result, credit information bureaus have been mandated to track rural borrowing histories meticulously.',
    questionText:
      'Select the most appropriate word that fits blank (1) grammatically and contextually.',
    options: [
      'expand',
      'diminish',
      'prohibit',
      'stagnate',
    ],
    correctOptionIndex: 0,
    explanation:
      'The sentence discusses providing microloans to help rural entrepreneurs grow their businesses. "Expand" correctly conveys fostering and growing small-scale ventures. "Diminish", "prohibit", and "stagnate" create contradictory or negative meanings. Hence, Option A is correct.',
  },
  {
    id: 'cloze-02',
    topicId: 'cloze-test',
    topicName: 'Cloze Test',
    difficulty: 'Moderate',
    passageContext:
      'Microfinance institutions play an indispensable role in extending credit to underserved demographics. By offering collateral-free microloans, they help rural entrepreneurs (1) expand their small-scale ventures. However, excessive borrowing across multiple lenders remains a hazard that regulatory authorities continuously strive to (2) ________. As a result, credit information bureaus have been mandated to track rural borrowing histories meticulously.',
    questionText:
      'Select the most appropriate word that fits blank (2) grammatically and contextually.',
    options: [
      'exacerbate',
      'mitigate',
      'instigate',
      'neglect',
    ],
    correctOptionIndex: 1,
    explanation:
      'Regulatory authorities aim to reduce or alleviate risks and hazards. "Mitigate" means to make something less severe or dangerous, which perfectly matches regulatory objectives. "Exacerbate" (make worse) and "instigate" (provoke) contradict the sentence. Hence, Option B is correct.',
  },
  {
    id: 'cloze-03',
    topicId: 'cloze-test',
    topicName: 'Cloze Test',
    difficulty: 'Difficult',
    passageContext:
      'To build resilience against systemic shocks, modern banking frameworks emphasize proactive capital adequacy. Regulators require financial entities to maintain countercyclical capital buffers during periods of rapid credit expansion. This mechanism ensures that institutions accumulate capital surplus during economic booms, which can then be seamlessly (3) ________ to absorb losses during acute economic recessions.',
    questionText:
      'Select the most appropriate word to fit blank (3) in the passage above.',
    options: [
      'depleted',
      'deployed',
      'confiscated',
      'ostracized',
    ],
    correctOptionIndex: 1,
    explanation:
      '"Deployed" means brought into effective action or utilized purposefully to achieve an objective (absorbing losses). "Depleted" is passive exhaustion rather than intentional buffer use, "confiscated" implies seizure, and "ostracized" means socially excluded. Option B is precise.',
  },

  // ==========================================
  // TOPIC 3: ERROR DETECTION
  // ==========================================
  {
    id: 'error-01',
    topicId: 'error-detection',
    topicName: 'Error Detection',
    difficulty: 'Easy',
    questionText:
      'Read the sentence to find out whether there is any grammatical error in it. If there is no error, mark "No error":\n\n"Neither the chief financial officer (A) / nor the internal audit directors (B) / was aware of the discrepancy (C) / in the statutory liquidity ledger. (D) / No error (E)"',
    options: [
      'Part (A)',
      'Part (B)',
      'Part (C) - "was aware" should be "were aware"',
      'Part (D)',
    ],
    correctOptionIndex: 2,
    explanation:
      'Grammar Rule: When two subjects are connected by "neither... nor" or "either... or", the verb agrees in number with the subject closest to it (proximity rule). Here, the subject closest to the verb is plural ("the internal audit directors"). Therefore, the singular auxiliary verb "was" must be replaced with the plural "were". Correct answer is Part (C).',
  },
  {
    id: 'error-02',
    topicId: 'error-detection',
    topicName: 'Error Detection',
    difficulty: 'Moderate',
    questionText:
      'Read the sentence to find out which segment contains a grammatical error:\n\n"The committee, along with its external economic advisors, (A) / have recommended an immediate upward revision (B) / in the benchmark repo rate (C) / to curtail accelerating domestic inflation. (D) / No error (E)"',
    options: [
      'Part (A)',
      'Part (B) - "have recommended" should be "has recommended"',
      'Part (C)',
      'Part (D)',
    ],
    correctOptionIndex: 1,
    explanation:
      'Grammar Rule: When a subject is joined with other nouns or pronouns using parenthetical connectors such as "along with", "as well as", "together with", or "in addition to", the verb agrees with the primary subject preceding the phrase. Here, the primary subject is singular ("The committee"), so the verb must be singular ("has recommended", not "have recommended"). Correct answer is Part (B).',
  },
  {
    id: 'error-03',
    topicId: 'error-detection',
    topicName: 'Error Detection',
    difficulty: 'Difficult',
    questionText:
      'Identify the part containing the grammatical error:\n\n"Scarcely had the regional rural bank announced (A) / its revised interest rates on term deposits (B) / than hundreds of prospective depositors (C) / queued outside the head office branch. (D) / No error (E)"',
    options: [
      'Part (A)',
      'Part (B)',
      'Part (C) - "than" should be replaced with "when"',
      'Part (D)',
    ],
    correctOptionIndex: 2,
    explanation:
      'Grammar Rule: Correlative conjunctions must follow their exact correlative pairs. "Scarcely... when" and "Hardly... when" are standard correlative pairs. "No sooner... than" uses "than". Because the sentence begins with "Scarcely had...", the connector linking the secondary clause must be "when", not "than". Correct answer is Part (C).',
  },

  // ==========================================
  // TOPIC 4: SENTENCE IMPROVEMENT
  // ==========================================
  {
    id: 'si-01',
    topicId: 'sentence-improvement',
    topicName: 'Sentence Improvement',
    difficulty: 'Easy',
    questionText:
      'Select the option that best improves the bracketed segment of the sentence:\n\n"If the bank\'s compliance division [had took timely action], the fraudulent transaction could have been prevented."',
    options: [
      'had taken timely action',
      'has took timely action',
      'would take timely action',
      'No improvement required',
    ],
    correctOptionIndex: 0,
    explanation:
      'Grammar Rule: In third conditional sentences ("If + past perfect, would/could have + V3"), the past perfect requires the auxiliary verb "had" followed by the past participle (V3) form of the main verb. The past participle of "take" is "taken" ("take - took - taken"). Thus, "had taken timely action" is the only grammatically correct improvement. Option A is correct.',
  },
  {
    id: 'si-02',
    topicId: 'sentence-improvement',
    topicName: 'Sentence Improvement',
    difficulty: 'Moderate',
    questionText:
      'Improve the bracketed phrase in the statement below:\n\n"The managing director insisted that each branch manager [submits their quarterly expenditure audit] before Friday evening."',
    options: [
      'submit his or her quarterly expenditure audit',
      'submitted their quarterly expenditure audit',
      'submitting their quarterly expenditure audit',
      'No improvement required',
    ],
    correctOptionIndex: 0,
    explanation:
      'Grammar Rule: Two rules apply here: 1) Mandative subjunctive mood: verbs of demand/insistence (e.g. "insisted that...") take the base form of the verb ("submit", not "submits"). 2) Agreement with singular quantifier: "each branch manager" is singular, so the possessive pronoun should formally be "his or her". Hence, "submit his or her quarterly expenditure audit" is the correct formulation.',
  },
  {
    id: 'si-03',
    topicId: 'sentence-improvement',
    topicName: 'Sentence Improvement',
    difficulty: 'Difficult',
    questionText:
      'Select the option that corrects the bracketed phrase:\n\n"Not only the credit assessment team [identified the borrower\'s hidden liabilities] but also uncovered several undisclosed offshore shell accounts."',
    options: [
      'did the credit assessment team identify the borrower\'s hidden liabilities',
      'the credit assessment team not only identified the borrower\'s hidden liabilities',
      'identified the borrower\'s hidden liabilities not only',
      'No improvement required',
    ],
    correctOptionIndex: 1,
    explanation:
      'Grammar Rule: Parallel structure with correlative conjunctions ("not only... but also"). Both parts must introduce parallel grammatical elements. In the original sentence, "Not only" precedes the subject noun phrase, whereas "but also" precedes a verb phrase ("uncovered..."). By placing the subject first ("The credit assessment team not only identified... but also uncovered..."), both "not only" and "but also" govern coordinate verbs ("identified" and "uncovered"). Correct answer is Option B.',
  },

  // ==========================================
  // TOPIC 5: FILL IN THE BLANKS
  // ==========================================
  {
    id: 'fib-01',
    topicId: 'fill-in-blanks',
    topicName: 'Fill in the Blanks',
    difficulty: 'Easy',
    questionText:
      'Select the most suitable word to fill the blank:\n\n"To ensure complete transparency, commercial banks are legally mandated to ________ all material financial disclosures on their public websites."',
    options: [
      'publish',
      'suppress',
      'withhold',
      'fabricate',
    ],
    correctOptionIndex: 0,
    explanation:
      'Context: The sentence mentions "ensure complete transparency" and "legally mandated disclosures". "Publish" (make publicly available) is the only word consistent with transparency and statutory compliance. "Suppress", "withhold", and "fabricate" mean concealing or falsifying information.',
  },
  {
    id: 'fib-02',
    topicId: 'fill-in-blanks',
    topicName: 'Fill in the Blanks',
    difficulty: 'Moderate',
    questionText:
      'Select the pair of words that best completes the sentence:\n\n"The Monetary Policy Committee decided to ________ the benchmark lending rate by 25 basis points in an effort to ________ inflationary pressures in the economy."',
    options: [
      'raise / curb',
      'slash / stimulate',
      'escalate / exacerbate',
      'freeze / ignite',
    ],
    correctOptionIndex: 0,
    explanation:
      'In central banking economics, raising benchmark lending rates increases borrowing costs and dampens aggregate spending, which serves to "curb" (restrain/control) inflationary pressures. "Raise / curb" is logically and contextually consistent. Option A is correct.',
  },
  {
    id: 'fib-03',
    topicId: 'fill-in-blanks',
    topicName: 'Fill in the Blanks',
    difficulty: 'Difficult',
    questionText:
      'Choose the appropriate word pair for both blanks:\n\n"Despite the prevailing market ________, the public sector bank managed to maintain a ________ capital adequacy ratio throughout the fiscal year."',
    options: [
      'turbulence / robust',
      'stability / vulnerable',
      'serenity / precarious',
      'equilibrium / fragile',
    ],
    correctOptionIndex: 0,
    explanation:
      'The word "Despite" indicates a contrast between challenging external conditions and the bank\'s successful internal financial health. "Turbulence" (upheaval/instability) contrasts logically with maintaining a "robust" (strong/resilient) capital adequacy ratio. Other pairs lack this contrastive coherence.',
  },

  // ==========================================
  // TOPIC 6: PARA JUMBLES
  // ==========================================
  {
    id: 'pj-01',
    topicId: 'para-jumbles',
    topicName: 'Para Jumbles',
    difficulty: 'Easy',
    passageContext:
      '[A] This unprecedented digital transformation significantly reduced wait times across urban and semi-urban bank branches.\n[B] Consequently, routine cash deposits and withdrawals could be completed in seconds without teller intervention.\n[C] In the late 1990s, Indian commercial banks initiated large-scale computerization of their branch networks.\n[D] Shortly thereafter, Automated Teller Machines (ATMs) were deployed extensively across commercial centres.',
    questionText:
      'Which of the following represents the correct and logically coherent sequence of the four sentences above?',
    options: [
      'C - D - B - A',
      'A - C - D - B',
      'D - B - C - A',
      'C - A - D - B',
    ],
    correctOptionIndex: 0,
    explanation:
      'Sentence C introduces the foundational event ("In the late 1990s, Indian commercial banks initiated large-scale computerization...").\nSentence D follows chronologically ("Shortly thereafter, Automated Teller Machines were deployed...").\nSentence B describes the immediate operational outcome of ATMs ("Consequently, routine cash deposits... could be completed in seconds without teller intervention").\nSentence A concludes with the overarching impact ("This unprecedented digital transformation significantly reduced wait times...").\nHence, the correct sequence is C - D - B - A.',
  },
  {
    id: 'pj-02',
    topicId: 'para-jumbles',
    topicName: 'Para Jumbles',
    difficulty: 'Moderate',
    passageContext:
      '[A] However, sudden surges in crude oil import prices began widening the current account deficit.\n[B] Strong foreign portfolio inflows had initially bolstered foreign exchange reserves to historic highs.\n[C] To stabilize the domestic currency against depreciation, the central bank initiated targeted spot-market interventions.\n[D] These combined defensive measures successfully insulated the domestic financial sector from speculative shocks.',
    questionText:
      'Which of the four sentences serves as the opening (first) statement of the paragraph?',
    options: [
      'Sentence A',
      'Sentence B',
      'Sentence C',
      'Sentence D',
    ],
    correctOptionIndex: 1,
    explanation:
      'Sentence B is an independent introductory statement that establishes the background context ("Strong foreign portfolio inflows had initially bolstered foreign exchange reserves..."). Sentence A starts with the contrast marker "However", Sentence C presents a reaction to the widening deficit, and Sentence D references "These combined defensive measures" as a conclusion. Thus, Sentence B is the opening statement.',
  },
  {
    id: 'pj-03',
    topicId: 'para-jumbles',
    topicName: 'Para Jumbles',
    difficulty: 'Difficult',
    passageContext:
      '[A] Non-performing assets (NPAs) pose severe impediments to credit cycle transmission in developing economies.\n[B] When commercial balance sheets become clogged with distressed corporate debt, lenders turn risk-averse.\n[C] As a direct consequence, fresh credit flow to viable micro, small, and medium enterprises decelerates.\n[D] To resolve this structural logjam, specialized bad banks are established to absorb and resolve stressed exposures.',
    questionText:
      'What is the logical order of the four sentences?',
    options: [
      'A - B - C - D',
      'B - C - A - D',
      'D - A - B - C',
      'A - D - B - C',
    ],
    correctOptionIndex: 0,
    explanation:
      'Sentence A introduces the macro issue (NPAs impeding credit transmission).\nSentence B explains what happens when balance sheets get clogged with distressed debt (lenders turn risk-averse).\nSentence C states the direct consequence on small enterprises (fresh credit flow decelerates).\nSentence D provides the policy resolution to the problem (establishing bad banks to absorb stressed assets).\nThe flow is Problem -> Mechanism -> Consequence -> Solution (A - B - C - D).',
  },

  // ==========================================
  // TOPIC 7: SENTENCE REARRANGEMENT
  // ==========================================
  {
    id: 'sr-01',
    topicId: 'sentence-rearrangement',
    topicName: 'Sentence Rearrangement',
    difficulty: 'Easy',
    questionText:
      'Rearrange the following parts to form a grammatically correct and meaningful sentence:\n\n[P] to prevent unauthorized access\n[Q] the banking application mandates\n[R] two-factor biometric authentication\n[S] for all retail high-value transactions',
    options: [
      'Q - R - S - P',
      'P - S - Q - R',
      'R - Q - P - S',
      'S - P - R - Q',
    ],
    correctOptionIndex: 0,
    explanation:
      'Grammatical analysis:\nSubject: "the banking application" [Q]\nVerb phrase: "mandates two-factor biometric authentication" [R]\nObject complement/scope: "for all retail high-value transactions" [S]\nInfinitive purpose: "to prevent unauthorized access" [P]\nThe sentence reads smoothly and logically: "The banking application mandates two-factor biometric authentication for all retail high-value transactions to prevent unauthorized access." Sequence: Q - R - S - P.',
  },
  {
    id: 'sr-02',
    topicId: 'sentence-rearrangement',
    topicName: 'Sentence Rearrangement',
    difficulty: 'Moderate',
    questionText:
      'Rearrange the parts into a coherent sentence:\n\n[A] despite repeated notifications from the branch\n[B] failed to complete their know-your-customer verification\n[C] several long-standing savings account holders\n[D] within the stipulated statutory deadline',
    options: [
      'C - B - D - A',
      'A - D - C - B',
      'B - D - A - C',
      'C - A - D - B',
    ],
    correctOptionIndex: 0,
    explanation:
      'Subject: "several long-standing savings account holders" [C]\nPredicate verb: "failed to complete their know-your-customer verification" [B]\nTime frame adverbial: "within the stipulated statutory deadline" [D]\nConcessive adverbial clause: "despite repeated notifications from the branch" [A]\nThe complete sentence: "Several long-standing savings account holders failed to complete their know-your-customer verification within the stipulated statutory deadline despite repeated notifications from the branch." Sequence: C - B - D - A.',
  },
  {
    id: 'sr-03',
    topicId: 'sentence-rearrangement',
    topicName: 'Sentence Rearrangement',
    difficulty: 'Difficult',
    questionText:
      'Rearrange the following fragments into a grammatically sound sentence:\n\n[1] during volatile macroeconomic cycles\n[2] holding diversified sovereign debt portfolios\n[3] mitigates severe balance sheet impairments\n[4] for tier-one commercial banking institutions',
    options: [
      '2 - 3 - 4 - 1',
      '1 - 4 - 3 - 2',
      '4 - 2 - 1 - 3',
      '3 - 2 - 1 - 4',
    ],
    correctOptionIndex: 0,
    explanation:
      'Gerund subject phrase: "Holding diversified sovereign debt portfolios" [2]\nVerb phrase: "mitigates severe balance sheet impairments" [3]\nPrepositional beneficiary: "for tier-one commercial banking institutions" [4]\nTime condition modifier: "during volatile macroeconomic cycles" [1]\nResult: "Holding diversified sovereign debt portfolios mitigates severe balance sheet impairments for tier-one commercial banking institutions during volatile macroeconomic cycles." Sequence: 2 - 3 - 4 - 1.',
  },

  // ==========================================
  // TOPIC 8: VOCABULARY AND WORD USAGE
  // ==========================================
  {
    id: 'vw-01',
    topicId: 'vocab-word-usage',
    topicName: 'Vocabulary and Word Usage',
    difficulty: 'Easy',
    questionText:
      'Choose the word that is most nearly SIMILAR in meaning (Synonym) to the word "PRUDENT" as commonly used in banking jurisprudence:\n\n"The regulator lauded the bank\'s prudent asset-liability management policies during market fluctuations."',
    options: [
      'Cautious and judicious',
      'Reckless and impulsive',
      'Ambiguous and uncertain',
      'Aggressive and speculative',
    ],
    correctOptionIndex: 0,
    explanation:
      '"Prudent" means acting with or showing care, foresight, and sound judgment for the future (cautious, sensible, judicious). In banking, prudent risk management safeguards depositor capital. "Reckless" and "speculative" are antonyms.',
  },
  {
    id: 'vw-02',
    topicId: 'vocab-word-usage',
    topicName: 'Vocabulary and Word Usage',
    difficulty: 'Moderate',
    questionText:
      'In which of the following sentences is the word "BENCHMARK" used correctly in an economic/banking context?\n\n(I) The reserve bank raised its benchmark repo rate to contain inflation.\n(II) Gold prices serve as a benchmark for assessing jewelry retail valuation.\n(III) The clerk benchmarked the envelope before depositing it into the mailbox.',
    options: [
      'Only (I) and (II)',
      'Only (I) and (III)',
      'Only (II) and (III)',
      'All (I), (II), and (III)',
    ],
    correctOptionIndex: 0,
    explanation:
      '"Benchmark" as a noun or verb refers to a standard, point of reference, or criterion against which other things are evaluated or compared. In sentences (I) and (II), benchmark refers to the benchmark repo rate and valuation standard. In sentence (III), "benchmarked the envelope" is meaningless and incorrect usage (the clerk might "stamped" or "sealed" the envelope). Thus, only (I) and (II) are correct.',
  },
  {
    id: 'vw-03',
    topicId: 'vocab-word-usage',
    topicName: 'Vocabulary and Word Usage',
    difficulty: 'Difficult',
    questionText:
      'Choose the word that is most OPPOSITE in meaning (Antonym) to "STRINGENT":\n\n"The statutory watchdog enforced stringent liquidity coverage requirements on high-risk commercial lenders."',
    options: [
      'Lenient',
      'Rigorous',
      'Exacting',
      'Austere',
    ],
    correctOptionIndex: 0,
    explanation:
      '"Stringent" means strict, precise, and exacting (demanding tight compliance). Its direct antonym is "Lenient" (permissive, flexible, indulgent). "Rigorous", "exacting", and "austere" are synonyms or close equivalents.',
  },

  // ==========================================
  // TOPIC 9: PHRASE REPLACEMENT
  // ==========================================
  {
    id: 'pr-01',
    topicId: 'phrase-replacement',
    topicName: 'Phrase Replacement',
    difficulty: 'Easy',
    questionText:
      'Select the option that correctly replaces the bracketed idiom in the sentence:\n\n"During the liquidity crunch, smaller non-banking financial companies [had to bear the blunt] of rising interbank borrowing rates."',
    options: [
      'had to bear the brunt',
      'had to bear a blunt',
      'had to bare the blunt',
      'No replacement required',
    ],
    correctOptionIndex: 0,
    explanation:
      'The standard idiomatic expression is "to bear the brunt of something", which means to endure the worst or main force/impact of an unpleasant situation or shock. "Bear the blunt" and "bare the blunt" are common phonetic errors. Option A is the correct idiom.',
  },
  {
    id: 'pr-02',
    topicId: 'phrase-replacement',
    topicName: 'Phrase Replacement',
    difficulty: 'Moderate',
    questionText:
      'Replace the bracketed phrase to make the sentence grammatically and idiomatically sound:\n\n"The board of directors agreed [to call for an explanation] regarding the unexpected shortfall in quarterly non-interest revenue."',
    options: [
      'No replacement required (the phrase is correct)',
      'to call off an explanation',
      'to call on an explanation',
      'to call out an explanation',
    ],
    correctOptionIndex: 0,
    explanation:
      'The phrasal verb "call for" means to publicly demand, require, or necessitate something ("The board called for an explanation"). "Call off" means cancel, and "call on" means pay a visit or invite someone to speak. The original sentence is already correct and requires no replacement.',
  },
  {
    id: 'pr-03',
    topicId: 'phrase-replacement',
    topicName: 'Phrase Replacement',
    difficulty: 'Difficult',
    questionText:
      'Choose the correct replacement for the bracketed part:\n\n"The internal risk management committee urged senior leadership [to keep a tight rein on] operational expenditures ahead of the merger."',
    options: [
      'No replacement required (the idiom is correctly used)',
      'to keep a tight reign on',
      'to keep tight rains on',
      'to hold a tight rein over',
    ],
    correctOptionIndex: 0,
    explanation:
      'The idiom is "keep a tight rein on", originating from equestrian terminology (using reins to control a horse), meaning to maintain strict control or supervision over someone or something. Homophones such as "reign" (royal rule) or "rain" (precipitation) are common errors. The phrase is used accurately here.',
  },

  // ==========================================
  // TOPIC 10: SPELLING AND WORD CORRECTION
  // ==========================================
  {
    id: 'sp-01',
    topicId: 'spelling-word-correction',
    topicName: 'Spelling and Word Correction',
    difficulty: 'Easy',
    questionText:
      'In the following sentence, find the word that is MISSPELLED:\n\n"The treasury department maintained an adequate buffer of sovereign (A) securities to fulfill its statutory (B) liquidity committment (C) without incurring losses (D)."',
    options: [
      'Part (A) - sovereign',
      'Part (B) - statutory',
      'Part (C) - committment (should be "commitment")',
      'Part (D) - losses',
    ],
    correctOptionIndex: 2,
    explanation:
      'The word "committment" is misspelled with a double "t". The correct spelling is "commitment" (single \'t\'). The other words ("sovereign", "statutory", "losses") are spelled correctly.',
  },
  {
    id: 'sp-02',
    topicId: 'spelling-word-correction',
    topicName: 'Spelling and Word Correction',
    difficulty: 'Moderate',
    questionText:
      'Identify which highlighted word is either MISSPELLED or INAPPROPRIATE in context:\n\n"The auditor highlighted a severe (A) discrepancy in the ledger and noticed that the branch had (B) foregone the mandatory (C) protocol required for large cash (D) dispersals."',
    options: [
      'Part (A) - discrepancy',
      'Part (B) - foregone',
      'Part (C) - protocol',
      'Part (D) - dispersals (should be "disbursals")',
    ],
    correctOptionIndex: 3,
    explanation:
      'In banking terminology, paying out or distributing monetary funds is called "disbursal" (or "disbursement"). "Dispersal" refers to scattering or distributing in different directions (e.g. crowd dispersal, seed dispersal). Therefore, "dispersals" is contextually inappropriate and should be "disbursals".',
  },
  {
    id: 'sp-03',
    topicId: 'spelling-word-correction',
    topicName: 'Spelling and Word Correction',
    difficulty: 'Difficult',
    questionText:
      'Identify the word that is MISSPELLED in the regulatory statement below:\n\n"The financial intermediary was penalized for failing to exercise due (A) dilligence when verifying the ultimate (B) beneficial ownership of corporate accounts during routine (C) surveillance (D)."',
    options: [
      'Part (A) - dilligence (should be "diligence")',
      'Part (B) - beneficial',
      'Part (C) - routine',
      'Part (D) - surveillance',
    ],
    correctOptionIndex: 0,
    explanation:
      'The word "dilligence" is misspelled with double \'l\'. The correct spelling is "diligence" (single \'l\'). "Beneficial", "routine", and "surveillance" (often misspelled, but spelled correctly here with double \'l\') are accurate.',
  },
];

/**
 * Filter questions for a selected English topic and difficulty.
 */
export function getEnglishQuestionsForPractice(
  topicId: string,
  difficulty: PracticeDifficulty
): PracticeQuestion[] {
  const exact = ENGLISH_QUESTIONS_POOL.filter(
    (q) => q.topicId === topicId && q.difficulty === difficulty
  );

  if (exact.length > 0) {
    const others = ENGLISH_QUESTIONS_POOL.filter(
      (q) => q.topicId === topicId && q.difficulty !== difficulty
    );
    return [...exact, ...others];
  }

  const forTopic = ENGLISH_QUESTIONS_POOL.filter((q) => q.topicId === topicId);
  if (forTopic.length > 0) {
    return forTopic;
  }

  return ENGLISH_QUESTIONS_POOL.slice(0, 3);
}
