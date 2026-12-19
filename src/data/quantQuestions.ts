/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QuantDifficulty = 'Easy' | 'Moderate' | 'Difficult';

export interface QuantQuestion {
  id: string;
  topicId: string;
  topicName: string;
  difficulty: QuantDifficulty;
  questionText: string;
  options: string[]; // exactly 4 options
  correctOptionIndex: number; // 0, 1, 2, 3
  explanation: string;
}

export interface QuantTopicInfo {
  id: string;
  name: string;
  shortTag: string;
  description: string;
  weightage: string;
}

export const QUANT_TOPICS_LIST: QuantTopicInfo[] = [
  {
    id: 'simplification',
    name: 'Simplification and Approximation',
    shortTag: 'BODMAS & Roots',
    description: 'Mental arithmetic, BODMAS precedence, surds, indices, and percentage conversions.',
    weightage: 'High (5-10 Qs in Prelims)',
  },
  {
    id: 'number-series',
    name: 'Number Series',
    shortTag: 'Patterns & Logic',
    description: 'Missing term and wrong term identification based on difference, ratio, and squares.',
    weightage: 'High (5 Qs in Prelims)',
  },
  {
    id: 'quadratic-equations',
    name: 'Quadratic Equations',
    shortTag: 'Inequalities',
    description: 'Factorization and root comparison (x vs y) using sign-convention shortcuts.',
    weightage: 'High (5 Qs in Prelims)',
  },
  {
    id: 'percentage',
    name: 'Percentage',
    shortTag: 'Base Arithmetic',
    description: 'Fractional equivalents, consumption changes, population growth, and exam marks.',
    weightage: 'Core Arithmetic Concept',
  },
  {
    id: 'ratio-proportion',
    name: 'Ratio and Proportion',
    shortTag: 'Proportions & Mixtures',
    description: 'Income-expenditure splits, age problems, partnership shares, and alloy ratios.',
    weightage: 'Core Arithmetic Concept',
  },
  {
    id: 'average',
    name: 'Average',
    shortTag: 'Central Tendency',
    description: 'Consecutive numbers, weighted averages, age replacement problems, and cricket scores.',
    weightage: 'Moderate (1-2 Qs in Prelims)',
  },
  {
    id: 'profit-loss',
    name: 'Profit and Loss',
    shortTag: 'Commercial Math',
    description: 'Cost price, selling price, marked price, successive discounts, and dishonest dealer math.',
    weightage: 'Core (1-2 Qs in Prelims)',
  },
  {
    id: 'simple-compound-interest',
    name: 'Simple and Compound Interest',
    shortTag: 'Interest Compounding',
    description: 'Annual and semi-annual compounding, difference between CI and SI, and installment math.',
    weightage: 'Core (1-2 Qs in Prelims)',
  },
  {
    id: 'time-work',
    name: 'Time and Work',
    shortTag: 'Efficiency & Pipes',
    description: 'Work efficiency ratios, alternate day working, and inlet/outlet pipes and cisterns.',
    weightage: 'Core (1-2 Qs in Prelims)',
  },
  {
    id: 'time-speed-distance',
    name: 'Time, Speed and Distance',
    shortTag: 'Trains & Boats',
    description: 'Relative speed, train crossing platforms and poles, and upstream/downstream boat speeds.',
    weightage: 'Core (1-2 Qs in Prelims)',
  },
  {
    id: 'data-interpretation',
    name: 'Data Interpretation',
    shortTag: 'Tables & Charts',
    description: 'Tabular datasets, bar charts, line graphs, pie distributions, and caselet paragraphs.',
    weightage: 'Core (10-15 Qs Prelims / 35 Qs Mains)',
  },
];

