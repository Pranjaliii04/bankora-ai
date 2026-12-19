/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  normalizeAndValidateIndianPhone,
  validateGenuineEmail,
  validateStrongPassword,
} from '../utils/passwordPolicy.ts';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  verifiedChannel?: 'email' | 'phone';
  isGuest?: boolean;
  createdAt: string;
  role?: 'admin' | 'student';
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  verifiedChannel?: 'email' | 'phone';
  salt: string;
  passwordHash: string;
  createdAt: string;
  role?: 'admin' | 'student';
}

export interface SendOtpResponse {
  success: boolean;
  error?: string;
  challengeId?: string;
  maskedTarget?: string;
  expiresInSeconds?: number;
  deliveryMode?: 'live-provider';
  deliveryNote?: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  error?: string;
  verificationProof?: string;
  channel?: 'email' | 'phone';
  identifier?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  sessionToken: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  enterGuestMode: () => void;
  sendRegistrationOtp: (params: {
    channel: 'email' | 'phone';
    contact: string;
    name: string;
    password: string;
  }) => Promise<SendOtpResponse>;
  verifyRegistrationOtp: (challengeId: string, otp: string) => Promise<VerifyOtpResponse>;
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    name: string,
    contact: string,
    password: string,
    options?: { channel?: 'email' | 'phone'; verificationProof?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  resetPasswordWithToken: (
    email: string,
    token: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  authProviderInfo: {
    provider: 'local-secure' | 'supabase' | 'firebase';
    isExternalConfigured: boolean;
    setupInstructions?: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_USERS_KEY = 'bankora_auth_accounts_v1';
const STORAGE_SESSION_KEY = 'bankora_auth_session_v1';
const GUEST_MODE_KEY = 'bankora_guest_mode_v1';

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const passwordKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  const saltBytes = new Uint8Array(
    saltHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || [0]
  );

  const derivedKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256',
    },
    passwordKey,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );

  const exported = await crypto.subtle.exportKey('raw', derivedKey);
  const hashArray = Array.from(new Uint8Array(exported));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt(): string {
  const randomBytes = new Uint8Array(16);
  crypto.getRandomValues(randomBytes);
  return Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function createGuestUserProfile(): UserProfile {
  return {
    id: 'guest',
    name: 'Guest Aspirant',
    email: 'guest@bankora.local',
    isGuest: true,
    createdAt: new Date().toISOString(),
    role: 'student',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const isSupabaseConfigured = false;

  const syncUserWithServer = async (userProfile: UserProfile): Promise<UserProfile> => {
    if (userProfile.isGuest) return userProfile;
    try {
      const res = await fetch('/api/admin/sync-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: userProfile.id,
          email: userProfile.email,
          name: userProfile.name,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user?.role) {
          return { ...userProfile, role: data.user.role };
        }
      }
    } catch {
      // Offline fallback: check predefined root admins
    }
    const isRootAdmin = ['jpranjali1904@gmail.com', 'admin@bankora.ai'].includes(
      userProfile.email.toLowerCase()
    );
    return { ...userProfile, role: isRootAdmin ? 'admin' : userProfile.role || 'student' };
  };

  useEffect(() => {
    let isMounted = true;
    const initSession = async () => {
      try {
        const storedSession = localStorage.getItem(STORAGE_SESSION_KEY);
        if (storedSession) {
          const parsed = JSON.parse(storedSession);
          if (parsed.user && parsed.token) {
            const now = Date.now();
            if (parsed.expiresAt && now < parsed.expiresAt) {
              const verifiedUser = await syncUserWithServer(parsed.user);
              if (isMounted) {
                setUser(verifiedUser);
                setSessionToken(parsed.token);
              }
              return;
            } else {
              localStorage.removeItem(STORAGE_SESSION_KEY);
            }
          }
        }

        if (sessionStorage.getItem(GUEST_MODE_KEY) === '1' && isMounted) {
          setUser(createGuestUserProfile());
          setSessionToken('guest_session');
        }
      } catch {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const getAccounts = (): StoredAccount[] => {
    try {
      const data = localStorage.getItem(STORAGE_USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  };

  const saveAccounts = (accounts: StoredAccount[]) => {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(accounts));
  };

  const enterGuestMode = () => {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    sessionStorage.setItem(GUEST_MODE_KEY, '1');
    setUser(createGuestUserProfile());
    setSessionToken('guest_session');
  };

  const sendRegistrationOtp = async (params: {
    channel: 'email' | 'phone';
    contact: string;
    name: string;
    password: string;
  }): Promise<SendOtpResponse> => {
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not send OTP.' };
      }
      return data as SendOtpResponse;
    } catch {
      return { success: false, error: 'Network error while requesting OTP.' };
    }
  };

  const verifyRegistrationOtp = async (
    challengeId: string,
    otp: string
  ): Promise<VerifyOtpResponse> => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid or expired OTP.' };
      }
      return data as VerifyOtpResponse;
    } catch {
      return { success: false, error: 'Network error while verifying OTP.' };
    }
  };

  const register = async (
    name: string,
    contact: string,
    password: string,
    options?: { channel?: 'email' | 'phone'; verificationProof?: string }
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanName = name.trim();
    const channel: 'email' | 'phone' = options?.channel || 'email';

    if (!cleanName || !contact.trim() || !password) {
      return { success: false, error: 'All fields are required.' };
    }

    const pwdCheck = validateStrongPassword(password);
    if (!pwdCheck.isValid) {
      return {
        success: false,
        error: `Strong password required: include ${pwdCheck.errors.join(', ')}.`,
      };
    }

    let primaryIdentifier = '';
    let phoneValue: string | undefined;

    if (channel === 'email') {
      const emailCheck = validateGenuineEmail(contact);
      if (!emailCheck.isValid) {
        return { success: false, error: emailCheck.error };
      }
      primaryIdentifier = emailCheck.normalized;
    } else {
      const phoneCheck = normalizeAndValidateIndianPhone(contact);
      if (!phoneCheck.isValid) {
        return { success: false, error: phoneCheck.error };
      }
      primaryIdentifier = phoneCheck.normalized;
      phoneValue = phoneCheck.normalized;
    }

    const accounts = getAccounts();
    const existing = accounts.find(
      (a) =>
        a.email.toLowerCase() === primaryIdentifier.toLowerCase() ||
        (phoneValue && a.phone === phoneValue)
    );
    if (existing) {
      return {
        success: false,
        error: 'An account with this email or mobile number already exists. Please log in.',
      };
    }

    try {
      const newId = 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);

      // Register on backend (server enforces OTP proof strictly when RESEND_API_KEY / Twilio are configured)
      const serverRes = await fetch('/api/auth/register-verified', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newId,
          name: cleanName,
          identifier: primaryIdentifier,
          password,
          channel,
          verificationProof: options?.verificationProof,
        }),
      });
      const serverData = await serverRes.json();
      if (!serverRes.ok) {
        return { success: false, error: serverData.error || 'Registration failed on server.' };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);

      const newAccount: StoredAccount = {
        id: newId,
        name: cleanName,
        email: primaryIdentifier,
        phone: phoneValue,
        verifiedChannel: channel,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
        role: serverData.user?.role || 'student',
      };

      accounts.push(newAccount);
      saveAccounts(accounts);

      sessionStorage.removeItem(GUEST_MODE_KEY);

      const userProfile: UserProfile = {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        phone: newAccount.phone,
        verifiedChannel: channel,
        isGuest: false,
        createdAt: newAccount.createdAt,
        role: serverData.user?.role || 'student',
      };

      const token = 'tok_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem(
        STORAGE_SESSION_KEY,
        JSON.stringify({
          user: userProfile,
          token,
          expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
        })
      );
      setUser(userProfile);
      setSessionToken(token);

