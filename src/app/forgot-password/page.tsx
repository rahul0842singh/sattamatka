'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mail, KeyRound, ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

type Step = 'email' | 'otp' | 'reset' | 'success';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const cls = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ');

// ---- OTP input (6 boxes)
function OTPInput({
  value,
  onChange,
  length = 6,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
}) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputsRef.current = inputsRef.current.slice(0, length);
  }, [length]);

  const handleChange = (idx: number, v: string) => {
    const digits = v.replace(/\D/g, '');
    if (!digits) {
      const next = value.split('');
      next[idx] = '';
      onChange(next.join(''));
      return;
    }
    const current = value.padEnd(length, ' ').split('');
    let i = idx;
    for (const d of digits.split('')) {
      if (i >= length) break;
      current[i] = d;
      i++;
    }
    onChange(current.join('').replaceAll(' ', ''));
    if (i < length) {
      inputsRef.current[i]?.focus();
      inputsRef.current[i]?.select();
    } else {
      inputsRef.current[length - 1]?.blur();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
      const next = value.split('');
      next[idx - 1] = '';
      onChange(next.join(''));
      e.preventDefault();
    }
    if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
      e.preventDefault();
    }
    if (e.key === 'ArrowRight' && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
      e.preventDefault();
    }
  };

  const chars = value.padEnd(length, '').split('');

  return (
    <div className="flex items-center justify-between gap-2">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          // ✅ FIX: make ref callback return void
          ref={(el: HTMLInputElement | null) => {
            inputsRef.current[i] = el;
          }}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={chars[i] ?? ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="h-12 w-11 rounded-xl border border-neutral-300 bg-white/80 text-center text-lg font-semibold outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        />
      ))}
    </div>
  );
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const StepIcon = () =>
    step === 'email' ? (
      <Mail className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
    ) : step === 'otp' ? (
      <KeyRound className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
    ) : step === 'reset' ? (
      <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
    ) : (
      <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
    );

  const title =
    step === 'email'
      ? 'Forgot Password'
      : step === 'otp'
      ? 'Enter OTP'
      : step === 'reset'
      ? 'Reset Password'
      : 'Password Reset Successful';

  const subtitle =
    step === 'email'
      ? 'We’ll send a one-time code to your email.'
      : step === 'otp'
      ? `Enter the 6-digit code we sent to ${email}`
      : step === 'reset'
      ? 'Create a strong new password.'
      : 'You can now sign in with your new password.';

  const requestOtp = async () => {
    const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.ok === false) {
      throw new Error((typeof data?.error === 'string' && data.error) || 'Failed to send OTP');
    }
  };

  const verifyOtp = async () => {
    const res = await fetch(`${API_BASE}/api/v1/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), otp }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.ok === false) {
      throw new Error((typeof data?.error === 'string' && data.error) || 'Invalid or expired OTP');
    }
  };

  const resetPassword = async () => {
    const res = await fetch(`${API_BASE}/api/v1/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), otp, newPassword: pwd }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.ok === false) {
      throw new Error((typeof data?.error === 'string' && data.error) || 'Could not reset password');
    }
  };

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    if (!email) return setErr('Please enter your email.');
    try {
      setLoading(true);
      await requestOtp();
      setCooldown(60);
      setInfo('We sent an OTP to your email.');
      await sleep(300);
      setStep('otp');
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    if (!otp || otp.length < 6) return setErr('Please enter the 6-digit OTP.');
    try {
      setLoading(true);
      await verifyOtp();
      await sleep(200);
      setStep('reset');
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    if (!pwd || !pwd2) return setErr('Please enter and confirm your new password.');
    if (pwd !== pwd2) return setErr('Passwords do not match.');
    if (pwd.length < 8) return setErr('Use at least 8 characters.');
    try {
      setLoading(true);
      await resetPassword();
      await sleep(150);
      setStep('success');
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Could not reset password');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setErr(null);
    setInfo(null);
    try {
      setLoading(true);
      await requestOtp();
      setCooldown(60);
      setInfo('OTP resent to your email.');
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Could not resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const strength =
    (/[a-z]/.test(pwd) ? 1 : 0) +
    (/[A-Z]/.test(pwd) ? 1 : 0) +
    (/\d/.test(pwd) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(pwd) ? 1 : 0) +
    (pwd.length >= 12 ? 1 : pwd.length >= 8 ? 0.5 : 0);

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-sky-50 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-900">
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-200 opacity-40 blur-3xl dark:bg-emerald-600/30" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-200 opacity-40 blur-3xl dark:bg-sky-600/30" />

      <div className="container relative mx-auto flex min-h-[100svh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-white/60 bg-white/70 p-6 sm:p-8 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:shadow-[0_24px_80px_-28px_rgba(16,185,129,0.45)] dark:border-white/10 dark:bg-white/5">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 ring-1 ring-emerald-200 dark:bg-emerald-500/20 dark:ring-emerald-500/30">
              <StepIcon />
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              {title}
            </h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>
          </div>

          {err && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              {err}
            </div>
          )}
          {info && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              {info}
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={handleEmail} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  Email
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-neutral-300 bg-white/80 pl-9 pr-3 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="group relative inline-flex h-11 w-full items-center justify-center overflow-hidden rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending code…
                  </span>
                ) : (
                  'Send OTP'
                )}
              </button>

              <div className="text-xs text-neutral-500 dark:text-neutral-400 text-center">
                Remembered your password?{' '}
                <Link href="/login" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                  Go to login
                </Link>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOtp} className="space-y-5">
              <OTPInput value={otp} onChange={setOtp} />

              <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Change email
                </button>

                <button
                  type="button"
                  onClick={resend}
                  disabled={loading || cooldown > 0}
                  className={cls(
                    'font-medium',
                    cooldown > 0 ? 'opacity-60 cursor-not-allowed' : 'text-emerald-700 hover:underline dark:text-emerald-400'
                  )}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="group relative inline-flex h-11 w-full items-center justify-center overflow-hidden rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying…
                  </span>
                ) : (
                  'Verify OTP'
                )}
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  New password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-neutral-300 bg-white/80 px-3 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  value={pwd}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPwd(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className={cls(
                      'h-full transition-all',
                      strength >= 3 ? 'bg-emerald-500' : strength >= 2 ? 'bg-yellow-500' : 'bg-rose-500'
                    )}
                    style={{ width: `${Math.min(100, Math.round((strength / 5) * 100))}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  Use 8+ chars with a mix of letters, numbers, and symbols.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  Confirm new password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-neutral-300 bg-white/80 px-3 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  value={pwd2}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPwd2(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group relative inline-flex h-11 w-full items-center justify-center overflow-hidden rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating…
                  </span>
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="text-center space-y-6">
              <div className="mx-auto mb-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 ring-1 ring-emerald-200 dark:bg-emerald-500/20 dark:ring-emerald-500/30">
                <ShieldCheck className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                Your password has been reset successfully.
              </p>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg transition hover:brightness-105"
              >
                Go to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
