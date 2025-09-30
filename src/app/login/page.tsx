'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import type { Route } from 'next'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'

const PageLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErr(null)

    if (!email || !password) {
      setErr('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        const msg =
          (typeof data?.error === 'string' && data.error) ||
          (data?.error?.formErrors?.join?.(', ') ?? '') ||
          'Invalid email or password'
        throw new Error(msg)
      }

      window.location.href = '/admin'
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-sky-50 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-900">
      {/* Decorative gradients */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-200 opacity-40 blur-3xl dark:bg-emerald-600/30" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-200 opacity-40 blur-3xl dark:bg-sky-600/30" />

      <div className="container relative mx-auto flex min-h-[100svh] max-w-7xl items-center justify-center px-4 py-16">
        {/* Card */}
        <div
          className="w-full max-w-md rounded-2xl border border-white/60 bg-white/70 p-8 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:shadow-[0_20px_60px_-20px_rgba(16,185,129,0.45)] dark:border-white/10 dark:bg-white/5"
        >
          {/* Heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-emerald-100 ring-1 ring-emerald-200 dark:bg-emerald-500/20 dark:ring-emerald-500/30 flex items-center justify-center">
              {/* lock icon */}
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M12 15v2" />
              </svg>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              Admin Login
            </h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Welcome back! Please enter your details.
            </p>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            {err && (
              <div className="animate-in fade-in slide-in-from-top-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                {err}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-800 dark:text-neutral-200">
                Email address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center">
                  {/* mail icon */}
                  <svg viewBox="0 0 24 24" className="h-5 w-5 text-neutral-400 dark:text-neutral-500" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
                    <path d="m22 8-10 6L2 8" />
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-neutral-300 bg-white/80 pl-10 pr-3 py-2.5 text-sm text-neutral-900 outline-none ring-0 placeholder:text-neutral-400 transition focus:border-emerald-400 focus:bg-white dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  Password
                </label>
                <Link
                  href={'/forgot-password' as Route}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center">
                  {/* key icon */}
                  <svg viewBox="0 0 24 24" className="h-5 w-5 text-neutral-400 dark:text-neutral-500" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M21 2l-9.6 9.6" />
                    <circle cx="7" cy="17" r="5" />
                    <path d="M14 7l3 3" />
                  </svg>
                </span>
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="w-full rounded-xl border border-neutral-300 bg-white/80 pl-10 pr-12 py-2.5 text-sm text-neutral-900 outline-none ring-0 placeholder:text-neutral-400 transition focus:border-emerald-400 focus:bg-white dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500"
                  value={password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group relative inline-flex h-11 w-full items-center justify-center overflow-hidden rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="absolute inset-0 -z-10 opacity-0 blur-2xl transition group-hover:opacity-30"
                style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgba(255,255,255,0.9), rgba(16,185,129,0))' }}
              />
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" />
                  </svg>
                  Signing in…
                </span>
              ) : (
                'Continue'
              )}
            </button>
          </form>

    
        </div>
      </div>
    </div>
  )
}

export default PageLogin