      return { success: true };
    } catch {
      return { success: false, error: 'Failed to process verified registration. Please try again.' };
    }
  };

  const login = async (
    identifier: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    const raw = identifier.trim();
    if (!raw || !password) {
      return { success: false, error: 'Please enter your email/mobile number and password.' };
    }

    const isEmailAttempt = raw.includes('@');
    let normalizedLookup = raw.toLowerCase();

    if (isEmailAttempt) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(normalizedLookup)) {
        return { success: false, error: 'Invalid email address format.' };
      }
    } else {
      const phoneCheck = normalizeAndValidateIndianPhone(raw);
      if (!phoneCheck.isValid) {
        return {
          success: false,
          error: 'Enter a valid registered email address or 10-digit Indian mobile number.',
        };
      }
      normalizedLookup = phoneCheck.normalized;
    }

    const accounts = getAccounts();
    const account = accounts.find(
      (a) => a.email.toLowerCase() === normalizedLookup || a.phone === normalizedLookup
    );

    if (!account) {
      return {
        success: false,
        error: 'No account found with these credentials. Try registering or use Guest Mode.',
      };
    }

    try {
      const computedHash = await hashPassword(password, account.salt);
      if (computedHash !== account.passwordHash) {
        return { success: false, error: 'Incorrect password. Please verify and try again.' };
      }

      sessionStorage.removeItem(GUEST_MODE_KEY);

      let userProfile: UserProfile = {
        id: account.id,
        name: account.name,
        email: account.email,
        phone: account.phone,
        verifiedChannel: account.verifiedChannel,
        isGuest: false,
        createdAt: account.createdAt,
      };
      userProfile = await syncUserWithServer(userProfile);

      const token = 'tok_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem(
        STORAGE_SESSION_KEY,
        JSON.stringify({
          user: userProfile,
          token,
          expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
        })
      );
      setUser(userProfile);
      setSessionToken(token);

      return { success: true };
    } catch {
      return { success: false, error: 'Authentication service encountered an unexpected error.' };
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    sessionStorage.removeItem(GUEST_MODE_KEY);
    setUser(null);
    setSessionToken(null);
  };

  const requestPasswordReset = async (email: string): Promise<{ success: boolean; message: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    const accounts = getAccounts();
    const account = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

    if (!account) {
      return {
        success: true,
        message: 'If an account exists with this email, password reset instructions and security token have been generated.',
      };
    }

    const token = Math.floor(100000 + Math.random() * 900000).toString();
    sessionStorage.setItem(
      'bankora_reset_' + cleanEmail,
      JSON.stringify({ token, expires: Date.now() + 15 * 60 * 1000 })
    );

    return {
      success: true,
      message: `Password reset verification token generated for ${cleanEmail}. (Demo verification code: ${token})`,
    };
  };

  const resetPasswordWithToken = async (
    email: string,
    token: string,
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const pwdCheck = validateStrongPassword(newPassword);
    if (!pwdCheck.isValid) {
      return {
        success: false,
        error: `New password must contain ${pwdCheck.errors.join(', ')}.`,
      };
    }

    const storedReset = sessionStorage.getItem('bankora_reset_' + cleanEmail);
    if (!storedReset) {
      return { success: false, error: 'No active password reset request found for this email, or token expired.' };
    }

    const { token: expectedToken, expires } = JSON.parse(storedReset);
    if (Date.now() > expires) {
      sessionStorage.removeItem('bankora_reset_' + cleanEmail);
      return { success: false, error: 'Password reset token has expired. Please request a new one.' };
    }

    if (token.trim() !== expectedToken) {
      return { success: false, error: 'Invalid verification token. Please verify the code.' };
    }

    const accounts = getAccounts();
    const accountIndex = accounts.findIndex((a) => a.email.toLowerCase() === cleanEmail);
    if (accountIndex === -1) {
      return { success: false, error: 'Account not found.' };
    }

    const newSalt = generateSalt();
    const newHash = await hashPassword(newPassword, newSalt);

    accounts[accountIndex].salt = newSalt;
    accounts[accountIndex].passwordHash = newHash;
    saveAccounts(accounts);
    sessionStorage.removeItem('bankora_reset_' + cleanEmail);

    return { success: true };
  };

  const isGuest = !!user?.isGuest;
  const isAdmin =
    !isGuest &&
    (user?.role === 'admin' ||
      (user?.email
        ? ['jpranjali1904@gmail.com', 'admin@bankora.ai'].includes(user.email.toLowerCase())
        : false));

  return (
    <AuthContext.Provider
      value={{
        user,
        sessionToken,
        isAuthenticated: !!user,
        isGuest,
        isAdmin,
        isLoading,
        enterGuestMode,
        sendRegistrationOtp,
        verifyRegistrationOtp,
        login,
        register,
        logout,
        requestPasswordReset,
        resetPasswordWithToken,
        authProviderInfo: {
          provider: 'local-secure',
          isExternalConfigured: isSupabaseConfigured,
          setupInstructions:
            'Configure RESEND_API_KEY or TWILIO_* secrets in .env for external OTP email/SMS delivery.',
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