export const QUANT_QUESTIONS_POOL: QuantQuestion[] = [
  // 1. Simplification and Approximation
  {
    id: 'simp-e1',
    topicId: 'simplification',
    topicName: 'Simplification and Approximation',
    difficulty: 'Easy',
    questionText: 'What is the exact value of the following arithmetic expression: (15 × 14) + 120 - (45 ÷ 3)?',
    options: ['305', '315', '325', '335'],
    correctOptionIndex: 1,
    explanation: 'Step 1: Multiplication: 15 × 14 = 210.\nStep 2: Division: 45 ÷ 3 = 15.\nStep 3: Combine according to BODMAS: 210 + 120 - 15 = 330 - 15 = 315.\nCorrect Option is B (315).',
  },
  {
    id: 'simp-m1',
    topicId: 'simplification',
    topicName: 'Simplification and Approximation',
    difficulty: 'Moderate',
    questionText: 'What approximate value should replace the question mark (?) in the following equation: (39.98% of 650.05) + √(289.10) - ? = (14.02)²?',
    options: ['73', '81', '89', '97'],
    correctOptionIndex: 1,
    explanation: 'Step 1: Round to integers: 40% of 650 + √289 - ? = 14².\nStep 2: 40% of 650 = (40/100) × 650 = 260.\nStep 3: √289 = 17.\nStep 4: 14² = 196.\nStep 5: 260 + 17 - ? = 196 => 277 - ? = 196 => ? = 277 - 196 = 81.\nCorrect Option is B (81).',
  },
  {
    id: 'simp-d1',
    topicId: 'simplification',
    topicName: 'Simplification and Approximation',
    difficulty: 'Difficult',
    questionText: 'Evaluate the expression: (45% of 800) + (35% of 640) - (25% of 960).',
    options: ['334', '344', '354', '364'],
    correctOptionIndex: 1,
    explanation: 'Step 1: 45% of 800 = 0.45 × 800 = 360.\nStep 2: 35% of 640 = 0.35 × 640 = 224.\nStep 3: 25% of 960 = 960 ÷ 4 = 240.\nStep 4: Combine: 360 + 224 - 240 = 360 - 16 = 344.\nCorrect Option is B (344).',
  },

  // 2. Number Series
  {
    id: 'ns-e1',
    topicId: 'number-series',
    topicName: 'Number Series',
    difficulty: 'Easy',
    questionText: 'Find the missing number in the sequence: 12, 19, 28, 39, 52, ?',
    options: ['63', '65', '67', '69'],
    correctOptionIndex: 2,
    explanation: 'Calculate differences between successive terms:\n19 - 12 = +7\n28 - 19 = +9\n39 - 28 = +11\n52 - 39 = +13\nThe difference increases by 2 each step. Next difference = +15.\nMissing term = 52 + 15 = 67.\nCorrect Option is C (67).',
  },
  {
    id: 'ns-m1',
    topicId: 'number-series',
    topicName: 'Number Series',
    difficulty: 'Moderate',
    questionText: 'Identify the next term in the series: 6, 13, 28, 59, 122, ?',
    options: ['245', '249', '253', '257'],
    correctOptionIndex: 1,
    explanation: 'Pattern: (Term × 2) + n, where n starts at 1 and increases by 1:\n6 × 2 + 1 = 13\n13 × 2 + 2 = 28\n28 × 2 + 3 = 59\n59 × 2 + 4 = 122\nNext term = (122 × 2) + 5 = 244 + 5 = 249.\nCorrect Option is B (249).',
  },
  {
    id: 'ns-d1',
    topicId: 'number-series',
    topicName: 'Number Series',
    difficulty: 'Difficult',
    questionText: 'Find the missing term in the sequence: 7, 8, 18, 57, 232, ?',
    options: ['1155', '1160', '1165', '1170'],
    correctOptionIndex: 2,
    explanation: 'Pattern: (Previous term × n) + n, for n = 1, 2, 3, 4, 5:\n7 × 1 + 1 = 8\n8 × 2 + 2 = 18\n18 × 3 + 3 = 57\n57 × 4 + 4 = 228 + 4 = 232\nNext term = (232 × 5) + 5 = 1160 + 5 = 1165.\nCorrect Option is C (1165).',
  },

  // 3. Quadratic Equations
  {
    id: 'qe-e1',
    topicId: 'quadratic-equations',
    topicName: 'Quadratic Equations',
    difficulty: 'Easy',
    questionText: 'Establish the relationship between x and y given the two equations:\nI. x² - 9x + 20 = 0\nII. y² - 11y + 30 = 0',
    options: ['x > y', 'x < y', 'x ≥ y', 'x ≤ y'],
    correctOptionIndex: 3,
    explanation: 'Equation I: x² - 9x + 20 = 0\n(x - 4)(x - 5) = 0 => x = 4, 5.\n\nEquation II: y² - 11y + 30 = 0\n(y - 5)(y - 6) = 0 => y = 5, 6.\n\nComparison:\nFor x = 4: 4 < 5 and 4 < 6 (x < y).\nFor x = 5: 5 = 5 and 5 < 6 (x ≤ y).\nOverall relationship: x ≤ y.\nCorrect Option is D (x ≤ y).',
  },
  {
    id: 'qe-m1',
    topicId: 'quadratic-equations',
    topicName: 'Quadratic Equations',
    difficulty: 'Moderate',
    questionText: 'Compare the roots of x and y:\nI. 2x² - 7x + 6 = 0\nII. 2y² - 11y + 15 = 0',
    options: ['x > y', 'x < y', 'x ≤ y', 'Relationship cannot be determined'],
    correctOptionIndex: 1,
    explanation: 'Equation I: 2x² - 7x + 6 = 0\n2 × 6 = 12. Factors summing to -7 are -4 and -3.\nRoots: x = +4/2, +3/2 => x = 2, 1.5.\n\nEquation II: 2y² - 11y + 15 = 0\n2 × 15 = 30. Factors summing to -11 are -6 and -5.\nRoots: y = +6/2, +5/2 => y = 3, 2.5.\n\nComparison: Every value of x (1.5, 2) is strictly less than every value of y (2.5, 3).\nHence, x < y.\nCorrect Option is B (x < y).',
  },
  {
    id: 'qe-d1',
    topicId: 'quadratic-equations',
    topicName: 'Quadratic Equations',
    difficulty: 'Difficult',
    questionText: 'Compare the values of x and y:\nI. 3x² - 14x + 15 = 0\nII. 2y² - 13y + 21 = 0',
    options: ['x > y', 'x < y', 'x ≤ y', 'Relationship cannot be established'],
    correctOptionIndex: 2,
    explanation: 'Equation I: 3x² - 14x + 15 = 0\n3 × 15 = 45. Factors of 45 adding to -14 are -9 and -5.\nRoots: x = 9/3, 5/3 => x = 3, 1.67.\n\nEquation II: 2y² - 13y + 21 = 0\n2 × 21 = 42. Factors of 42 adding to -13 are -7 and -6.\nRoots: y = 7/2, 6/2 => y = 3.5, 3.\n\nComparison:\nx = 3: 3 < 3.5 and 3 = 3 (x ≤ y).\nx = 1.67: 1.67 < 3.5 and 1.67 < 3 (x < y).\nOverall relationship: x ≤ y.\nCorrect Option is C (x ≤ y).',
  },

  // 4. Percentage
  {
    id: 'pct-e1',
    topicId: 'percentage',
    topicName: 'Percentage',
    difficulty: 'Easy',
    questionText: 'If 25% of a number is equal to 75, what is 40% of the same number?',
    options: ['100', '110', '120', '130'],
    correctOptionIndex: 2,
    explanation: 'Let the number be N.\n25% of N = 75 => 0.25 × N = 75 => N = 75 / 0.25 = 300.\nNow, 40% of 300 = 0.40 × 300 = 120.\nCorrect Option is C (120).',
  },
  {
    id: 'pct-m1',
    topicId: 'percentage',
    topicName: 'Percentage',
    difficulty: 'Moderate',
    questionText: 'The price of an essential commodity increases by 25%. By what percentage must a consumer decrease their consumption so that the total expenditure remains unchanged?',
    options: ['15%', '20%', '22.5%', '25%'],
    correctOptionIndex: 1,
    explanation: 'Standard formula for consumption reduction without expenditure change:\nReduction % = [r / (100 + r)] × 100%\nHere r = 25:\nReduction % = [25 / (100 + 25)] × 100% = (25 / 125) × 100% = 1/5 × 100% = 20%.\nCorrect Option is B (20%).',
  },
  {
    id: 'pct-d1',
    topicId: 'percentage',
    topicName: 'Percentage',
    difficulty: 'Difficult',
    questionText: 'In an examination, 65% of candidates passed in Mathematics and 70% passed in English. If 50% passed in both subjects and exactly 45 candidates failed in both subjects, find the total number of candidates who appeared.',
    options: ['250', '300', '350', '400'],
    correctOptionIndex: 1,
    explanation: 'Percentage passing in at least one subject = %Math + %English - %Both\n= 65% + 70% - 50% = 85%.\nPercentage failing in both subjects = 100% - 85% = 15%.\nGiven: 15% of Total = 45.\nTotal candidates = (45 / 15) × 100 = 3 × 100 = 300.\nCorrect Option is B (300).',
  },

  // 5. Ratio and Proportion
  {
    id: 'rp-e1',
    topicId: 'ratio-proportion',
    topicName: 'Ratio and Proportion',
    difficulty: 'Easy',
    questionText: 'The ratio of two positive numbers is 3 : 5. If their sum is 96, what is the value of the larger number?',
    options: ['48', '54', '60', '65'],
    correctOptionIndex: 2,
    explanation: 'Total ratio parts = 3 + 5 = 8 parts.\n8 parts = 96 => 1 part = 96 ÷ 8 = 12.\nLarger number corresponds to 5 parts = 5 × 12 = 60.\nCorrect Option is C (60).',
  },
  {
    id: 'rp-m1',
    topicId: 'ratio-proportion',
    topicName: 'Ratio and Proportion',
    difficulty: 'Moderate',
    questionText: 'The monthly incomes of A and B are in the ratio 5 : 4, and their monthly expenditures are in the ratio 3 : 2. If each saves ₹6,000 per month, what is the monthly income of A?',
    options: ['₹12,000', '₹15,000', '₹18,000', '₹20,000'],
    correctOptionIndex: 1,
    explanation: 'Let incomes be 5x and 4x.\nExpenditures are (5x - 6000) and (4x - 6000).\nGiven ratio: (5x - 6000) / (4x - 6000) = 3 / 2.\nCross-multiplying:\n2(5x - 6000) = 3(4x - 6000)\n10x - 12000 = 12x - 18000\n2x = 6000 => x = 3000.\nIncome of A = 5x = 5 × 3000 = ₹15,000.\nCorrect Option is B (₹15,000).',
  },
  {
    id: 'rp-d1',
    topicId: 'ratio-proportion',
    topicName: 'Ratio and Proportion',
    difficulty: 'Difficult',
    questionText: 'A vessel contains 60 liters of a mixture of milk and water in the ratio 2 : 1. How many liters of water must be added to this mixture so that the ratio of milk to water becomes 1 : 2?',
    options: ['40 liters', '50 liters', '60 liters', '80 liters'],
    correctOptionIndex: 2,
    explanation: 'Initial quantities in 60 L:\nMilk = (2/3) × 60 = 40 liters.\nWater = (1/3) × 60 = 20 liters.\nLet added water be w liters.\nNew milk/water ratio: 40 / (20 + w) = 1 / 2.\nCross-multiplying: 40 × 2 = 20 + w => 80 = 20 + w => w = 60 liters.\nCorrect Option is C (60 liters).',
  },

  // 6. Average
  {
    id: 'avg-e1',
    topicId: 'average',
    topicName: 'Average',
    difficulty: 'Easy',
    questionText: 'The average of 5 consecutive odd integers is 27. What is the product of the smallest and largest integers?',
    options: ['693', '713', '723', '733'],
    correctOptionIndex: 1,
    explanation: 'In consecutive odd numbers, the average is the central (3rd) number = 27.\nThe 5 numbers are 23, 25, 27, 29, 31.\nSmallest = 23, Largest = 31.\nProduct = 23 × 31 = 713.\nCorrect Option is B (713).',
  },
  {
    id: 'avg-m1',
    topicId: 'average',
    topicName: 'Average',
    difficulty: 'Moderate',
    questionText: 'The average age of 24 students in a batch is 15 years. If the instructor\'s age is included, the average age increases by 1 year. What is the instructor\'s age?',
    options: ['38 years', '40 years', '42 years', '45 years'],
    correctOptionIndex: 1,
    explanation: 'Initial total age of 24 students = 24 × 15 = 360 years.\nNew count of persons = 24 + 1 = 25.\nNew average = 15 + 1 = 16 years.\nNew total age = 25 × 16 = 400 years.\nInstructor\'s age = 400 - 360 = 40 years.\nCorrect Option is B (40 years).',
  },
  {
    id: 'avg-d1',
    topicId: 'average',
    topicName: 'Average',
    difficulty: 'Difficult',
    questionText: 'The average score of 50 students in an assessment was 44. Later, it was discovered that scores of two candidates were mistakenly entered as 48 and 32 instead of 84 and 46 respectively. What is the correct average score?',
    options: ['44.5', '45.0', '45.5', '46.0'],
    correctOptionIndex: 1,
    explanation: 'Original total score = 50 × 44 = 2200.\nSum of incorrect marks = 48 + 32 = 80.\nSum of actual correct marks = 84 + 46 = 130.\nNet change to total = 130 - 80 = +50.\nCorrect total score = 2200 + 50 = 2250.\nCorrect average = 2250 ÷ 50 = 45.0.\nCorrect Option is B (45.0).',
  },

  // 7. Profit and Loss
  {
    id: 'pl-e1',
    topicId: 'profit-loss',
    topicName: 'Profit and Loss',
    difficulty: 'Easy',
    questionText: 'A retailer purchases an item for ₹450 and sells it for ₹540. What is the gain percentage on cost?',
    options: ['16.67%', '18%', '20%', '22.5%'],
    correctOptionIndex: 2,
    explanation: 'Profit = Selling Price - Cost Price = 540 - 450 = ₹90.\nProfit % = (Profit / Cost Price) × 100%\n= (90 / 450) × 100% = 1/5 × 100% = 20%.\nCorrect Option is C (20%).',
  },
  {
    id: 'pl-m1',
    topicId: 'profit-loss',
    topicName: 'Profit and Loss',
    difficulty: 'Moderate',
    questionText: 'A dealer marks up merchandise 30% above the cost price and allows a discount of 15% on the marked price. What is the net profit percentage?',
    options: ['9.5%', '10.5%', '11.5%', '12.0%'],
    correctOptionIndex: 1,
    explanation: 'Assume Cost Price (CP) = ₹100.\nMarked Price (MP) = 100 + 30% = ₹130.\nDiscount = 15% of 130 = 0.15 × 130 = ₹19.50.\nSelling Price (SP) = 130 - 19.50 = ₹110.50.\nNet Profit = SP - CP = 110.50 - 100 = 10.50%.\nCorrect Option is B (10.5%).',
  },
  {
    id: 'pl-d1',
    topicId: 'profit-loss',
    topicName: 'Profit and Loss',
    difficulty: 'Difficult',
    questionText: 'By selling 33 meters of fabric, a merchant gains an amount equal to the selling price of 11 meters. Find the merchant\'s gain percentage.',
    options: ['33.33%', '40%', '50%', '66.67%'],
    correctOptionIndex: 2,
    explanation: 'Profit = SP of 33 m - CP of 33 m = SP of 11 m.\nRearranging:\nSP of 33 m - SP of 11 m = CP of 33 m\nSP of 22 m = CP of 33 m\nSP / CP = 33 / 22 = 3 / 2.\nProfit % = [(SP - CP) / CP] × 100% = [(3 - 2) / 2] × 100% = 1/2 × 100% = 50%.\nCorrect Option is C (50%).',
  },

  // 8. Simple and Compound Interest
  {
    id: 'si-e1',
    topicId: 'simple-compound-interest',
    topicName: 'Simple and Compound Interest',
    difficulty: 'Easy',
    questionText: 'What is the simple interest accrued on a principal of ₹8,000 invested at 7.5% per annum for a period of 3 years?',
    options: ['₹1,650', '₹1,800', '₹1,950', '₹2,100'],
    correctOptionIndex: 1,
    explanation: 'Simple Interest = (P × R × T) / 100\n= (8000 × 7.5 × 3) / 100\n= 80 × 22.5 = ₹1,800.\nCorrect Option is B (₹1,800).',
  },
  {
    id: 'si-m1',
    topicId: 'simple-compound-interest',
    topicName: 'Simple and Compound Interest',
    difficulty: 'Moderate',
    questionText: 'Calculate the difference between the compound interest (compounded annually) and simple interest on ₹12,000 for 2 years at an annual interest rate of 10%.',
    options: ['₹100', '₹120', '₹140', '₹160'],
    correctOptionIndex: 1,
    explanation: 'For a 2-year duration, difference CI - SI = P × (R / 100)²\n= 12000 × (10 / 100)²\n= 12000 × (1 / 10)² = 12000 × (1 / 100) = ₹120.\nCorrect Option is B (₹120).',
  },
  {
    id: 'si-d1',
    topicId: 'simple-compound-interest',
    topicName: 'Simple and Compound Interest',
    difficulty: 'Difficult',
    questionText: 'A principal amount invested under annual compound interest doubles itself in 4 years. In how many years will it grow to 8 times the original principal at the same annual interest rate?',
    options: ['8 years', '10 years', '12 years', '16 years'],
    correctOptionIndex: 2,
    explanation: 'Under compound interest, growth is exponential:\nAmount becomes 2¹ times in 4 years.\nTarget is 8 times = 2³ times.\nTime required = power × base duration = 3 × 4 years = 12 years.\nCorrect Option is C (12 years).',
  },

  // 9. Time and Work
  {
    id: 'tw-e1',
    topicId: 'time-work',
    topicName: 'Time and Work',
    difficulty: 'Easy',
    questionText: 'Worker A can complete a project in 12 days and Worker B can complete the same project in 24 days. In how many days can both complete the project working together?',
    options: ['6 days', '7 days', '8 days', '9 days'],
    correctOptionIndex: 2,
    explanation: 'A\'s 1-day work = 1/12.\nB\'s 1-day work = 1/24.\nCombined 1-day work = 1/12 + 1/24 = (2 + 1) / 24 = 3/24 = 1/8.\nTotal time taken together = 8 days.\nCorrect Option is C (8 days).',
  },
  {
    id: 'tw-m1',
    topicId: 'time-work',
    topicName: 'Time and Work',
    difficulty: 'Moderate',
    questionText: 'Inlet Pipe A fills a tank in 15 hours and Inlet Pipe B fills it in 20 hours. Outlet Pipe C can completely empty the tank in 30 hours. If all three pipes are opened together, in how many hours will the tank become completely full?',
    options: ['10 hours', '12 hours', '14 hours', '15 hours'],
    correctOptionIndex: 1,
    explanation: 'Net filling rate per hour = 1/15 + 1/20 - 1/30.\nLCM of 15, 20, 30 = 60.\nNet rate = (4 + 3 - 2) / 60 = 5 / 60 = 1 / 12 tank per hour.\nTime required to fill completely = 12 hours.\nCorrect Option is B (12 hours).',
  },
  {
    id: 'tw-d1',
    topicId: 'time-work',
    topicName: 'Time and Work',
    difficulty: 'Difficult',
    questionText: 'A and B together can finish a job in 12 days, B and C together can finish it in 20 days, while A and C together can finish it in 15 days. How many days would A alone take to finish the entire job?',
    options: ['18 days', '20 days', '24 days', '30 days'],
    correctOptionIndex: 1,
    explanation: 'Add all three pair rates:\n2(A + B + C) = 1/12 + 1/20 + 1/15\nLCM of 12, 20, 15 = 60.\n2(A + B + C) = (5 + 3 + 4) / 60 = 12 / 60 = 1/5.\nTherefore: (A + B + C) = 1 / 10.\nNow, A\'s individual rate = (A + B + C) - (B + C) = 1/10 - 1/20 = 1/20.\nA alone completes the job in 20 days.\nCorrect Option is B (20 days).',
  },

  // 10. Time, Speed and Distance
  {
    id: 'tsd-e1',
    topicId: 'time-speed-distance',
    topicName: 'Time, Speed and Distance',
    difficulty: 'Easy',
    questionText: 'A passenger train travels at a uniform speed of 54 km/h and passes an electric pole in 16 seconds. What is the length of the train in meters?',
    options: ['210 m', '225 m', '240 m', '260 m'],
    correctOptionIndex: 2,
    explanation: 'Convert speed to m/s: 54 × (5/18) = 3 × 5 = 15 m/s.\nWhen crossing a stationary point object, Distance = Length of Train.\nDistance = Speed × Time = 15 m/s × 16 s = 240 meters.\nCorrect Option is C (240 m).',
  },
  {
    id: 'tsd-m1',
    topicId: 'time-speed-distance',
    topicName: 'Time, Speed and Distance',
    difficulty: 'Moderate',
    questionText: 'A motorist covers a journey from Town A to Town B at 40 km/h and returns along the same route at 60 km/h. What is the average speed for the round trip?',
    options: ['46 km/h', '48 km/h', '50 km/h', '52 km/h'],
    correctOptionIndex: 1,
    explanation: 'For equal distance outward and return journeys, harmonic average formula applies:\nAverage Speed = (2 × S1 × S2) / (S1 + S2)\n= (2 × 40 × 60) / (40 + 60) = 4800 / 100 = 48 km/h.\nCorrect Option is B (48 km/h).',
  },
  {
    id: 'tsd-d1',
    topicId: 'time-speed-distance',
    topicName: 'Time, Speed and Distance',
    difficulty: 'Difficult',
    questionText: 'A motorboat travels 36 km downstream in 3 hours and covers 24 km upstream in 4 hours. What is the speed of the stream in km/h?',
    options: ['2 km/h', '3 km/h', '4.5 km/h', '6 km/h'],
    correctOptionIndex: 1,
    explanation: 'Downstream speed (Boat + Stream) = 36 / 3 = 12 km/h.\nUpstream speed (Boat - Stream) = 24 / 4 = 6 km/h.\nSpeed of Stream = (Downstream Speed - Upstream Speed) / 2\n= (12 - 6) / 2 = 6 / 2 = 3 km/h.\nCorrect Option is B (3 km/h).',
  },

  // 11. Data Interpretation
  {
    id: 'di-e1',
    topicId: 'data-interpretation',
    topicName: 'Data Interpretation',
    difficulty: 'Easy',
    questionText: 'A commercial bank reports new account openings across four city branches: Branch A = 320, Branch B = 450, Branch C = 280, Branch D = 550. What is the average number of accounts opened per branch?',
    options: ['380', '400', '420', '450'],
    correctOptionIndex: 1,
    explanation: 'Total accounts opened = 320 + 450 + 280 + 550 = 1,600 accounts.\nNumber of branches = 4.\nAverage = 1,600 ÷ 4 = 400 accounts per branch.\nCorrect Option is B (400).',
  },
  {
    id: 'di-m1',
    topicId: 'data-interpretation',
    topicName: 'Data Interpretation',
    difficulty: 'Moderate',
    questionText: 'In a bank branch\'s retail portfolio, 40% of loans are Home Loans, 25% are Vehicle Loans, 15% are Personal Loans, and the remaining 300 loans are Gold Loans. What is the total count of sanctioned retail loans?',
    options: ['1,200', '1,400', '1,500', '1,800'],
    correctOptionIndex: 2,
    explanation: 'Percentage of Gold Loans = 100% - (40% + 25% + 15%) = 100% - 80% = 20%.\nGiven that 20% corresponds to 300 loans:\nTotal loans = (300 / 20) × 100 = 15 × 100 = 1,500 loans.\nCorrect Option is C (1,500).',
  },
  {
    id: 'di-d1',
    topicId: 'data-interpretation',
    topicName: 'Data Interpretation',
    difficulty: 'Difficult',
    questionText: 'A branch dispatches 800 debit cards. The ratio of RuPay to Visa cards is 5 : 3. If 20% of RuPay cards and 10% of Visa cards fail delivery and return to branch, how many total debit cards were successfully delivered?',
    options: ['650', '660', '670', '680'],
    correctOptionIndex: 2,
    explanation: 'Total cards = 800. Ratio RuPay : Visa = 5 : 3.\nTotal parts = 5 + 3 = 8 => 1 part = 100.\nRuPay cards = 500; Visa cards = 300.\nRuPay delivered = 80% of 500 = 400 cards.\nVisa delivered = 90% of 300 = 270 cards.\nTotal cards delivered = 400 + 270 = 670 cards.\nCorrect Option is C (670).',
  },
];

/**
 * Filter questions for a selected topic and difficulty.
 * If specific difficulty questions are fewer than desired, returns available questions for that topic.
 */
export function getQuestionsForPractice(topicId: string, difficulty: QuantDifficulty): QuantQuestion[] {
  // First attempt: exact topic and difficulty
  const exact = QUANT_QUESTIONS_POOL.filter(
    (q) => q.topicId === topicId && q.difficulty === difficulty
  );

  // If we have at least 1, return exact matches plus other questions from that topic if needed
  if (exact.length > 0) {
    const others = QUANT_QUESTIONS_POOL.filter(
      (q) => q.topicId === topicId && q.difficulty !== difficulty
    );
    return [...exact, ...others];
  }

  // Fallback to all questions for topic
  const forTopic = QUANT_QUESTIONS_POOL.filter((q) => q.topicId === topicId);
  if (forTopic.length > 0) {
    return forTopic;
  }

  // Ultimate fallback
  return QUANT_QUESTIONS_POOL.slice(0, 3);
}
