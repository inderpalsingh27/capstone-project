'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'framer-motion';
import PulseTrace from '@/components/motion/PulseTrace';
import { EASE_OUT, SPRING } from '@/components/motion/tokens';
import { IconShieldLock } from '@/components/icons/LineIcons';
import Logomark from '@/components/icons/Logomark';
import BrandBackdrop from '@/components/app/BrandBackdrop';
import { api, errorMessage, setToken } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import type { Unit, User } from '@/lib/types';
import { ErrorNote, INPUT, PRIMARY } from '@/components/app/Status';
import PasswordInput from '@/components/app/PasswordInput';
import SuccessCheck from '@/components/app/SuccessCheck';

type Mode = 'login' | 'register' | 'verify' | 'forgot' | 'reset';
type Session = { token: string; user: User; verificationRequired?: false };
type AuthResponse = Session | { verificationRequired: true };

const COPY: Record<Mode, { title: string; text: string; submit: string }> = {
  login: { title: 'Welfare Monitor', text: 'A voluntary wellness channel for uniformed-force personnel. Sign in to continue.', submit: 'Sign in' },
  register: { title: 'Create your account', text: 'Personnel accounts only. Administrators are set up by your organisation.', submit: 'Create account' },
  verify: { title: 'Check your email', text: 'Enter the 6-digit code we sent to verify your address.', submit: 'Verify and continue' },
  forgot: { title: 'Forgot your password?', text: 'Enter your email and we will send you a reset code.', submit: 'Send reset code' },
  reset: { title: 'Set a new password', text: 'Enter the code from your email and choose a new password.', submit: 'Update password' },
};

