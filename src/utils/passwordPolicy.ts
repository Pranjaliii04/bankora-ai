/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PasswordValidationResult {
  isValid: boolean;
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
  errors: string[];
}

export function validateStrongPassword(password: string): PasswordValidationResult {
  const pwd = typeof password === 'string' ? password : '';
  const checks = {
    minLength: pwd.length >= 8,
    hasUppercase: /[A-Z]/.test(pwd),
    hasLowercase: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[^A-Za-z0-9\s]/.test(pwd),
  };

  const errors: string[] = [];
  if (!checks.minLength) errors.push('at least 8 characters');
  if (!checks.hasUppercase) errors.push('an uppercase letter (A-Z)');
  if (!checks.hasLowercase) errors.push('a lowercase letter (a-z)');
  if (!checks.hasNumber) errors.push('a number (0-9)');
  if (!checks.hasSymbol) errors.push('a special symbol (!@#$%^&*)');

  return {
    isValid:
      checks.minLength &&
      checks.hasUppercase &&
      checks.hasLowercase &&
      checks.hasNumber &&
      checks.hasSymbol,
    checks,
    errors,
  };
}

const BLOCKED_DISPOSABLE_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'testing.com',
  'fake.com',
  'fakeinbox.com',
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
]);

export function validateGenuineEmail(rawEmail: string): {
  isValid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = (rawEmail || '').trim().toLowerCase();
  const emailRegex = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)+[a-z]{2,}$/;
  if (!normalized || !emailRegex.test(normalized)) {
    return {
      isValid: false,
      normalized,
      error: 'Enter a valid email address (for example, yourname@gmail.com).',
    };
  }

  const domain = normalized.split('@')[1];
  if (!domain || BLOCKED_DISPOSABLE_DOMAINS.has(domain)) {
    return {
      isValid: false,
      normalized,
      error: 'Disposable or placeholder email domains are not allowed. Please use a genuine Gmail or personal email ID.',
    };
  }

  return { isValid: true, normalized };
}

export function normalizeAndValidateIndianPhone(rawPhone: string): {
  isValid: boolean;
  normalized: string; // +91XXXXXXXXXX
  digits10: string;
  error?: string;
} {
  const stripped = (rawPhone || '').replace(/[\s\-()]/g, '');
  let digits10 = stripped;
  if (digits10.startsWith('+91')) {
    digits10 = digits10.slice(3);
  } else if (digits10.startsWith('91') && digits10.length === 12) {
    digits10 = digits10.slice(2);
  } else if (digits10.startsWith('0') && digits10.length === 11) {
    digits10 = digits10.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits10)) {
    return {
      isValid: false,
      normalized: '',
      digits10: '',
      error: 'Enter a genuine 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    };
  }

  return {
    isValid: true,
    normalized: `+91${digits10}`,
    digits10,
  };
}
