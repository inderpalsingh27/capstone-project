'use client';

import { useState } from 'react';
import { INPUT } from './Status';

function strength(value: string) {
  if (!value) return 0;
  return [value.length >= 8, /[A-Za-z]/.test(value) && /\d/.test(value), value.length >= 12, /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
}

const LEVELS = [
  { label: 'Too weak', color: 'bg-red-500' },
  { label: 'Weak', color: 'bg-red-500' },
  { label: 'Fair', color: 'bg-amber-500' },
  { label: 'Good', color: 'bg-brand-400' },
  { label: 'Strong', color: 'bg-brand-500' },
];

export default function PasswordInput({
  value,
  onChange,
  label,
  isNew = false,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  isNew?: boolean;
}) {
  const [show, setShow] = useState(false);
  const score = strength(value);

  return (
    <div>
      <div className="relative">
        <input
          required
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          minLength={isNew ? 8 : 1}
          maxLength={72}
          // Mirrors the server rule: at least one letter and one number.
          pattern={isNew ? '(?=.*[A-Za-z])(?=.*[0-9]).*' : undefined}
          title={isNew ? 'At least 8 characters with a letter and a number' : undefined}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          placeholder={label}
          aria-label={label}
          className={`${INPUT} pr-16`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-pressed={show}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-2 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {isNew && value && (
        <div className="mt-2">
          <div className="flex gap-1" aria-hidden>
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.06]">
                <span
                  className={`block h-full origin-left transition-transform duration-300 ${LEVELS[score].color}`}
                  style={{ transform: `scaleX(${n <= score ? 1 : 0})` }}
                />
              </span>
            ))}
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">{LEVELS[score].label} · 8+ characters with a letter and a number</p>
        </div>
      )}
    </div>
  );
}
