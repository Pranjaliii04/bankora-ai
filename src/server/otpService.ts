/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import crypto from 'crypto';
import {
  normalizeAndValidateIndianPhone,
  validateGenuineEmail,
  validateStrongPassword,
} from '../utils/passwordPolicy.ts';

export type OtpChannel = 'email' | 'phone';

interface OtpChallengeRecord {
  challengeId: string;
  channel: OtpChannel;
  identifier: string; // normalized email or +91XXXXXXXXXX
  otpHash: string;
  expiresAt: number;
  lastSentAt: number;
  failedAttempts: number;
  verified: boolean;
}

const OTP_SIGNING_SECRET =
  process.env.OTP_SIGNING_SECRET && process.env.OTP_SIGNING_SECRET.trim().length > 0
    ? process.env.OTP_SIGNING_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const otpStore = new Map<string, OtpChallengeRecord>();
const verifiedProofStore = new Map<string, { identifier: string; channel: OtpChannel; expiresAt: number }>();

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 25 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;

function hashOtp(challengeId: string, otp: string): string {
  return crypto
    .createHmac('sha256', OTP_SIGNING_SECRET)
    .update(`${challengeId}:${otp}`)
    .digest('hex');
}

function purgeExpired() {
  const now = Date.now();
  for (const [key, rec] of otpStore.entries()) {
    if (rec.expiresAt < now) {
      otpStore.delete(key);
    }
  }
  for (const [token, proof] of verifiedProofStore.entries()) {
    if (proof.expiresAt < now) {
      verifiedProofStore.delete(token);
    }
  }
}

export interface SendOtpResult {
  success: boolean;
  error?: string;
  challengeId?: string;
  maskedTarget?: string;
  expiresInSeconds?: number;
  deliveryMode?: 'live-provider';
  deliveryNote?: string;
}

export interface OtpProviderStatus {
  emailOtpEnabled: boolean;
  phoneOtpEnabled: boolean;
  emailProvider: 'resend' | 'none';
  phoneProvider: 'twilio' | 'none';
}

export function isEmailOtpConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function isPhoneOtpConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_FROM_NUMBER?.trim()
  );
}

export function getOtpProviderStatus(): OtpProviderStatus {
  const emailOtpEnabled = isEmailOtpConfigured();
  const phoneOtpEnabled = isPhoneOtpConfigured();
  return {
    emailOtpEnabled,
    phoneOtpEnabled,
    emailProvider: emailOtpEnabled ? 'resend' : 'none',
    phoneProvider: phoneOtpEnabled ? 'twilio' : 'none',
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskContact(channel: OtpChannel, identifier: string): string {
  if (channel === 'phone') {
    return `${identifier.slice(0, 5)}••••${identifier.slice(-2)}`;
  }
  const [local, domain] = identifier.split('@');
  if (!local || !domain) return identifier;
  const shown = local.slice(0, Math.min(2, local.length));
  return `${shown}•••@${domain}`;
}

async function tryExternalEmailDelivery(
  toEmail: string,
  otpCode: string,
  userName: string
): Promise<{ sent: boolean; reason?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.OTP_FROM_EMAIL?.trim() || 'Bankora AI <onboarding@resend.dev>';

  if (!resendKey) {
    return { sent: false, reason: 'Email OTP service is not configured.' };
  }

  const safeName = escapeHtml((userName || 'Aspirant').trim());
  const safeOtp = escapeHtml(otpCode);

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: 'Your Bankora AI Verification Code',
        text: `Hi ${userName || 'Aspirant'}, your 6-digit Bankora AI verification OTP is ${otpCode}. This code expires in 5 minutes. Do not share it with anyone.`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;">
            <h2 style="margin:0 0 12px;color:#0c1a30;font-size:20px;">Verify your Bankora AI account</h2>
            <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.5;">
              Hi ${safeName}, use the 6-digit verification code below to complete your registration:
            </p>
            <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#1D4ED8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px;text-align:center;font-family:monospace;">
              ${safeOtp}
            </div>
            <p style="margin:16px 0 0;color:#64748b;font-size:12px;">
              This code expires in 5 minutes. If you did not request this, you can safely ignore this email.
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      console.error(`Resend email delivery rejected with HTTP ${res.status}`);
      return {
        sent: false,
        reason: 'Could not deliver OTP email. Check your sender domain or Resend settings.',
      };
    }
    return { sent: true };
  } catch {
    console.error('Resend email delivery network error');
    return { sent: false, reason: 'Email delivery service is temporarily unreachable.' };
  }
}

async function tryExternalSmsDelivery(
  toPhone: string,
  otpCode: string
): Promise<{ sent: boolean; reason?: string }> {
  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_FROM_NUMBER?.trim();

  if (!twilioSid || !twilioToken || !twilioFrom) {
    return { sent: false, reason: 'SMS OTP service is not configured.' };
  }

  try {
    const creds = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
    const body = new URLSearchParams({
      To: toPhone,
      From: twilioFrom,
      Body: `Bankora AI verification OTP: ${otpCode}. Valid for 5 minutes.`,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${creds}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      }
    );
    if (!res.ok) {
      console.error(`Twilio SMS delivery rejected with HTTP ${res.status}`);
      return { sent: false, reason: 'Could not deliver SMS OTP right now.' };
    }
    return { sent: true };
  } catch {
    console.error('Twilio SMS delivery network error');
    return { sent: false, reason: 'SMS delivery service is temporarily unreachable.' };
  }
}

