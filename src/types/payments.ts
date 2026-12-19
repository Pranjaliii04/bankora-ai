/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExamPassPlanId =
  | 'pass_free_6m'
  | 'pass_prelims_99'
  | 'pass_pro_199'
  | 'pass_annual_299';

export type PaymentGateway = 'razorpay' | 'cashfree' | 'free_experiment';
export type UpiAppOption = 'gpay' | 'phonepe' | 'paytm' | 'bhim' | 'vpa';

export interface ExamPassPlan {
  id: ExamPassPlanId;
  name: string;
  tagline: string;
  priceInr: number;
  originalPriceInr: number;
  durationDays: number;
  durationLabel: string;
  badge?: string;
  isPopular?: boolean;
  isFreeExperiment?: boolean;
  features: string[];
}

export interface UserExamPass {
  id: string;
  userId: string;
  userEmail: string;
  planId: ExamPassPlanId;
  planName: string;
  amountPaidInr: number;
  gateway: PaymentGateway;
  upiApp?: string;
  upiVpaMasked?: string;
  orderId: string;
  paymentId: string;
  mode: 'live' | 'sandbox';
  status: 'active' | 'expired';
  purchasedAt: string;
  expiresAt: string;
}

export interface CreateOrderResponse {
  orderId: string;
  amountInPaise: number;
  amountInr: number;
  currency: 'INR';
  gateway: PaymentGateway;
  mode: 'live' | 'sandbox';
  plan: ExamPassPlan;
  razorpayKeyId?: string;
  cashfreePaymentSessionId?: string;
  cashfreeEnv?: 'sandbox' | 'production';
  sandboxVerificationToken?: string;
  upiDeepLink: string;
}

export const FREE_EXPERIMENT_PLAN: ExamPassPlan = {
  id: 'pass_free_6m',
  name: '6-Month Free Experiment Pass',
  tagline: 'First 6 months completely free for all banking & insurance aspirants',
  priceInr: 0,
  originalPriceInr: 499,
  durationDays: 180,
  durationLabel: '180 Days (First 6 Months Free)',
  badge: 'First 6 Months Free Experiment',
  isFreeExperiment: true,
  features: [
    'Full access to all 24 exams: IBPS, SBI, RRB, RBI Grade A/B, NABARD & NICL/LIC',
    'All Prelims & Mains timed mocks, PYQs, and sectional speed drills',
    'Multilingual support across 13 Indian languages & AI Study Mentor',
    'Direct student feedback channel to help us refine Bankora AI',
  ],
};

export const EXAM_PASS_PLANS: ExamPassPlan[] = [
  {
    id: 'pass_prelims_99',
    name: 'Prelims Sprint Pass',
    tagline: 'Focused speed & accuracy boost for upcoming Prelims',
    priceInr: 99,
    originalPriceInr: 199,
    durationDays: 30,
    durationLabel: '30 Days',
    badge: 'Starter Pass',
    features: [
      'Unlimited Prelims full-length & 20-min sectional mocks',
      'Smart Mock-Test Analysis & negative-marking audit',
      'Spaced-repetition flashcards & revision decks',
      '25 AI Doubt Solver & Coach queries per day',
    ],
  },
  {
    id: 'pass_pro_199',
    name: 'PO & Clerk Pro Pass',
    tagline: 'Complete Prelims + Mains prep with unlimited AI coaching',
    priceInr: 199,
    originalPriceInr: 499,
    durationDays: 90,
    durationLabel: '90 Days (3 Months)',
    badge: 'Most Popular',
    isPopular: true,
    features: [
      'Everything in Prelims Sprint + RBI & Insurance Mains DI/Puzzles',
      'Unlimited AI Study Assistant, Daily Coach & Adaptive drills',
      'Memory-based Previous-Year Papers & detailed explanations',
      'AI Exam Readiness Predictor across Banks, RBI & Insurance',
    ],
  },
  {
    id: 'pass_annual_299',
    name: 'All-Banking & Insurance Annual Pass',
    tagline: 'Full-year coverage across all 24 Bank, RBI & Insurance tracks',
    priceInr: 299,
    originalPriceInr: 799,
    durationDays: 365,
    durationLabel: '365 Days (1 Year)',
    badge: 'Best Value · Save 63%',
    features: [
      'All 24 exams: IBPS, SBI, RRB, RBI Grade A/B, NICL, LIC & NIACL',
      'Full Current Affairs, RBI Circulars & Insurance Awareness vault',
      'Unlimited AI flashcard generation & personalized plans',
      'Priority access to newly added Mains & Regulatory test series',
    ],
  },
];

export const ALL_EXAM_PASS_PLANS: ExamPassPlan[] = [FREE_EXPERIMENT_PLAN, ...EXAM_PASS_PLANS];

export function getExamPassPlanById(planId: string): ExamPassPlan | undefined {
  return ALL_EXAM_PASS_PLANS.find((p) => p.id === planId);
}
