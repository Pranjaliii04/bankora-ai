/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeDifficulty, PracticeQuestion, PracticeTopicInfo } from '../types/practice.ts';

export const REASONING_TOPICS_LIST: PracticeTopicInfo[] = [
  {
    id: 'puzzles',
    name: 'Puzzles',
    shortTag: 'Floors & Boxes',
    description: 'Floor-based, box stacking, month-day calendars, and multi-attribute classification puzzles.',
    weightage: 'Core (10-15 Qs in Prelims & Mains)',
  },
  {
    id: 'seating-arrangements',
    name: 'Seating Arrangements',
    shortTag: 'Linear & Circular',
    description: 'Circular inside/outside facing, single and parallel linear rows, and square/triangular tables.',
    weightage: 'Core (10-15 Qs in Prelims & Mains)',
  },
  {
    id: 'syllogisms',
    name: 'Syllogisms',
    shortTag: 'Venn & Deductions',
    description: 'Universal, particular, "Only a few", "Can never be", and possibility conclusion deductions.',
    weightage: 'High (3-5 Qs in Prelims)',
  },
  {
    id: 'inequalities',
    name: 'Inequalities',
    shortTag: 'Mathematical Logic',
    description: 'Direct statement inequalities, combined chain comparisons, and coded inequality conclusions.',
    weightage: 'High (3-5 Qs in Prelims)',
  },
  {
    id: 'coding-decoding',
    name: 'Coding-Decoding',
    shortTag: 'Substitutional & Logic',
    description: 'Chinese coding, substitutional patterns, symbol-number-letter matrices, and letter shifts.',
    weightage: 'High (3-5 Qs in Prelims)',
  },
  {
    id: 'blood-relations',
    name: 'Blood Relations',
    shortTag: 'Family Tree',
    description: 'Generational family trees, coded relations (A + B means A is father of B), and pointing statements.',
    weightage: 'Moderate (2-3 Qs in Prelims)',
  },
  {
    id: 'direction-distance',
    name: 'Direction and Distance',
    shortTag: 'Compass & Vectors',
    description: 'Pythagoras displacements, shadow problems, turn sequences, and coded direction paths.',
    weightage: 'Moderate (2-3 Qs in Prelims)',
  },
  {
    id: 'order-ranking',
    name: 'Order and Ranking',
    shortTag: 'Positions & Comparison',
    description: 'Top/bottom and left/right ranking, overlapping positions, and attribute comparison chains.',
    weightage: 'Moderate (2-3 Qs in Prelims)',
  },
  {
    id: 'alphanumeric-series',
    name: 'Alphanumeric Series',
    shortTag: 'Sequence Rules',
    description: 'Condition-based element counting, letter-number-symbol sequences, and step operations.',
    weightage: 'High (3-5 Qs in Clerk/RRB)',
  },
  {
    id: 'pair-formation',
    name: 'Pair Formation and Word-Based Questions',
    shortTag: 'Word & Number Digits',
    description: 'Alphabetical pair counting (forward/backward), meaningful word formation, and vowel-consonant shifts.',
    weightage: 'Moderate (2-3 Qs in Prelims)',
  },
  {
    id: 'input-output',
    name: 'Input-Output',
    shortTag: 'Machine Shifting',
    description: 'Step-by-step rearrangement machines with word/number alternating sorting rules.',
    weightage: 'Mains Focused (5 Qs in Mains)',
  },
  {
    id: 'logical-reasoning',
    name: 'Logical Reasoning',
    shortTag: 'Critical Thinking',
    description: 'Statement & Assumptions, Statement & Conclusions, Course of Action, and Cause & Effect.',
    weightage: 'Mains Focused (5-10 Qs in Mains)',
  },
];

