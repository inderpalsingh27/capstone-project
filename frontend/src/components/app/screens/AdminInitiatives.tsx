'use client';

import { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import type { Initiative, Unit } from '@/lib/types';
import { IconMoon, IconUsers, IconScale, IconTrend } from '@/components/icons/LineIcons';
import Modal from '@/components/app/Modal';
import { CARD, ErrorNote, INPUT, Loading, PRIMARY, SECONDARY } from '@/components/app/Status';

const STATUS_ORDER: Initiative['status'][] = ['draft', 'active', 'completed'];
const STATUS_STYLE: Record<Initiative['status'], string> = {
  active: 'bg-brand-500/10 text-brand-600',
  draft: 'bg-amber-500/10 text-amber-700',
  completed: 'bg-black/[0.05] text-ink-faint',
};
const ICONS = [IconMoon, IconUsers, IconScale, IconTrend];
const EMPTY = { title: '', description: '', audience: 'All personnel', unitId: null as number | null };

export default function AdminInitiatives() {
  const { data, error, reload } = useApi<{ initiatives: Initiative[] }>('/initiatives');
  const units = useApi<{ units: Unit[] }>('/auth/units');
  // `editing` is null when closed, 'new' when creating, or the id being edited.
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setActionError(null);
    setBusy(true);
    try {
      await action();
      reload();
      return true;
    } catch (err) {
      setActionError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }

  const open = (item?: Initiative) => {
    setActionError(null);
    setEditing(item?.id ?? 'new');
    setForm(item ? { title: item.title, description: item.description, audience: item.audience, unitId: item.unitId } : EMPTY);
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const ok = await run(() =>
      editing === 'new' ? api('/initiatives', 'POST', form) : api(`/initiatives/${editing}`, 'PUT', form),
    );
    if (ok) setEditing(null);
  }

  const cycle = (i: Initiative) =>
    run(() =>
      api(`/initiatives/${i.id}/status`, 'PATCH', {
        status: STATUS_ORDER[(STATUS_ORDER.indexOf(i.status) + 1) % STATUS_ORDER.length],
      }),
    );

  const remove = (i: Initiative) => {
    if (window.confirm(`Delete "${i.title}"? This cannot be undone.`)) run(() => api(`/initiatives/${i.id}`, 'DELETE'));
  };

  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <div className="stagger space-y-4">
      <div className={`${CARD} flex flex-wrap items-center justify-between gap-3`}>
        <p className="text-sm text-ink-secondary">
          Click a status badge to move an initiative through its lifecycle — draft, active, completed.
        </p>
        <button onClick={() => open()} className={PRIMARY}>
          New initiative
        </button>
      </div>
      {actionError && editing === null && <ErrorNote message={actionError} />}
      {data.initiatives.length === 0 && <p className="py-8 text-center text-sm text-ink-faint">No initiatives yet.</p>}

      {data.initiatives.map((i, index) => {
        const Icon = ICONS[index % ICONS.length];
        return (
          <div key={i.id} className={`${CARD} lift flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
            <div className="flex min-w-0 gap-3.5">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[12px] bg-brand-500/10 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 break-words">
                <p className="text-sm font-semibold text-ink">{i.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{i.description}</p>
                <p className="mt-1 text-[11px] text-ink-faint">
                  {i.audience} · {i.interestCount ?? 0} interested
                </p>
              </div>
            </div>
            <div className="flex flex-none items-center gap-2 self-start sm:self-center">
              <button onClick={() => open(i)} className="text-xs font-medium text-ink-secondary hover:text-ink">
                Edit
              </button>
              <button onClick={() => remove(i)} disabled={busy} className="text-xs font-medium text-red-600">
                Delete
              </button>
              <button
                onClick={() => cycle(i)}
                disabled={busy}
                aria-label={`Status ${i.status}. Change status`}
                className={`rounded-full px-3 py-1.5 text-[11px] font-medium capitalize transition hover:opacity-80 ${STATUS_STYLE[i.status]}`}
              >
                {i.status}
              </button>
            </div>
          </div>
        );
      })}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'New initiative' : 'Edit initiative'}>
        <form onSubmit={save} className="mt-5 space-y-3">
          {actionError && <ErrorNote message={actionError} />}
          <label className="block text-xs font-medium text-ink-secondary">
            Title
            <input required minLength={3} maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={`mt-1.5 ${INPUT}`} />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Description
            <textarea required minLength={3} maxLength={600} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`mt-1.5 ${INPUT}`} />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Audience
            <input required minLength={2} maxLength={80} value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className={`mt-1.5 ${INPUT}`} />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Visible to
            <select value={form.unitId ?? ''} onChange={(e) => setForm({ ...form, unitId: e.target.value ? Number(e.target.value) : null })} className={`mt-1.5 ${INPUT}`}>
              <option value="">All units</option>
              {units.data?.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={SECONDARY}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className={PRIMARY}>
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