export default function Login({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', unitId: '', code: '' });
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formRef, animateForm] = useAnimate();
  const reduce = useReducedMotion();
  const units = useApi<{ units: Unit[] }>('/auth/units');
  const registering = mode === 'register';
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const setPassword = (password: string) => setForm((f) => ({ ...f, password }));

  function go(next: Mode, message: string | null = null) {
    setMode(next);
    setError(null);
    setNotice(message);
    setForm((f) => ({ ...f, code: '', password: '' }));
  }

  function finish(res: AuthResponse) {
    if (res.verificationRequired) return go('verify');
    setToken(res.token);
    onSignedIn(res.user);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { email, password, code, name } = form;
    try {
      if (mode === 'login') finish(await api<AuthResponse>('/auth/login', 'POST', { email, password }));
      else if (mode === 'register') {
        finish(await api<AuthResponse>('/auth/register', 'POST', { name, email, password, unitId: Number(form.unitId), consent }));
      } else if (mode === 'verify') finish(await api<Session>('/auth/verify-email', 'POST', { email, code }));
      else if (mode === 'forgot') {
        await api('/auth/forgot-password', 'POST', { email });
        go('reset', 'If that email is registered, a code is on its way.');
      } else {
        await api('/auth/reset-password', 'POST', { email, code, password });
        go('login', 'Password updated. Sign in with your new password.');
      }
    } catch (err) {
      setError(errorMessage(err));
      // Shake in place, so the fields keep their focus and contents.
      if (!reduce && formRef.current) {
        const x = [0, -8, 7, -5, 3, 0].map((n) => `translateX(${n}px)`);
        animateForm(formRef.current, { transform: x }, { duration: 0.38 });
      }
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    try {
      await api(mode === 'verify' ? '/auth/resend-verification' : '/auth/forgot-password', 'POST', { email: form.email });
      setNotice('A new code is on its way. Codes can be re-sent every 45 seconds.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F9F9F9] p-5">
      <BrandBackdrop />
      <motion.div
        initial={{ opacity: 0, transform: 'translateY(16px) scale(0.98)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
        transition={SPRING}
        className="relative grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-black/[0.06] bg-white/90 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_24px_60px_-24px_rgba(16,24,40,0.16)] backdrop-blur-xl lg:min-h-[720px] lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden min-h-[720px] overflow-hidden lg:block">
          {/* Photo: a clinician and patient in conversation — unsplash.com/photos/tl447mekwuQ, Unsplash License */}
          <motion.div className="absolute inset-0" initial={{ transform: 'scale(1.08)' }} animate={{ transform: 'scale(1)' }} transition={{ duration: 1.2, ease: EASE_OUT }}>
            <Image
              src="/images/login-clinician.jpg"
              alt="A welfare clinician talking with a patient"
              fill
              sizes="(min-width: 1024px) 540px, 0px"
              className="object-cover"
              priority
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/20 to-brand-900/5" />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur">
              <IconShieldLock className="h-3.5 w-3.5" />
              Confidential by design
            </span>
            <p className="mt-4 max-w-xs font-display text-2xl font-semibold leading-snug text-white">
              Support that notices early, without watching over your shoulder.
            </p>
            <PulseTrace className="mt-5 h-10 w-full text-brand-400" duration={3.2} />
          </div>
        </div>

        <div className="relative flex flex-col justify-center overflow-hidden p-8 sm:p-10 lg:p-14">
          <Logomark className="h-11 w-11" />
          {(mode === 'login' || mode === 'register') && (
            <div className="mt-6 flex rounded-full bg-black/[0.05] p-1" role="group" aria-label="Sign in or register">
              {(['login', 'register'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => mode !== m && go(m)}
                  className={`relative flex-1 rounded-full py-2 text-sm font-semibold ${mode === m ? 'text-ink' : 'text-ink-muted'}`}
                >
                  {mode === m && (
                    <motion.span layoutId="auth-pill" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={SPRING} />
                  )}
                  <span className="relative">{m === 'login' ? 'Sign in' : 'Create account'}</span>
                </button>
              ))}
            </div>
          )}

          {/* Each step slides in as the previous one leaves. */}
          <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={mode}
            layout="position"
            initial={{ opacity: 0, transform: 'translateX(24px)' }}
            animate={{ opacity: 1, transform: 'translateX(0px)' }}
            exit={{ opacity: 0, transform: 'translateX(-24px)', transition: { duration: 0.15 } }}
            transition={SPRING}
          >
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-[-0.01em] text-ink">{COPY[mode].title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{COPY[mode].text}</p>

            {notice && (
              <div role="status" className="mt-4 flex items-center gap-3 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-600">
                <SuccessCheck className="h-6 w-6 flex-none" />
                {notice}
              </div>
            )}

            <div>
              <form ref={formRef} onSubmit={submit} className="mt-6 space-y-3">
                {registering && (
                  <input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={set('name')} placeholder="Full name" aria-label="Full name" className={INPUT} />
                )}
                {registering && (
                  <select required value={form.unitId} onChange={set('unitId')} aria-label="Unit" className={INPUT}>
                    <option value="">Select your unit</option>
                    {units.data?.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                )}
                {mode !== 'verify' && mode !== 'reset' && (
                  <input required type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="Email" aria-label="Email" className={INPUT} />
                )}
                {(mode === 'verify' || mode === 'reset') && (
                  <input
                    required
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={form.code}
                    onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.replace(/\D/g, '') }))}
                    placeholder="000000"
                    aria-label="6-digit code"
                    className={`${INPUT} text-center text-2xl tracking-[0.5em]`}
                  />
                )}
                {(mode === 'login' || registering || mode === 'reset') && (
                  <PasswordInput
                    value={form.password}
                    onChange={setPassword}
                    label={mode === 'reset' ? 'New password' : 'Password'}
                    isNew={mode !== 'login'}
                  />
                )}

                {registering && (
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-brand-500" />
                    I agree to participate voluntarily. My check-ins are processed by an AI provider without my name or email, admins see only group figures, and this is not a clinical or surveillance tool.
                  </label>
                )}

                {error && <ErrorNote message={error} />}
                <button type="submit" disabled={busy || (registering && !consent)} className={`flex w-full items-center justify-center gap-2 py-3 ${PRIMARY}`}>
                  {busy && <PulseTrace className="h-5 w-10" duration={0.9} />}
                  {busy ? 'Please wait…' : COPY[mode].submit}
                </button>
              </form>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-brand-600">
              {mode === 'login' && (
                <button type="button" onClick={() => go('forgot')} className="ml-auto">
                  Forgot password?
                </button>
              )}
              {(mode === 'verify' || mode === 'reset') && (
                <button type="button" onClick={resend}>
                  Resend code
                </button>
              )}
              {mode !== 'login' && mode !== 'register' && (
                <button type="button" onClick={() => go('login')}>
                  Back to sign in
                </button>
              )}
            </div>
          </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-black/[0.03] px-3.5 py-2.5 text-xs text-ink-faint">
            <IconShieldLock className="h-4 w-4 flex-none text-ink-muted" />
            Role-based access. Administrators never see individual check-ins.
          </div>
        </div>
      </motion.div>
    </div>
  );
}