export async function issueOtpChallenge(params: {
  channel: OtpChannel;
  contact: string;
  userName?: string;
  password?: string;
}): Promise<SendOtpResult> {
  purgeExpired();

  const { channel, contact, userName, password } = params;
  if (channel !== 'email' && channel !== 'phone') {
    return { success: false, error: 'Verification channel must be email or phone.' };
  }

  if (channel === 'email' && !isEmailOtpConfigured()) {
    return {
      success: false,
      error: 'Email OTP is disabled because RESEND_API_KEY is not configured.',
    };
  }
  if (channel === 'phone' && !isPhoneOtpConfigured()) {
    return {
      success: false,
      error: 'SMS OTP is disabled because Twilio credentials are not configured.',
    };
  }

  // Enforce strong password policy before sending OTP when password is provided
  if (typeof password === 'string') {
    const pwdCheck = validateStrongPassword(password);
    if (!pwdCheck.isValid) {
      return {
        success: false,
        error: `Password must include: ${pwdCheck.errors.join(', ')}.`,
      };
    }
  }

  let normalizedIdentifier = '';
  if (channel === 'email') {
    const emailRes = validateGenuineEmail(contact);
    if (!emailRes.isValid) {
      return { success: false, error: emailRes.error };
    }
    normalizedIdentifier = emailRes.normalized;
  } else {
    const phoneRes = normalizeAndValidateIndianPhone(contact);
    if (!phoneRes.isValid) {
      return { success: false, error: phoneRes.error };
    }
    normalizedIdentifier = phoneRes.normalized;
  }

  // Rate-limit resend frequency
  for (const existing of otpStore.values()) {
    if (existing.identifier === normalizedIdentifier && !existing.verified) {
      const sinceLast = Date.now() - existing.lastSentAt;
      if (sinceLast < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - sinceLast) / 1000);
        return {
          success: false,
          error: `Please wait ${waitSec}s before requesting another OTP.`,
        };
      }
      otpStore.delete(existing.challengeId);
    }
  }

  const otpCode = String(crypto.randomInt(100000, 999999));
  const challengeId = 'otp_' + crypto.randomUUID();

  const deliveryResult =
    channel === 'email'
      ? await tryExternalEmailDelivery(normalizedIdentifier, otpCode, userName || 'Aspirant')
      : await tryExternalSmsDelivery(normalizedIdentifier, otpCode);

  if (!deliveryResult.sent) {
    return {
      success: false,
      error: deliveryResult.reason || 'Failed to deliver OTP.',
    };
  }

  otpStore.set(challengeId, {
    challengeId,
    channel,
    identifier: normalizedIdentifier,
    otpHash: hashOtp(challengeId, otpCode),
    expiresAt: Date.now() + OTP_TTL_MS,
    lastSentAt: Date.now(),
    failedAttempts: 0,
    verified: false,
  });

  return {
    success: true,
    challengeId,
    maskedTarget: maskContact(channel, normalizedIdentifier),
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    deliveryMode: 'live-provider',
    deliveryNote: `A 6-digit OTP has been sent to ${maskContact(channel, normalizedIdentifier)}.`,
  };
}

export function verifyOtpChallenge(params: {
  challengeId: string;
  otp: string;
}): {
  success: boolean;
  error?: string;
  verificationProof?: string;
  channel?: OtpChannel;
  identifier?: string;
} {
  purgeExpired();

  const { challengeId, otp } = params;
  if (!challengeId || !otp) {
    return { success: false, error: 'Challenge ID and 6-digit OTP are required.' };
  }

  const record = otpStore.get(challengeId);
  if (!record) {
    return { success: false, error: 'OTP expired or invalid. Please request a new OTP.' };
  }

  if (record.expiresAt < Date.now()) {
    otpStore.delete(challengeId);
    return { success: false, error: 'This OTP has expired. Please request a fresh code.' };
  }

  if (record.failedAttempts >= MAX_VERIFY_ATTEMPTS) {
    otpStore.delete(challengeId);
    return { success: false, error: 'Too many invalid attempts. Please request a new OTP.' };
  }

  const cleanOtp = otp.trim();
  const submittedHash = hashOtp(challengeId, cleanOtp);
  const expectedBuf = Buffer.from(record.otpHash, 'hex');
  const submittedBuf = Buffer.from(submittedHash, 'hex');

  const matches =
    expectedBuf.length === submittedBuf.length && crypto.timingSafeEqual(expectedBuf, submittedBuf);

  if (!matches) {
    record.failedAttempts += 1;
    const left = Math.max(0, MAX_VERIFY_ATTEMPTS - record.failedAttempts);
    return {
      success: false,
      error: left > 0 ? `Incorrect OTP. ${left} attempt(s) remaining.` : 'OTP locked. Request a new code.',
    };
  }

  record.verified = true;
  otpStore.delete(challengeId);

  const proof = 'vproof_' + crypto.randomBytes(24).toString('hex');
  verifiedProofStore.set(proof, {
    identifier: record.identifier,
    channel: record.channel,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  return {
    success: true,
    verificationProof: proof,
    channel: record.channel,
    identifier: record.identifier,
  };
}

export function consumeVerificationProof(
  verificationProof: string,
  expectedIdentifier: string
): boolean {
  purgeExpired();
  const entry = verifiedProofStore.get(verificationProof);
  if (!entry) return false;
  if (entry.identifier.toLowerCase() !== expectedIdentifier.trim().toLowerCase()) {
    return false;
  }
  verifiedProofStore.delete(verificationProof);
  return true;
}
