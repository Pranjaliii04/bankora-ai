/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  ExamPassPlanId,
  PaymentGateway,
  UserExamPass,
  getExamPassPlanById,
} from '../types/payments.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLED_DATA_DIR = path.join(__dirname, '..', '..', 'data', 'admin_store');
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'bankora_admin_store')
  : BUNDLED_DATA_DIR;

const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'subscriptions.json');

// Ephemeral HMAC key used strictly for sandbox order signing when live gateway keys are unset
const SANDBOX_SIGNING_SECRET =
  process.env.PAYMENT_SANDBOX_SECRET || crypto.randomBytes(32).toString('hex');

function ensureDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('Failed to ensure subscriptions directory:', err);
  }
}

function readSubscriptions(): UserExamPass[] {
  try {
    if (fs.existsSync(SUBSCRIPTIONS_FILE)) {
      const raw = fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (err) {
    console.error('Error reading subscriptions store:', err);
  }
  return [];
}

function writeSubscriptions(records: UserExamPass[]): void {
  ensureDir();
  try {
    fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(records, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing subscriptions store:', err);
  }
}

export function isValidUpiVpa(vpa: string): boolean {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(vpa.trim());
}

export function maskUpiVpa(vpa?: string): string | undefined {
  if (!vpa) return undefined;
  const trimmed = vpa.trim();
  const [userPart, handle] = trimmed.split('@');
  if (!userPart || !handle) return undefined;
  const visible = userPart.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, Math.min(userPart.length - 2, 6)))}@${handle}`;
}

export function signSandboxOrder(params: {
  orderId: string;
  userId: string;
  planId: ExamPassPlanId;
  gateway: PaymentGateway;
  amountInr: number;
}): string {
  const payload = `${params.orderId}|${params.userId}|${params.planId}|${params.gateway}|${params.amountInr}`;
  return crypto.createHmac('sha256', SANDBOX_SIGNING_SECRET).update(payload).digest('hex');
}

export function verifyTimingSafeSignature(expectedHex: string, actualHex: string): boolean {
  if (!expectedHex || !actualHex || expectedHex.length !== actualHex.length) {
    return false;
  }
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expectedHex, 'hex'),
      Buffer.from(actualHex, 'hex')
    );
  } catch {
    return false;
  }
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return verifyTimingSafeSignature(expected, signature);
}

export function activateExamPassForUser(params: {
  userId: string;
  userEmail: string;
  planId: ExamPassPlanId;
  gateway: PaymentGateway;
  orderId: string;
  paymentId: string;
  mode: 'live' | 'sandbox';
  upiApp?: string;
  upiVpa?: string;
}): UserExamPass {
  const plan = getExamPassPlanById(params.planId);
  if (!plan) {
    throw new Error('Invalid exam pass plan.');
  }

  const all = readSubscriptions();
  // Prevent duplicate activation for the same orderId
  const existingOrder = all.find((s) => s.orderId === params.orderId && s.userId === params.userId);
  if (existingOrder) {
    return existingOrder;
  }

  const now = new Date();
  const expires = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

  const newPass: UserExamPass = {
    id: `sub_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
    userId: params.userId,
    userEmail: params.userEmail.trim().toLowerCase(),
    planId: plan.id,
    planName: plan.name,
    amountPaidInr: plan.priceInr,
    gateway: params.gateway,
    upiApp: params.upiApp,
    upiVpaMasked: maskUpiVpa(params.upiVpa),
    orderId: params.orderId,
    paymentId: params.paymentId,
    mode: params.mode,
    status: 'active',
    purchasedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };

  // Mark previous active passes for this user as superseded/inactive if lower or overlapping, keeping history
  const updated = [newPass, ...all];
  writeSubscriptions(updated);
  return newPass;
}

export function claimFreeExperimentPass(params: {
  userId: string;
  userEmail: string;
}): { pass: UserExamPass; alreadyActive: boolean } {
  const plan = getExamPassPlanById('pass_free_6m');
  if (!plan) {
    throw new Error('6-month free experiment plan configuration missing.');
  }

  const all = readSubscriptions();
  const nowMs = Date.now();
  const existing = all.find(
    (s) => s.userId === params.userId && s.planId === 'pass_free_6m'
  );
  if (existing && new Date(existing.expiresAt).getTime() > nowMs) {
    return { pass: existing, alreadyActive: true };
  }

  const now = new Date();
  const expires = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  const orderId = `free6m_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const paymentId = `exp_free_${crypto.randomBytes(4).toString('hex')}`;

  const newPass: UserExamPass = {
    id: `sub_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
    userId: params.userId,
    userEmail: params.userEmail.trim().toLowerCase(),
    planId: 'pass_free_6m',
    planName: plan.name,
    amountPaidInr: 0,
    gateway: 'free_experiment',
    orderId,
    paymentId,
    mode: 'live',
    status: 'active',
    purchasedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };

  writeSubscriptions([newPass, ...all]);
  return { pass: newPass, alreadyActive: false };
}

export function getActiveExamPassForUser(userId: string): UserExamPass | null {
  if (!userId) return null;
  const now = Date.now();
  const all = readSubscriptions().filter((s) => s.userId === userId);
  for (const pass of all) {
    if (pass.status === 'active' && new Date(pass.expiresAt).getTime() > now) {
      return pass;
    }
  }
  return null;
}

export function getPassHistoryForUser(userId: string): UserExamPass[] {
  if (!userId) return [];
  return readSubscriptions().filter((s) => s.userId === userId);
}
