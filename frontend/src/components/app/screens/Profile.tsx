'use client';

import { useState } from 'react';
import { api, errorMessage, setToken } from '@/lib/api';
import PasswordInput from '@/components/app/PasswordInput';
import SuccessCheck from '@/components/app/SuccessCheck';
import { useApi } from '@/lib/useApi';
import type { Unit, User } from '@/lib/types';
import { CARD, ErrorNote, INPUT, PRIMARY } from '@/components/app/Status';

export default function Profile({
  user,
  onChange,
  onDeleted,
}: {
  user: User;
  onChange: (u: User) => void;
  onDeleted: () => void;
}) {
  const units = useApi<{ units: Unit[] }>('/auth/units');
  const [name, setName] = useState(user.name);
  const [unitId, setUnitId] = useState(user.unitId);
  const [reminders, setReminders] = useState(user.remindersEnabled);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const personnel = user.role === 'personnel';
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [changed, setChanged] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setChanged(false);
    try {
      const res = await api<{ token: string }>('/auth/change-password', 'POST', { currentPassword: current, newPassword: next });
      setToken(res.token); // every other session is now signed out
      setCurrent('');
      setNext('');
      setChanged(true);
    } catch (err) {
      setPasswordError(errorMessage(err));
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const { user: updated } = await api<{ user: User }>('/users/me', 'PUT', {
        name,
        ...(personnel ? { unitId: unitId ?? undefined, remindersEnabled: reminders } : {}),
      });
      onChange(updated);
      setMessage('Saved.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function erase(e: React.FormEvent) {
    e.preventDefault();
    if (!window.confirm('Permanently delete your account and every check-in? This cannot be undone.')) return;
    setDeleteError(null);
    try {
      await api('/users/me', 'DELETE', { password });
      onDeleted();
    } catch (err) {
      setDeleteError(errorMessage(err));
    }
  }

  return (
    <div className="stagger mx-auto max-w-xl space-y-5">
      <form onSubmit={save} className={`${CARD} space-y-4`}>
        <p className="text-xs text-ink-faint">
          Signed in as {user.email}
          {user.consentAt && ` · consent given ${new Date(user.consentAt).toLocaleDateString()}`}
        </p>
        <label className="block text-xs font-medium text-ink-secondary">
          Name
          <input required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={`mt-1.5 ${INPUT}`} />
        </label>
        {personnel && (
          <>
            <label className="block text-xs font-medium text-ink-secondary">
              Unit
              <select value={unitId ?? ''} onChange={(e) => setUnitId(Number(e.target.value) || null)} className={`mt-1.5 ${INPUT}`}>
                <option value="">Not set</option>
                {units.data?.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-ink-secondary">
              <input type="checkbox" checked={reminders} onChange={(e) => setReminders(e.target.checked)} className="h-4 w-4 accent-brand-500" />
              Show me a daily check-in reminder in the app
            </label>
          </>
        )}
        {error && <ErrorNote message={error} />}
        <div className="flex items-center gap-3">
          <button type="submit" className={PRIMARY}>
            Save changes
          </button>
          <span role="status" className="text-sm text-ink-secondary">
            {message}
          </span>
        </div>
      </form>

      <form onSubmit={changePassword} className={`${CARD} space-y-3`}>
        <h3 className="text-sm font-semibold text-ink">Change password</h3>
        <PasswordInput value={current} onChange={setCurrent} label="Current password" />
        <PasswordInput value={next} onChange={setNext} label="New password" isNew />
        {passwordError && <ErrorNote message={passwordError} />}
        <div className="flex items-center gap-3">
          <button type="submit" className={PRIMARY}>
            Update password
          </button>
          {changed && (
            <span role="status" className="flex items-center gap-2 text-sm text-ink-secondary">
              <SuccessCheck className="h-6 w-6" />
              Updated. Other devices were signed out.
            </span>
          )}
        </div>
      </form>

      {personnel && (
        <form onSubmit={erase} className={`${CARD} space-y-3`}>
          <h3 className="text-sm font-semibold text-ink">Withdraw consent and delete my data</h3>
          <p className="text-xs leading-relaxed text-ink-secondary">
            This erases your account, every check-in and every observation immediately.
          </p>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password to confirm"
            aria-label="Password"
            className={INPUT}
          />
          {deleteError && <ErrorNote message={deleteError} />}
          <button type="submit" className="rounded-[12px] bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">
            Delete everything
          </button>
        </form>
      )}
    </div>
  );
}