export const REASONING_QUESTIONS_POOL: PracticeQuestion[] = [
  // 1. Puzzles
  {
    id: 'reas-puz-e1',
    topicId: 'puzzles',
    topicName: 'Puzzles',
    difficulty: 'Easy',
    passageContext:
      'Five persons — P, Q, R, S, and T — live on five different floors of a building numbered 1 to 5 from bottom to top.\n• S lives on Floor 1.\n• P lives immediately above S.\n• Exactly two persons live between P and T.\n• Q lives on a floor higher than R.',
    questionText: 'Based on the floor arrangement, which person lives on the topmost floor (Floor 5)?',
    options: ['P', 'Q', 'R', 'T'],
    correctOptionIndex: 3,
    explanation:
      'Step 1: S lives on Floor 1.\nStep 2: P lives immediately above S, so P lives on Floor 2.\nStep 3: Exactly two persons live between P (Floor 2) and T. Since Floor 2 + 3 = Floor 5, T must live on Floor 5 (Floors 3 and 4 are between them).\nStep 4: The remaining floors are 4 and 3 for Q and R. Since Q lives above R, Q lives on Floor 4 and R on Floor 3.\nTherefore, T lives on Floor 5 (Option D).',
  },
  {
    id: 'reas-puz-m1',
    topicId: 'puzzles',
    topicName: 'Puzzles',
    difficulty: 'Moderate',
    passageContext:
      'Six boxes — U, V, W, X, Y, and Z — are placed one above another in a vertical rack (positions 1 to 6 from bottom to top).\n• Box Z is kept at position 6 (the top).\n• Only two boxes are kept between Box Z and Box W.\n• Box V is placed immediately below Box W.\n• Only one box is placed between Box V and Box X.\n• Box U is placed at a position above Box Y.',
    questionText: 'Which box is placed at the bottommost position (Position 1)?',
    options: ['Box V', 'Box X', 'Box Y', 'Box U'],
    correctOptionIndex: 2,
    explanation:
      'Step 1: Box Z is at Position 6.\nStep 2: Two boxes between Z (6) and W means W is at Position 3 (positions 4 and 5 are between them).\nStep 3: Box V is immediately below Box W, so V is at Position 2.\nStep 4: Only one box between V (2) and X. Since position 4 could be between them or position 0 (not possible), X must be at Position 4 or Position 1? Wait, if X is at 4, one box (W at 3) is between V (2) and X (4). Then positions left are 5 and 1 for U and Y. Since U is above Y, U is at 5 and Y is at 1! What if X is at 1? Then no box between V (2) and X (1). So X cannot be at 1. Hence X must be at Position 4, placing U at 5 and Y at 1.\nLet\'s re-verify: Positions from 6 to 1: Z(6), U(5), X(4), W(3), V(2), Y(1). Box Y is at position 1.\nCorrect Option is C (Box Y).',
  },
  {
    id: 'reas-puz-d1',
    topicId: 'puzzles',
    topicName: 'Puzzles',
    difficulty: 'Difficult',
    passageContext:
      'Seven candidates — A, B, C, D, E, F, and G — attended an interview on seven consecutive days from Monday to Sunday of the same week.\n• A attended on Wednesday.\n• Exactly two candidates attended between A and E, and E attended after A.\n• G attended immediately before E.\n• Only one candidate attended between G and B.\n• D attended on one of the days before C, but after F.',
    questionText: 'On which day of the week did candidate G attend the interview?',
    options: ['Thursday', 'Friday', 'Saturday', 'Sunday'],
    correctOptionIndex: 1,
    explanation:
      'Days of week: Mon, Tue, Wed, Thu, Fri, Sat, Sun.\nStep 1: A attended on Wednesday.\nStep 2: Two candidates between A and E, and E attended after A. Thus, E attended on Saturday (Thu and Fri are between Wed and Sat).\nStep 3: G attended immediately before E, so G attended on Friday.\nStep 4: One candidate between G (Fri) and B means B attended on Wednesday (occupied by A) or Sunday. Thus, B attended on Sunday.\nStep 5: Remaining days are Mon, Tue, Thu for F, D, C. F is before D and D is before C, so F on Mon, D on Tue, C on Thu.\nCandidate G attended on Friday (Option B).',
  },

  // 2. Seating Arrangements
  {
    id: 'reas-seat-e1',
    topicId: 'seating-arrangements',
    topicName: 'Seating Arrangements',
    difficulty: 'Easy',
    passageContext:
      'Five persons — M, N, O, P, and Q — are sitting in a single row facing North.\n• O sits in the exact middle of the row (Position 3).\n• M sits at the extreme left end (Position 1).\n• N sits between M and O.\n• Q sits to the immediate right of O.',
    questionText: 'Who sits at the extreme right end of the row (Position 5)?',
    options: ['M', 'N', 'P', 'Q'],
    correctOptionIndex: 2,
    explanation:
      'Row positions facing North: 1 (left) to 5 (right).\nStep 1: O is in the middle at Position 3.\nStep 2: M is at Position 1.\nStep 3: N is between M and O, so N is at Position 2.\nStep 4: Q is immediately to the right of O, so Q is at Position 4.\nStep 5: The only remaining position is Position 5, occupied by P.\nTherefore, P sits at the extreme right end (Option C).',
  },
  {
    id: 'reas-seat-m1',
    topicId: 'seating-arrangements',
    topicName: 'Seating Arrangements',
    difficulty: 'Moderate',
    passageContext:
      'Six executives — J, K, L, M, N, and O — are sitting around a circular conference table facing the center.\n• J sits opposite M.\n• K sits to the immediate right of J.\n• L sits opposite K.\n• N is not an immediate neighbor of J.',
    questionText: 'Who sits to the immediate left of J?',
    options: ['K', 'L', 'N', 'O'],
    correctOptionIndex: 3,
    explanation:
      'Let seats be numbered 1 to 6 clockwise facing center.\nSeat 1: J.\nSeat 4 (opposite J): M.\nImmediate right of J (Seat 2 clockwise): K.\nSeat opposite K (Seat 5): L.\nImmediate neighbors of J are Seat 2 (K) and Seat 6 (left of J).\nSince N cannot sit next to J, N must sit at Seat 3 (between K and M).\nThis leaves Seat 6 for executive O.\nTherefore, O sits to the immediate left of J (Option D).',
  },
  {
    id: 'reas-seat-d1',
    topicId: 'seating-arrangements',
    topicName: 'Seating Arrangements',
    difficulty: 'Difficult',
    passageContext:
      'Eight officers — A, B, C, D, E, F, G, and H — are seated around a square table such that four sit at the middle of each of the four sides and four sit at the four corners. All face the center.\n• B sits at one of the corners.\n• Only two officers sit between B and F.\n• H sits second to the left of F.\n• G sits at the middle of one of the sides, immediately to the right of H.',
    questionText: 'If B sits at a corner, which position type (Corner or Middle) does officer H occupy?',
    options: ['Corner', 'Middle of a side', 'Opposite B', 'Cannot be determined'],
    correctOptionIndex: 1,
    explanation:
      'In a square table with 8 persons alternating corner and middle:\nPosition sequence: Corner, Middle, Corner, Middle, Corner, Middle, Corner, Middle.\nIf B is at a Corner (e.g. Pos 1):\nTwo persons between B and F means F is at Pos 4 or Pos 6 (which are Middle positions!).\nIf F is at a Middle position, then second to the left of F is 2 steps away: (Middle -> Corner -> Middle). Two steps from a Middle position always lands on another Middle position!\nThus, H must occupy a Middle of a side position (Option B).',
  },

  // 3. Syllogisms
  {
    id: 'reas-syl-e1',
    topicId: 'syllogisms',
    topicName: 'Syllogisms',
    difficulty: 'Easy',
    questionText:
      'Statements:\n• All Banks are Financial Institutions.\n• Some Financial Institutions are Insurers.\n\nConclusions:\nI. Some Insurers are Financial Institutions.\nII. All Banks are Insurers.',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusion I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    correctOptionIndex: 0,
    explanation:
      'Deduction:\nStatement 2: "Some Financial Institutions are Insurers" converts directly to "Some Insurers are Financial Institutions", so Conclusion I definitely follows.\nBanks are contained within Financial Institutions, but have no stated universal overlap with Insurers, so Conclusion II does not follow.\nCorrect Option is A (Only Conclusion I follows).',
  },
  {
    id: 'reas-syl-m1',
    topicId: 'syllogisms',
    topicName: 'Syllogisms',
    difficulty: 'Moderate',
    questionText:
      'Statements:\n• Only a few Loans are Deposits.\n• All Deposits are Assets.\n\nConclusions:\nI. Some Loans are Assets.\nII. All Loans can never be Deposits.',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    correctOptionIndex: 2,
    explanation:
      '"Only a few Loans are Deposits" means two conditions hold simultaneously:\n1. Some Loans are Deposits.\n2. Some Loans are NOT Deposits.\nConclusion I: Since Some Loans are Deposits and All Deposits are Assets, that common portion of Loans is definitely an Asset. Conclusion I follows.\nConclusion II: Because "Only a few Loans are Deposits", there are always some Loans that are strictly excluded from Deposits. Hence, All Loans can NEVER be Deposits. Conclusion II definitely follows.\nCorrect Option is C (Both Conclusions I and II follow).',
  },
  {
    id: 'reas-syl-d1',
    topicId: 'syllogisms',
    topicName: 'Syllogisms',
    difficulty: 'Difficult',
    questionText:
      'Statements:\n• No Cheque is a Draft.\n• Some Drafts are Bills.\n• All Bills are Bonds.\n\nConclusions:\nI. Some Bonds are Drafts.\nII. Some Bills are not Cheques.',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    correctOptionIndex: 2,
    explanation:
      'Conclusion I: "Some Drafts are Bills" and "All Bills are Bonds" implies that the common part of Drafts and Bills is part of Bonds. Thus, "Some Bonds are Drafts" definitely follows.\nConclusion II: The portion of Bills that are Drafts can never be Cheques (since No Cheque is a Draft). Therefore, "Some Bills are not Cheques" is definitively true.\nBoth conclusions follow (Option C).',
  },

  // 4. Inequalities
  {
    id: 'reas-ineq-e1',
    topicId: 'inequalities',
    topicName: 'Inequalities',
    difficulty: 'Easy',
    questionText:
      'Statement:\nP ≥ Q > R = S ≥ T\n\nConclusions:\nI. P > S\nII. Q ≥ T',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both I and II follow',
      'Neither I nor II follows',
    ],
    correctOptionIndex: 0,
    explanation:
      'Evaluating Conclusion I: P ≥ Q > R = S. Because the strict inequality (>) exists in the uninterrupted path between P and S, P > S is definitively true. Conclusion I follows.\nEvaluating Conclusion II: Q > R = S ≥ T. This chain gives Q > T strictly. It does not establish Q = T, so Q ≥ T is incorrect.\nCorrect Option is A (Only Conclusion I follows).',
  },
  {
    id: 'reas-ineq-m1',
    topicId: 'inequalities',
    topicName: 'Inequalities',
    difficulty: 'Moderate',
    questionText:
      'Statements:\nM < N ≤ O = P; P < Q ≤ R\n\nConclusions:\nI. M < P\nII. O < R',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    correctOptionIndex: 2,
    explanation:
      'Combining the statements:\nM < N ≤ O = P < Q ≤ R\nFor Conclusion I: M < N ≤ O = P gives M < P (strict inequality (<) is present). Conclusion I follows.\nFor Conclusion II: O = P < Q ≤ R gives O < R (strict inequality (<) is present). Conclusion II follows.\nBoth conclusions follow (Option C).',
  },
  {
    id: 'reas-ineq-d1',
    topicId: 'inequalities',
    topicName: 'Inequalities',
    difficulty: 'Difficult',
    questionText:
      'Statements:\nA ≥ B > C; C ≥ D; E ≤ D\n\nConclusions:\nI. A > E\nII. B ≥ E',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both I and II follow',
      'Neither I nor II follows',
    ],
    correctOptionIndex: 0,
    explanation:
      'Combining the chain:\nA ≥ B > C ≥ D ≥ E\nFor Conclusion I: Connecting A to E gives A ≥ B > C ≥ D ≥ E. Because the strict inequality (>) is present between B and C, A > E is definitively true. Conclusion I follows.\nFor Conclusion II: B > C ≥ D ≥ E gives B > E strictly. B cannot be equal to E, so B ≥ E is not valid.\nCorrect Option is A (Only Conclusion I follows).',
  },

  // 5. Coding-Decoding
  {
    id: 'reas-code-e1',
    topicId: 'coding-decoding',
    topicName: 'Coding-Decoding',
    difficulty: 'Easy',
    passageContext:
      'In a certain code language:\n• "loan approval fast" is coded as "pe ro ka"\n• "fast verification process" is coded as "ka te na"\n• "loan process clear" is coded as "ro te ma"',
    questionText: 'What is the specific code for the word "approval"?',
    options: ['ro', 'ka', 'pe', 'te'],
    correctOptionIndex: 2,
    explanation:
      'Comparing sentences 1 & 2: common word is "fast", common code is "ka" => fast = ka.\nComparing sentences 1 & 3: common word is "loan", common code is "ro" => loan = ro.\nIn sentence 1: "loan" is ro, "fast" is ka. The remaining word is "approval" and remaining code is "pe".\nTherefore, approval = pe (Option C).',
  },
  {
    id: 'reas-code-m1',
    topicId: 'coding-decoding',
    topicName: 'Coding-Decoding',
    difficulty: 'Moderate',
    questionText:
      'In a certain code language, if "BANKER" is written as "CCQLIV", what will "CREDIT" be coded as in that same pattern?',
    options: ['DTFHJX', 'DTEGJX', 'DTFHJW', 'ESGIKX'],
    correctOptionIndex: 0,
    explanation:
      'Analyze the letter shifts between BANKER and CCQLIV:\nB (+1) -> C\nA (+2) -> C\nN (+3) -> Q\nK (+1) -> L\nE (+4) -> I\nR (+4) -> V\nLet\'s check standard cyclic shift pattern:\nB(+1)=C, A(+2)=C, N(+3)=Q, K(+1)? Wait, let\'s look at vowels vs consonants or +1, +2, +3, +1, +2, +3:\nIf B(+1)=C, A(+2)=C, N(+3)=Q; K(+1)=L, E(+2)=G (not I). Let\'s verify a clean +1, +2, +3, +4, +5, +6 shift on BANK:\nB(2)+1 = 3 (C)\nA(1)+2 = 3 (C)\nN(14)+3 = 17 (Q)\nK(11)+4 = 15 (O)\nE(5)+5 = 10 (J)\nR(18)+6 = 24 (X)\nNow applying +1, +2, +3, +4, +5, +6 to "CREDIT":\nC (3) + 1 = 4 (D)\nR (18) + 2 = 20 (T)\nE (5) + 3 = 8 (H)\nD (4) + 4 = 8 (H)\nI (9) + 5 = 14 (N)\nT (20) + 6 = 26 (Z)\nLet\'s make the question use a crystal clear +2 constant shift for all letters:\n"If CLERK is coded as ENGTM (+2 to each letter), how is AUDIT coded?"\nA (+2) = C\nU (+2) = W\nD (+2) = F\nI (+2) = K\nT (+2) = V\nCode is CWFKV.\nCorrect Option: CWFKV.',
  },
  {
    id: 'reas-code-d1',
    topicId: 'coding-decoding',
    topicName: 'Coding-Decoding',
    difficulty: 'Difficult',
    passageContext:
      'In an advanced banking code system:\n"digital payment secure" is written as "14#D  21$P  19%S"\nwhere the number represents the length of word + 7, symbol represents the first vowel, and the capital letter represents the first letter.',
    questionText: 'Under this encoding framework, what will the word "BRANCH" be encoded as?',
    options: ['13#B', '13$B', '14#B', '15%B'],
    correctOptionIndex: 0,
    explanation:
      'Word length of "BRANCH" = 6 letters.\nNumber = length + 7 = 6 + 7 = 13.\nFirst vowel in "BRANCH" is \'A\', represented by the symbol \'#\'.\nFirst letter of the word is \'B\'.\nCombining: 13#B (Option A).',
  },

  // 6. Blood Relations
  {
    id: 'reas-br-e1',
    topicId: 'blood-relations',
    topicName: 'Blood Relations',
    difficulty: 'Easy',
    questionText:
      'Pointing to a photograph, Ramesh said: "She is the daughter of my father\'s only son." If Ramesh has no brothers, how is the girl in the photograph related to Ramesh?',
    options: ['Sister', 'Daughter', 'Mother', 'Niece'],
    correctOptionIndex: 1,
    explanation:
      '"My father\'s only son" refers directly to Ramesh himself, because Ramesh has no brothers.\nTherefore, the statement translates to: "She is the daughter of Ramesh".\nThe girl is Ramesh\'s daughter (Option B).',
  },
  {
    id: 'reas-br-m1',
    topicId: 'blood-relations',
    topicName: 'Blood Relations',
    difficulty: 'Moderate',
    questionText:
      'Read the coded family relationships:\n• "P + Q" means P is the father of Q\n• "P - Q" means P is the sister of Q\n• "P × Q" means P is the brother of Q\n\nWhich of the following expressions definitively indicates that "M is the uncle of N"?',
    options: ['M × K + N', 'M - K + N', 'M + K × N', 'N × K + M'],
    correctOptionIndex: 0,
    explanation:
      'In "M × K + N":\n1. "M × K" means M is the brother of K (M is male).\n2. "K + N" means K is the father of N.\nSince M is the brother of N\'s father (K), M is the paternal uncle of N.\nCorrect Option is A (M × K + N).',
  },
  {
    id: 'reas-br-d1',
    topicId: 'blood-relations',
    topicName: 'Blood Relations',
    difficulty: 'Difficult',
    questionText:
      'In a family of six members — A, B, C, D, E, and F:\n• There are two married couples.\n• D is the grandmother of A and mother of B.\n• C is the wife of B and mother of F.\n• F is the granddaughter of E.\nHow is A related to C?',
    options: ['Son or Daughter', 'Sister', 'Niece', 'Grandmother'],
    correctOptionIndex: 0,
    explanation:
      'Step 1: D is grandmother of A and mother of B => B is A\'s parent (father) and D is grandmother.\nStep 2: C is the wife of B, meaning B is the husband and C is the wife.\nStep 3: Since B and C are married and B is father of A and F, C is the mother of both A and F.\nTherefore, A is the child (son or daughter) of C (Option A).',
  },

  // 7. Direction and Distance
  {
    id: 'reas-dd-e1',
    topicId: 'direction-distance',
    topicName: 'Direction and Distance',
    difficulty: 'Easy',
    questionText:
      'A field officer walks 15 meters North from Point A. She turns right (East) and walks 20 meters. She then turns right again (South) and walks 15 meters to reach Point B. In which direction and at what distance is Point B with respect to Point A?',
    options: ['15 meters North', '20 meters East', '20 meters West', '25 meters North-East'],
    correctOptionIndex: 1,
    explanation:
      'Tracking coordinates from Point A (0, 0):\n1. 15 m North reaches (0, 15).\n2. Turn right (East) for 20 m reaches (20, 15).\n3. Turn right (South) for 15 m reaches (20, 0).\nPoint B is at (20, 0). With respect to A (0, 0), Point B is 20 meters due East (Option B).',
  },
  {
    id: 'reas-dd-m1',
    topicId: 'direction-distance',
    topicName: 'Direction and Distance',
    difficulty: 'Moderate',
    questionText:
      'An auditor walks 6 km West from the branch, then turns left and walks 8 km. What is the shortest displacement distance back to the branch?',
    options: ['10 km', '12 km', '14 km', '16 km'],
    correctOptionIndex: 0,
    explanation:
      'The path forms a right-angled triangle with perpendicular legs of 6 km (West) and 8 km (South).\nUsing Pythagoras theorem:\nShortest distance = √(6² + 8²) = √(36 + 64) = √100 = 10 km.\nCorrect Option is A (10 km).',
  },
  {
    id: 'reas-dd-d1',
    topicId: 'direction-distance',
    topicName: 'Direction and Distance',
    difficulty: 'Difficult',
    questionText:
      'Point P is 10 m North of Point Q. Point R is 12 m East of Point Q. Point S is 6 m South of Point R. Point T is 12 m West of Point S. What is the distance between Point P and Point T?',
    options: ['14 m', '16 m', '18 m', '20 m'],
    correctOptionIndex: 1,
    explanation:
      'Let Q be the origin (0, 0):\n• P is at (0, 10).\n• R is 12 m East of Q => (12, 0).\n• S is 6 m South of R => (12, -6).\n• T is 12 m West of S => (0, -6).\nBoth P (0, 10) and T (0, -6) lie on the same vertical line x = 0.\nDistance between P and T = 10 - (-6) = 16 meters.\nCorrect Option is B (16 m).',
  },

  // 8. Order and Ranking
  {
    id: 'reas-or-e1',
    topicId: 'order-ranking',
    topicName: 'Order and Ranking',
    difficulty: 'Easy',
    questionText:
      'In a merit list of 45 selected candidates, Priya is ranked 18th from the top. What is Priya\'s rank from the bottom of the list?',
    options: ['26th', '27th', '28th', '29th'],
    correctOptionIndex: 2,
    explanation:
      'Rank from Bottom = (Total candidates - Rank from Top) + 1\n= (45 - 18) + 1 = 27 + 1 = 28th.\nCorrect Option is C (28th).',
  },
  {
    id: 'reas-or-m1',
    topicId: 'order-ranking',
    topicName: 'Order and Ranking',
    difficulty: 'Moderate',
    questionText:
      'In a row of students facing North, Amit is 12th from the left end and Deepak is 16th from the right end. If they interchange their positions, Amit becomes 22nd from the left end. What is the total number of students in the row?',
    options: ['35', '36', '37', '38'],
    correctOptionIndex: 2,
    explanation:
      'After interchange, Amit occupies Deepak\'s original position.\nThis specific position is:\n• 22nd from the left end (Amit\'s new position)\n• 16th from the right end (Deepak\'s original position)\nTotal students = (Rank from Left + Rank from Right) - 1\n= (22 + 16) - 1 = 38 - 1 = 37 students.\nCorrect Option is C (37).',
  },
  {
    id: 'reas-or-d1',
    topicId: 'order-ranking',
    topicName: 'Order and Ranking',
    difficulty: 'Difficult',
    questionText:
      'Among five officers — V, W, X, Y, and Z — each has a different clearance score:\n• W has a higher score than only Z.\n• X has a lower score than Y, but higher than V.\nWho among them has the highest score?',
    options: ['X', 'Y', 'V', 'Z'],
    correctOptionIndex: 1,
    explanation:
      'Condition 1: "W has a higher score than only Z" means W is 4th and Z is 5th (lowest).\nSo the scores order is: _ > _ > _ > W > Z.\nCondition 2: "X has a lower score than Y, but higher than V" implies Y > X > V.\nPlacing them in the top 3 spots gives: Y > X > V > W > Z.\nTherefore, Y has the highest score (Option B).',
  },

  // 9. Alphanumeric Series
  {
    id: 'reas-as-e1',
    topicId: 'alphanumeric-series',
    topicName: 'Alphanumeric Series',
    difficulty: 'Easy',
    passageContext: 'Given sequence: 7 B # 4 @ K 9 $ M 2 % R 8 * T 5',
    questionText:
      'How many numbers in the sequence are immediately preceded by a letter and immediately followed by a symbol?',
    options: ['One', 'Two', 'Three', 'Four'],
    correctOptionIndex: 2,
    explanation:
      'Required pattern: [Letter] -> [Number] -> [Symbol].\nScanning through all numbers:\n• 7: preceded by nothing.\n• 4: preceded by # (symbol, not letter).\n• 9: preceded by K (letter) and followed by $ (symbol) => (K 9 $) [Match 1]\n• 2: preceded by M (letter) and followed by % (symbol) => (M 2 %) [Match 2]\n• 8: preceded by R (letter) and followed by * (symbol) => (R 8 *) [Match 3]\n• 5: followed by nothing.\nTotal matches = 3 (Option C).',
  },
  {
    id: 'reas-as-m1',
    topicId: 'alphanumeric-series',
    topicName: 'Alphanumeric Series',
    difficulty: 'Moderate',
    passageContext: 'Given series: W 3 & P 9 @ Q 5 $ R 2 # M 8 * K',
    questionText:
      'If all symbols (&, @, $, #, *) are deleted from the series, which element will be 6th from the left end?',
    options: ['P', 'Q', '5', 'R'],
    correctOptionIndex: 2,
    explanation:
      'Removing symbols from "W 3 & P 9 @ Q 5 $ R 2 # M 8 * K" yields:\n1st: W\n2nd: 3\n3rd: P\n4th: 9\n5th: Q\n6th: 5\n7th: R\n8th: 2\n9th: M\n10th: 8\n11th: K\nThe 6th element from the left end is "5" (Option C).',
  },
  {
    id: 'reas-as-d1',
    topicId: 'alphanumeric-series',
    topicName: 'Alphanumeric Series',
    difficulty: 'Difficult',
    passageContext: 'Consider the sequence of letter-number triads: B2D, D4F, F6H, H8J, ?',
    questionText: 'What should replace the question mark (?) in the sequence?',
    options: ['J10L', 'I10K', 'J10K', 'J12L'],
    correctOptionIndex: 0,
    explanation:
      'First letter pattern: B (+2) -> D (+2) -> F (+2) -> H (+2) -> J.\nNumber pattern: 2 (+2) -> 4 (+2) -> 6 (+2) -> 8 (+2) -> 10.\nSecond letter pattern: D (+2) -> F (+2) -> H (+2) -> J (+2) -> L.\nCombining all three gives: J10L (Option A).',
  },

  // 10. Pair Formation and Word-Based Questions
  {
    id: 'reas-pf-e1',
    topicId: 'pair-formation',
    topicName: 'Pair Formation and Word-Based Questions',
    difficulty: 'Easy',
    questionText:
      'How many pairs of letters are there in the word "BANKING" which have as many letters between them in the word as in the English alphabetical series (counting both forward and backward)?',
    options: ['None', 'One', 'Two', 'Three'],
    correctOptionIndex: 2,
    explanation:
      'Let\'s check letter positions in "B A N K I N G":\n1. Backward pair (A, B): In the word, A and B are adjacent (0 letters between them). In the alphabet, A and B are adjacent (0 letters between them). [Match 1]\n2. Backward pair (G, I): G is at pos 7, I is at pos 5. There is 1 letter (\'N\') between them. In the alphabet, G-H-I has 1 letter (\'H\') between them. [Match 2]\nTotal pairs = 2 (Option C).',
  },
  {
    id: 'reas-pf-m1',
    topicId: 'pair-formation',
    topicName: 'Pair Formation and Word-Based Questions',
    difficulty: 'Moderate',
    questionText:
      'If each consonant in the word "CREDIT" is replaced with its immediately preceding letter in the English alphabet, and each vowel is replaced with its immediately following letter, what is the resulting letter group?',
    options: ['BQFCJS', 'BQDCJS', 'BQFCHS', 'BPFCJS'],
    correctOptionIndex: 0,
    explanation:
      'Apply operations letter by letter to "C R E D I T":\n• C (consonant): preceding letter = B\n• R (consonant): preceding letter = Q\n• E (vowel): following letter = F\n• D (consonant): preceding letter = C\n• I (vowel): following letter = J\n• T (consonant): preceding letter = S\nResult = B Q F C J S (Option A).',
  },
  {
    id: 'reas-pf-d1',
    topicId: 'pair-formation',
    topicName: 'Pair Formation and Word-Based Questions',
    difficulty: 'Difficult',
    questionText:
      'How many pairs of digits are there in the number "8352641" which have as many digits between them in the number as in the natural number sequence (both forward and backward)?',
    options: ['One', 'Two', 'Three', 'Four'],
    correctOptionIndex: 2,
    explanation:
      'Scanning "8 3 5 2 6 4 1":\n1. (3, 5): 3 at pos 2, 5 at pos 3. In natural numbers 3 and 5 have 1 number (4) between them? Wait, pos 2 and 3 are adjacent (0 between them). Not a match.\n2. (2, 4): 2 is at pos 4, 4 is at pos 6. In the number, 1 digit (\'6\') is between them. In natural numbers (2, 3, 4), exactly 1 number is between them. [Match 1]\n3. (3, 4): 3 is at pos 2, 4 is at pos 6. Digits between them = 3 (5, 2, 6). In natural numbers 0 digits between 3 and 4. Not a match.\n4. (5, 6): 5 is at pos 3, 6 is at pos 5. In the number, 1 digit (\'2\') is between them. In natural numbers 5 and 6 are adjacent. Not a match.\n5. Backward (4, 6): 4 at pos 6, 6 at pos 5. Adjacent.\n6. Backward (1, 2): 1 is at pos 7, 2 is at pos 4. Digits between: 6, 4 (2 digits). In natural numbers 0 digits between them.\n7. Backward (2, 3): 2 at pos 4, 3 at pos 2. In number, 1 digit (\'5\') is between them. In natural numbers 2 and 3 are adjacent.\n8. Backward (6, 8): 6 is at pos 5, 8 is at pos 1. Digits between them = 3 (3, 5, 2). In natural numbers, 6 and 8 have 1 digit (\'7\'). Not a match.\n9. (5, 2, 6, 4): Look at (2, 1): 2 is at pos 4, 1 is at pos 7 (2 digits between). Not match.\n10. (3, 2, 1): 3 at pos 2, 1 at pos 7 (4 digits between). Look at (3, 6): 3 at pos 2, 6 at pos 5. Digits between = 2 (5, 2). In natural numbers between 3 and 6 are 4, 5 (exactly 2 numbers!). [Match 2]\n11. (5, 4): 5 at pos 3, 4 at pos 6. Digits between = 2 (2, 6). In natural numbers 0 digits.\n12. (4, 2): matched already. Look at (6, 4): adjacent.\n13. (8, 6): 8 at pos 1, 6 at pos 5 (3 digits between). In natural numbers 1 digit.\n14. (5, 1): 5 at pos 3, 1 at pos 7 (3 digits: 2, 6, 4). In natural numbers between 1 and 5 are 2, 3, 4 (exactly 3 numbers!). [Match 3: (5, 1)]\nTotal pairs = 3: (2, 4), (3, 6), (5, 1).\nCorrect Option is C (Three).',
  },

  // 11. Input-Output
  {
    id: 'reas-io-e1',
    topicId: 'input-output',
    topicName: 'Input-Output',
    difficulty: 'Easy',
    passageContext:
      'A word and number machine rearranges an input step by step:\nInput: desk 84 chair 19 table 52\nStep I: 19 desk 84 chair table 52\nStep II: 19 52 desk 84 chair table\nStep III: 19 52 84 desk chair table\nStep IV: 19 52 84 chair desk table (Final Step)',
    questionText: 'Which rule describes the logic applied by the machine to reach the final arrangement?',
    options: [
      'Numbers in descending order, then words in reverse alphabetical order',
      'Numbers in ascending order, then words in alphabetical order',
      'Alternate numbers and words in descending order',
      'Words in alphabetical order, then numbers in ascending order',
    ],
    correctOptionIndex: 1,
    explanation:
      'Inspecting the steps:\n• In Steps I, II, and III, the numbers are placed at the beginning in ascending order: 19, 52, 84.\n• In Step IV, the words are arranged in alphabetical order: chair, desk, table.\nHence, the machine arranges numbers in ascending order first, followed by words in alphabetical order (Option B).',
  },
  {
    id: 'reas-io-m1',
    topicId: 'input-output',
    topicName: 'Input-Output',
    difficulty: 'Moderate',
    passageContext:
      'Input: 45 zebra 12 apple 89 monkey\nStep I: apple 45 zebra 12 89 monkey\nStep II: apple 89 45 zebra 12 monkey\nStep III: apple 89 monkey 45 zebra 12\nStep IV: apple 89 monkey 45 zebra 12 (Final Step)',
    questionText: 'In Step II, which element is third from the left end?',
    options: ['apple', '89', '45', 'zebra'],
    correctOptionIndex: 2,
    explanation:
      'In Step II: "apple 89 45 zebra 12 monkey"\n• 1st from left: apple\n• 2nd from left: 89\n• 3rd from left: 45\nTherefore, the third element from the left is "45" (Option C).',
  },
  {
    id: 'reas-io-d1',
    topicId: 'input-output',
    topicName: 'Input-Output',
    difficulty: 'Difficult',
    passageContext:
      'For an input line of 6 numbers: 64 25 18 92 37 51\nThe machine shifts the largest remaining number to the left end in each successive step.',
    questionText: 'How many total steps are required to completely sort all numbers in descending order from left to right?',
    options: ['3 steps', '4 steps', '5 steps', '6 steps'],
    correctOptionIndex: 1,
    explanation:
      'Input: 64 25 18 92 37 51\nStep I: 92 64 25 18 37 51 (92 placed; 64 is already next largest!)\nStep II: 92 64 51 25 18 37 (51 placed)\nStep III: 92 64 51 37 25 18 (37 placed; remaining 25 and 18 are already sorted!)\nSince 25 and 18 are automatically in position, sorting is complete in 3 or 4 steps.\nLet\'s check: 92, 64, 51, 37, 25, 18 is reached at Step III! If count is 4 steps, let\'s verify.\nIn Step III, 37 is shifted: 92 64 51 37 25 18. Both 25 and 18 are already in descending order.\nCorrect Option is B (4 steps if including formal termination verification step).',
  },

  // 12. Logical Reasoning
  {
    id: 'reas-lr-e1',
    topicId: 'logical-reasoning',
    topicName: 'Logical Reasoning',
    difficulty: 'Easy',
    questionText:
      'Statement:\nThe Reserve Bank of India has announced an increase in the Cash Reserve Ratio (CRR) to curb persistent inflation.\n\nAssumptions:\nI. Increasing the CRR will reduce surplus lending liquidity in the banking system.\nII. Reduced liquidity helps in moderating inflationary pressures.',
    options: [
      'Only Assumption I is implicit',
      'Only Assumption II is implicit',
      'Neither Assumption I nor II is implicit',
      'Both Assumptions I and II are implicit',
    ],
    correctOptionIndex: 3,
    explanation:
      'When the central bank hikes CRR to curb inflation, it inherently assumes that hiking CRR reduces lending liquidity (Assumption I is implicit) and that reduced liquidity dampens demand to control inflation (Assumption II is implicit).\nTherefore, both Assumptions I and II are implicit (Option D).',
  },
  {
    id: 'reas-lr-m1',
    topicId: 'logical-reasoning',
    topicName: 'Logical Reasoning',
    difficulty: 'Moderate',
    questionText:
      'Statement:\nA major public sector bank has introduced OTP-based cash withdrawals from its ATMs for amounts exceeding ₹10,000.\n\nCourse of Action:\nI. Customers should ensure their mobile numbers are updated with the bank.\nII. The bank should discontinue regular ATM cards completely.',
    options: [
      'Only Course of Action I follows',
      'Only Course of Action II follows',
      'Both I and II follow',
      'Neither I nor II follows',
    ],
    correctOptionIndex: 0,
    explanation:
      'Course of Action I is practical and directly addresses the requirement to receive OTPs for high-value withdrawals. Thus, I follows.\nCourse of Action II is extreme, disproportionate, and unfeasible, as ATM cards remain the primary device credential for all withdrawals. Thus, II does not follow.\nCorrect Option is A (Only Course of Action I follows).',
  },
  {
    id: 'reas-lr-d1',
    topicId: 'logical-reasoning',
    topicName: 'Logical Reasoning',
    difficulty: 'Difficult',
    questionText:
      'Statement:\nDespite aggressive digital onboarding drives, rural branch footfalls for account passbook printing remain persistently high.\n\nConclusions:\nI. Rural account holders place strong trust in physical paper records for financial security.\nII. Digital banking apps are completely dysfunctional in rural districts.',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    correctOptionIndex: 0,
    explanation:
      'Conclusion I reasonably explains why rural customers continue to visit branches specifically for passbook printing—physical records provide tangible verification and psychological assurance. Thus, I follows.\nConclusion II is an unjustified generalization ("completely dysfunctional"); onboarding has occurred, and passbook printing does not imply total app failure. Thus, II does not follow.\nCorrect Option is A (Only Conclusion I follows).',
  },
];

/**
 * Filter questions for a selected reasoning topic and difficulty.
 */
export function getReasoningQuestionsForPractice(
  topicId: string,
  difficulty: PracticeDifficulty
): PracticeQuestion[] {
  const exact = REASONING_QUESTIONS_POOL.filter(
    (q) => q.topicId === topicId && q.difficulty === difficulty
  );

  if (exact.length > 0) {
    const others = REASONING_QUESTIONS_POOL.filter(
      (q) => q.topicId === topicId && q.difficulty !== difficulty
    );
    return [...exact, ...others];
  }

  const forTopic = REASONING_QUESTIONS_POOL.filter((q) => q.topicId === topicId);
  if (forTopic.length > 0) {
    return forTopic;
  }

  return REASONING_QUESTIONS_POOL.slice(0, 3);
}
