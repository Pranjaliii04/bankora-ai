/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  X,
  Check,
  ShieldCheck,
  Smartphone,
  QrCode,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Lock,
  IndianRupee,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  CreateOrderResponse,
  EXAM_PASS_PLANS,
  ExamPassPlanId,
  PaymentGateway,
  UpiAppOption,
  UserExamPass,
} from '../../types/payments.ts';

interface ExamPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlanId?: ExamPassPlanId;
  onSuccess?: (pass: UserExamPass) => void;
}

interface GatewayStatusMap {
  razorpay: { configured: boolean; mode: 'live' | 'sandbox' };
  cashfree: { configured: boolean; env: 'sandbox' | 'production'; mode: 'live' | 'sandbox' };
}

const UPI_APPS: { id: UpiAppOption; label: string; hint: string; badgeBg: string }[] = [
  { id: 'gpay', label: 'Google Pay', hint: 'Instant UPI Intent', badgeBg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' },
  { id: 'phonepe', label: 'PhonePe', hint: '1-Tap UPI App', badgeBg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' },
  { id: 'paytm', label: 'Paytm UPI', hint: 'Wallet & Bank UPI', badgeBg: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800' },
  { id: 'bhim', label: 'BHIM / Other', hint: 'Any NPCI UPI App', badgeBg: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800' },
  { id: 'vpa', label: 'Enter UPI ID', hint: 'name@okaxis / @ybl', badgeBg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700' },
];

// Deterministic decorative matrix pattern derived from orderId for visual UPI QR preview
function buildQrGrid(seed: string): boolean[][] {
  const size = 15;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFinder = (r: number, c: number) =>
    (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) {
        const localR = r >= size - 4 ? r - (size - 4) : r;
        const localC = c >= size - 4 ? c - (size - 4) : c;
        const border = localR === 0 || localR === 3 || localC === 0 || localC === 3;
        const center = localR >= 1 && localR <= 2 && localC >= 1 && localC <= 2;
        grid[r][c] = border || center;
      } else {
        hash ^= r * 31 + c * 17;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = (hash & 1) === 1;
      }
    }
  }
  return grid;
}

function loadExternalScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const ExamPassModal: React.FC<ExamPassModalProps> = ({
  isOpen,
  onClose,
  initialPlanId = 'pass_pro_199',
  onSuccess,
}) => {
  const { user } = useAuth();
  const [selectedPlanId, setSelectedPlanId] = useState<ExamPassPlanId>(initialPlanId);
  const [gateway, setGateway] = useState<PaymentGateway>('razorpay');
  const [upiApp, setUpiApp] = useState<UpiAppOption>('gpay');
  const [upiVpa, setUpiVpa] = useState('');
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatusMap | null>(null);

  const [step, setStep] = useState<'select' | 'upi_confirm' | 'success'>('select');
  const [activeOrder, setActiveOrder] = useState<CreateOrderResponse | null>(null);
  const [activatedPass, setActivatedPass] = useState<UserExamPass | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedPlan =
    EXAM_PASS_PLANS.find((p) => p.id === selectedPlanId) || EXAM_PASS_PLANS[1];

  useEffect(() => {
    if (isOpen) {
      setSelectedPlanId(initialPlanId === 'pass_free_6m' ? 'pass_pro_199' : initialPlanId);
      setStep('select');
      setActiveOrder(null);
      setActivatedPass(null);
      setErrorMsg(null);
    }
  }, [isOpen, initialPlanId]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch(`/api/payments/status?userId=${encodeURIComponent(user?.id || '')}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.gateways) {
          setGatewayStatus(data.gateways);
        }
      })
      .catch(() => {
        // Ignore non-blocking status fetch errors
      });
    return () => {
      active = false;
    };
  }, [isOpen, user?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const currentGatewayMode =
    gateway === 'razorpay'
      ? gatewayStatus?.razorpay.mode || 'sandbox'
      : gatewayStatus?.cashfree.mode || 'sandbox';

  const verifyOrderOnServer = async (payload: {
    order: CreateOrderResponse;
    paymentId?: string;
    razorpaySignature?: string;
  }) => {
    const res = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: payload.order.plan.id,
        gateway: payload.order.gateway,
        mode: payload.order.mode,
        userId: user?.id,
        userEmail: user?.email,
        orderId: payload.order.orderId,
        paymentId: payload.paymentId,
        razorpaySignature: payload.razorpaySignature,
        sandboxVerificationToken: payload.order.sandboxVerificationToken,
        upiApp,
        upiVpa: upiApp === 'vpa' ? upiVpa.trim() : undefined,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.pass) {
      throw new Error(data.error || 'Payment verification failed on server.');
    }

    setActivatedPass(data.pass);
    setStep('success');
    onSuccess?.(data.pass);
  };

  const handleProceedToPay = async () => {
    setErrorMsg(null);

    if (!user?.id || !user?.email) {
      setErrorMsg('Please log in to your student account before purchasing an exam pass.');
      return;
    }

    if (upiApp === 'vpa') {
      const vpaTrimmed = upiVpa.trim();
      if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(vpaTrimmed)) {
        setErrorMsg('Enter a valid UPI ID (e.g. yourname@okaxis or 9876543210@ybl).');
        return;
      }
    }

    setIsProcessing(true);
    try {
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan.id,
          gateway,
          userId: user.id,
          userEmail: user.email,
          userName: user.name,
          upiVpa: upiApp === 'vpa' ? upiVpa.trim() : undefined,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Could not initiate payment order.');
      }

      const order = orderData as CreateOrderResponse;
      setActiveOrder(order);

      // Live Razorpay Checkout SDK
      if (order.mode === 'live' && order.gateway === 'razorpay' && order.razorpayKeyId) {
        const loaded = await loadExternalScript('https://checkout.razorpay.com/v1/checkout.js');
        const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: unknown) => { open: () => void } }).Razorpay;
        if (!loaded || !RazorpayCtor) {
          throw new Error('Failed to load Razorpay Checkout SDK. Check your internet connection.');
        }

        const rzp = new RazorpayCtor({
          key: order.razorpayKeyId,
          amount: order.amountInPaise,
          currency: order.currency,
          name: 'Bankora AI',
          description: `${order.plan.name} (${order.plan.durationLabel})`,
          order_id: order.orderId,
          prefill: {
            name: user.name,
            email: user.email,
            method: 'upi',
            ...(upiApp === 'vpa' && upiVpa.trim() ? { vpa: upiVpa.trim() } : {}),
          },
          theme: { color: '#1D4ED8' },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            try {
              setIsProcessing(true);
              await verifyOrderOnServer({
                order,
                paymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            } catch (err: unknown) {
              setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
            } finally {
              setIsProcessing(false);
            }
          },
          modal: {
            ondismiss: () => setIsProcessing(false),
          },
        });
        rzp.open();
        return;
      }

      // Live Cashfree Drop-in SDK
      if (order.mode === 'live' && order.gateway === 'cashfree' && order.cashfreePaymentSessionId) {
        const loaded = await loadExternalScript('https://sdk.cashfree.com/js/v3/cashfree.js');
        const CashfreeFn = (
          window as unknown as {
            Cashfree?: (cfg: { mode: string }) => {
              checkout: (opts: { paymentSessionId: string; redirectTarget: string }) => Promise<{
                error?: { message?: string };
                paymentDetails?: unknown;
              }>;
            };
          }
        ).Cashfree;

        if (!loaded || !CashfreeFn) {
          throw new Error('Failed to load Cashfree PG SDK. Check your internet connection.');
        }

        const cashfree = CashfreeFn({ mode: order.cashfreeEnv || 'sandbox' });
        const result = await cashfree.checkout({
          paymentSessionId: order.cashfreePaymentSessionId,
          redirectTarget: '_modal',
        });

        if (result?.error) {
          throw new Error(result.error.message || 'Cashfree UPI payment was cancelled or failed.');
        }

        await verifyOrderOnServer({ order });
        return;
      }

      // Sandbox Mode: Show Interactive UPI QR / Intent Confirmation Screen
      setStep('upi_confirm');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start payment.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmSandboxUpi = async () => {
    if (!activeOrder) return;
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      await verifyOrderOnServer({ order: activeOrder });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClaimFreeSixMonths = async () => {
    setErrorMsg(null);
    if (!user?.id || !user?.email) {
      setErrorMsg('Please log in to your student account to activate the 6-Month Free Experiment.');
      return;
    }
    setIsProcessing(true);
    try {
      const res = await fetch('/api/payments/claim-free-experiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userEmail: user.email,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.pass) {
        throw new Error(data.error || 'Could not activate 6-Month Free Experiment Pass.');
      }
      setActivatedPass(data.pass);
      setStep('success');
      onSuccess?.(data.pass);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Activation failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const safeUpiHref =
    activeOrder?.upiDeepLink && activeOrder.upiDeepLink.startsWith('upi://pay?')
      ? activeOrder.upiDeepLink
      : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1a30]/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-pass-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Navy Header */}
        <div className="bg-[#0c1a30] text-white px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 shrink-0">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-400/30">
                Student Exam Pass
              </span>
              <span className="text-[10px] font-mono text-slate-300">
                UPI • 0% Convenience Fee
              </span>
            </div>
            <h2 id="exam-pass-modal-title" className="text-base sm:text-lg font-extrabold tracking-tight">
              {step === 'select' && 'Unlock Bankora AI Exam Pass'}
              {step === 'upi_confirm' && 'Complete UPI Payment'}
              {step === 'success' && 'Exam Pass Activated!'}
            </h2>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: PLAN + GATEWAY + UPI SELECTION */}
          {step === 'select' && (
            <>
              {/* Quick 6-Month Free Experiment Banner */}
              <div className="p-3.5 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-teal-900 dark:text-teal-200">
                    First 6 Months Free Experiment (₹0 · 180 Days)
                  </div>
                  <div className="text-[11px] text-teal-800 dark:text-teal-300">
                    Activate instant free access across all 24 Bank, RBI &amp; Insurance exams with no UPI payment needed.
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleClaimFreeSixMonths}
                  className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors min-h-[40px]"
                >
                  Activate ₹0 Free Pass
                </button>
              </div>

              {/* Pricing Tiers (₹99 – ₹299) */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  1. Or Choose a Supporter UPI Exam Pass Tier
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {EXAM_PASS_PLANS.map((plan) => {
                    const isSelected = plan.id === selectedPlanId;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`relative text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-h-[44px] ${
                          isSelected
                            ? 'border-[#1D4ED8] bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-[#1D4ED8]/20 shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-blue-300 dark:hover:border-blue-600'
                        }`}
                      >
                        <div>
                          {plan.badge && (
                            <span
                              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mb-2 ${
                                plan.isPopular
                                  ? 'bg-[#1D4ED8] text-white'
                                  : 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                              }`}
                            >
                              {plan.badge}
                            </span>
                          )}
                          <div className="text-xs font-extrabold text-[#0c1a30] dark:text-white">{plan.name}</div>
                          <div className="mt-1.5 flex items-baseline gap-1.5">
                            <span className="text-xl font-black text-[#0c1a30] dark:text-white">
                              ₹{plan.priceInr}
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 line-through">
                              ₹{plan.originalPriceInr}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 mt-0.5">
                            {plan.durationLabel}
                          </div>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">All 24 exams</span>
                          {isSelected ? (
                            <span className="text-[#1D4ED8] dark:text-blue-400 font-bold inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Selected
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">Select</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Plan Highlights */}
                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {selectedPlan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Gateway Selector: Razorpay vs Cashfree */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    2. Select UPI Payment Gateway
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {currentGatewayMode === 'live' ? 'Live Gateway Active' : 'Sandbox Preview Mode'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGateway('razorpay')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[56px] ${
                      gateway === 'razorpay'
                        ? 'border-[#1D4ED8] bg-blue-50/60 dark:bg-blue-950/50 ring-2 ring-[#1D4ED8]/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#0c1a30] dark:text-white">Razorpay UPI</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Instant UPI Intent, QR &amp; Collect
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        gateway === 'razorpay' ? 'border-[#1D4ED8]' : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {gateway === 'razorpay' && (
                        <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGateway('cashfree')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[56px] ${
                      gateway === 'cashfree'
                        ? 'border-[#1D4ED8] bg-blue-50/60 dark:bg-blue-950/50 ring-2 ring-[#1D4ED8]/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#0c1a30] dark:text-white">Cashfree UPI</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Auto-Flow UPI Apps &amp; VPA
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        gateway === 'cashfree' ? 'border-[#1D4ED8]' : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {gateway === 'cashfree' && (
                        <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                      )}
                    </span>
                  </button>
                </div>
              </div>

              {/* Preferred UPI App / VPA */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  3. Choose UPI App or Enter UPI ID
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {UPI_APPS.map((app) => {
                    const active = upiApp === app.id;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setUpiApp(app.id)}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer min-h-[48px] ${
                          active
                            ? 'border-[#1D4ED8] bg-blue-50 dark:bg-blue-950/60 text-[#0c1a30] dark:text-white ring-1 ring-[#1D4ED8]'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="text-xs font-bold">{app.label}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{app.hint}</div>
                      </button>
                    );
                  })}
                </div>

                {upiApp === 'vpa' && (
                  <div className="pt-1">
                    <label
                      htmlFor="bankora-upi-vpa"
                      className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                    >
                      UPI ID (Virtual Payment Address)
                    </label>
                    <input
                      id="bankora-upi-vpa"
                      type="text"
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      placeholder="e.g. yourname@okaxis, mobile@ybl"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* STEP 2: SANDBOX INTERACTIVE UPI QR / APP APPROVAL */}
          {step === 'upi_confirm' && activeOrder && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>
                    {activeOrder.gateway === 'razorpay' ? 'Razorpay' : 'Cashfree'} Sandbox Test Checkout
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                  Live merchant keys are not configured on the server yet, so no real bank debit will happen. Confirming below verifies the server-signed test order and unlocks the pass for testing.
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-5">
                {/* Deterministic QR Matrix Preview */}
                <div className="bg-white p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs shrink-0 text-center space-y-1.5">
                  <div
                    className="grid gap-0.5 mx-auto"
                    style={{ gridTemplateColumns: 'repeat(15, 7px)' }}
                    aria-label="UPI Payment QR Preview"
                  >
                    {buildQrGrid(activeOrder.orderId).flatMap((row, rIdx) =>
                      row.map((cell, cIdx) => (
                        <span
                          key={`${rIdx}-${cIdx}`}
                          className={`w-[7px] h-[7px] rounded-[1px] ${
                            cell ? 'bg-[#0c1a30]' : 'bg-white'
                          }`}
                        />
                      ))
                    )}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1">
                    <QrCode className="w-3 h-3" />
                    <span>BHIM / UPI QR</span>
                  </div>
                </div>

                {/* Order Breakdown */}
                <div className="flex-1 w-full space-y-2 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400">Exam Pass:</span>
                    <span className="font-bold text-[#0c1a30] dark:text-white">{activeOrder.plan.name}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400">Payable Amount:</span>
                    <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                      ₹{activeOrder.amountInr}.00
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400">Gateway &amp; Method:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                      {activeOrder.gateway} ({upiApp === 'vpa' ? upiVpa : upiApp.toUpperCase()})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Order Ref:</span>
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-[180px]">
                      {activeOrder.orderId}
                    </span>
                  </div>

                  {safeUpiHref && (
                    <a
                      href={safeUpiHref}
                      className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Open in installed Android UPI app</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS RECEIPT */}
          {step === 'success' && activatedPass && (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-[#0c1a30] dark:text-white">
                  {activatedPass.planName} Unlocked!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Your payment of <strong className="text-slate-800 dark:text-slate-200">₹{activatedPass.amountPaidInr}</strong> via{' '}
                  <strong className="capitalize text-slate-800 dark:text-slate-200">{activatedPass.gateway} UPI</strong> has been verified.
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 max-w-md mx-auto text-left text-xs space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Payment ID</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {activatedPass.paymentId}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Order ID</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 truncate">{activatedPass.orderId}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Valid Until</span>
                  <span className="font-bold text-teal-700 dark:text-teal-400">
                    {new Date(activatedPass.expiresAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Mode</span>
                  <span className="uppercase font-mono text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                    {activatedPass.mode}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-5 py-4 sm:px-6 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          {step === 'select' && (
            <>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <Lock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>256-bit encrypted • Server-verified activation</span>
              </div>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleProceedToPay}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:bg-slate-400 dark:disabled:bg-slate-700 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors min-h-[44px]"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Initiating UPI Order...</span>
                  </>
                ) : (
                  <>
                    <IndianRupee className="w-4 h-4" />
                    <span>
                      Pay ₹{selectedPlan.priceInr} via{' '}
                      {gateway === 'razorpay' ? 'Razorpay' : 'Cashfree'} UPI
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </>
          )}

          {step === 'upi_confirm' && (
            <>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setStep('select')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer min-h-[44px]"
              >
                Change Gateway / Plan
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmSandboxUpi}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 dark:disabled:bg-slate-700 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors min-h-[44px]"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Payment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Confirm UPI Payment (₹{activeOrder?.amountInr})</span>
                  </>
                )}
              </button>
            </>
          )}

          {step === 'success' && (
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto sm:ml-auto px-6 py-2.5 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-xs font-bold cursor-pointer min-h-[44px]"
            >
              Continue Studying
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
