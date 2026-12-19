/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PunchCategory = 'all' | 'english' | 'gk' | 'math';

export interface PunchQuizItem {
  id: string;
  category: Exclude<PunchCategory, 'all'>;
  kicker: string;
  prompt: string;
  correctText: string;
  wrongText: string;
  explanation: string;
}

export const PUNCH_QUIZ_DECK: PunchQuizItem[] = [
  // ENGLISH CONFUSABLES (Freshen-up inspired by classroom quiz bot)
  {
    id: 'pq_e1',
    category: 'english',
    kicker: 'SPELLING CHECK',
    prompt: 'CORRECT SPELLING?',
    correctText: 'REFERRED',
    wrongText: 'REFERED',
    explanation: '"Referred" doubles the final "r" when adding "-ed" because stress falls on the second syllable.',
  },
  {
    id: 'pq_e2',
    category: 'english',
    kicker: 'GRAMMAR SNAP',
    prompt: 'THE DOG WAGGED ___ TAIL',
    correctText: 'ITS',
    wrongText: "IT'S",
    explanation: '"ITS" shows possession (belonging to it). "IT\'S" is short for "it is" or "it has".',
  },
  {
    id: 'pq_e3',
    category: 'english',
    kicker: 'SPELLING CHECK',
    prompt: 'CORRECT SPELLING?',
    correctText: 'SEPARATE',
    wrongText: 'SEPERATE',
    explanation: 'Remember: there is "A RAT" in sepARATe.',
  },
  {
    id: 'pq_e4',
    category: 'english',
    kicker: 'WORD CHOICE',
    prompt: 'RATE HIKES ___ BORROWERS',
    correctText: 'AFFECT',
    wrongText: 'EFFECT',
    explanation: 'AFFECT is usually the Action/Verb; EFFECT is usually the Result/Noun.',
  },
  {
    id: 'pq_e5',
    category: 'english',
    kicker: 'BANKING VOCAB',
    prompt: 'LOAN BASE AMOUNT IS ___',
    correctText: 'PRINCIPAL',
    wrongText: 'PRINCIPLE',
    explanation: 'PRINCIPAL means original loan money or main chief; PRINCIPLE means a rule or belief.',
  },
  {
    id: 'pq_e6',
    category: 'english',
    kicker: 'SPELLING CHECK',
    prompt: 'CORRECT SPELLING?',
    correctText: 'ACCOMMODATE',
    wrongText: 'ACCOMODATE',
    explanation: 'Accommodate is big enough for TWO c’s and TWO m’s.',
  },
  {
    id: 'pq_e7',
    category: 'english',
    kicker: 'GRAMMAR SNAP',
    prompt: 'NEITHER CLERK ___ PRESENT',
    correctText: 'WAS',
    wrongText: 'WERE',
    explanation: 'With "Neither + singular noun", use singular verb "was".',
  },
  {
    id: 'pq_e8',
    category: 'english',
    kicker: 'SPELLING CHECK',
    prompt: 'CORRECT SPELLING?',
    correctText: 'RECEIPT',
    wrongText: 'RECIEPT',
    explanation: '"I before E except after C" -> reCEIpt.',
  },
  {
    id: 'pq_e9',
    category: 'english',
    kicker: 'GRAMMAR SNAP',
    prompt: 'SHE COMPLIES ___ RBI RULES',
    correctText: 'WITH',
    wrongText: 'TO',
    explanation: '"Comply" always takes the preposition "with".',
  },
  {
    id: 'pq_e10',
    category: 'english',
    kicker: 'SPELLING CHECK',
    prompt: 'CORRECT SPELLING?',
    correctText: 'OCCURRENCE',
    wrongText: 'OCCURENCE',
    explanation: 'Occurrence has double "c" and double "r".',
  },

  // BANKING & GENERAL AWARENESS FRESHENERS
  {
    id: 'pq_g1',
    category: 'gk',
    kicker: 'WORLD GEOGRAPHY',
    prompt: 'LARGEST OCEAN ON EARTH?',
    correctText: 'PACIFIC',
    wrongText: 'ATLANTIC',
    explanation: 'The Pacific Ocean covers about one-third of Earth’s surface — the largest & deepest ocean.',
  },
  {
    id: 'pq_g2',
    category: 'gk',
    kicker: 'BANKING BASICS',
    prompt: 'HEADQUARTERS OF RBI?',
    correctText: 'MUMBAI',
    wrongText: 'NEW DELHI',
    explanation: 'Reserve Bank of India (RBI) moved its permanent headquarters to Mumbai in 1937.',
  },
  {
    id: 'pq_g3',
    category: 'gk',
    kicker: 'INSURANCE EXAM GK',
    prompt: 'INSURANCE REGULATOR IN INDIA?',
    correctText: 'IRDAI',
    wrongText: 'SEBI',
    explanation: 'IRDAI (Hyderabad) regulates insurance; SEBI regulates securities & stock markets.',
  },
  {
    id: 'pq_g4',
    category: 'gk',
    kicker: 'PAYMENT SYSTEMS',
    prompt: 'WHO OPERATES UPI & RUPAY?',
    correctText: 'NPCI',
    wrongText: 'NABARD',
    explanation: 'National Payments Corporation of India (NPCI) operates UPI, RuPay, and IMPS.',
  },
  {
    id: 'pq_g5',
    category: 'gk',
    kicker: 'BANKING FUNDS TRANSFER',
    prompt: 'HIGH-VALUE ₹2L+ REAL-TIME?',
    correctText: 'RTGS',
    wrongText: 'NEFT',
    explanation: 'RTGS (minimum ₹2 lakh) settles transactions instantly in real time.',
  },
  {
    id: 'pq_g6',
    category: 'gk',
    kicker: 'DEVELOPMENT BANKS',
    prompt: 'SIDBI HEADQUARTERS CITY?',
    correctText: 'LUCKNOW',
    wrongText: 'KOLKATA',
    explanation: 'Small Industries Development Bank of India (SIDBI) is headquartered in Lucknow.',
  },
  {
    id: 'pq_g7',
    category: 'gk',
    kicker: 'MONETARY POLICY',
    prompt: 'HOW MANY MEMBERS IN MPC?',
    correctText: '6 MEMBERS',
    wrongText: '8 MEMBERS',
    explanation: 'India’s Monetary Policy Committee (MPC) has 6 members (3 RBI + 3 Govt nominees).',
  },
  {
    id: 'pq_g8',
    category: 'gk',
    kicker: 'BANKING HISTORY',
    prompt: 'YEAR RBI WAS NATIONALIZED?',
    correctText: '1949',
    wrongText: '1935',
    explanation: 'RBI was established on 1 April 1935 and nationalized on 1 January 1949.',
  },

  // TABLES, SQUARES & CUBES SNAP PUNCHES
  {
    id: 'pq_m1',
    category: 'math',
    kicker: 'HIGH-YIELD TABLE',
    prompt: '17 × 8 = ?',
    correctText: '136',
    wrongText: '146',
    explanation: '17 × 8 = (10×8) + (7×8) = 80 + 56 = 136.',
  },
  {
    id: 'pq_m2',
    category: 'math',
    kicker: 'SQUARE RECALL',
    prompt: '23² = ?',
    correctText: '529',
    wrongText: '579',
    explanation: '23² = 529 (easy anchor: 22²=484, 23²=529, 24²=576).',
  },
  {
    id: 'pq_m3',
    category: 'math',
    kicker: 'CUBE RECALL',
    prompt: '12³ = ?',
    correctText: '1728',
    wrongText: '1768',
    explanation: '12³ = 144 × 12 = 1728 (the famous Hardy-Ramanujan cube!).',
  },
  {
    id: 'pq_m4',
    category: 'math',
    kicker: 'HIGH-YIELD TABLE',
    prompt: '19 × 7 = ?',
    correctText: '133',
    wrongText: '143',
    explanation: '19 × 7 = (20×7) − 7 = 140 − 7 = 133.',
  },
  {
    id: 'pq_m5',
    category: 'math',
    kicker: 'SQUARE RECALL',
    prompt: '27² = ?',
    correctText: '729',
    wrongText: '789',
    explanation: '27² = 729 (also 9³ = 729 and 3⁶ = 729!).',
  },
  {
    id: 'pq_m6',
    category: 'math',
    kicker: 'CUBE RECALL',
    prompt: '13³ = ?',
    correctText: '2197',
    wrongText: '2179',
    explanation: '13³ = 2197 (ends in 7 because 3³ ends in 7!).',
  },
  {
    id: 'pq_m7',
    category: 'math',
    kicker: 'SQUARE RECALL',
    prompt: '29² = ?',
    correctText: '841',
    wrongText: '861',
    explanation: '29² = 841 (notice 21² = 441 and 29² = 841 both end in 41!).',
  },
  {
    id: 'pq_m8',
    category: 'math',
    kicker: 'CUBE RECALL',
    prompt: '15³ = ?',
    correctText: '3375',
    wrongText: '3275',
    explanation: '15³ = 225 × 15 = 3375.',
  },
  {
    id: 'pq_m9',
    category: 'math',
    kicker: 'HIGH-YIELD TABLE',
    prompt: '24 × 6 = ?',
    correctText: '144',
    wrongText: '154',
    explanation: '24 × 6 = 12 × 12 = 144.',
  },
  {
    id: 'pq_m10',
    category: 'math',
    kicker: 'SQUARE RECALL',
    prompt: '36² = ?',
    correctText: '1296',
    wrongText: '1276',
    explanation: '36² = (50−14)² -> (25−14)|14² -> 11 + 1 | 96 = 1296.',
  },
];

export interface ActivePunchCard {
  item: PunchQuizItem;
  leftText: string;
  rightText: string;
  correctSide: 'left' | 'right';
}

export function buildPunchQuizRound(category: PunchCategory, maxCards = 15): ActivePunchCard[] {
  const pool =
    category === 'all'
      ? PUNCH_QUIZ_DECK
      : PUNCH_QUIZ_DECK.filter((q) => q.category === category);

  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, maxCards);
  return shuffled.map((item) => {
    const placeCorrectLeft = Math.random() < 0.5;
    return {
      item,
      leftText: placeCorrectLeft ? item.correctText : item.wrongText,
      rightText: placeCorrectLeft ? item.wrongText : item.correctText,
      correctSide: placeCorrectLeft ? 'left' : 'right',
    };
  });
}
