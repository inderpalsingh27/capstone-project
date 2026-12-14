'use client';

import { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { METRICS, FOLLOW_UP_REASONS, localDay, type Metric } from '@/lib/metrics';
import type { Analysis, Assessment, CheckInPayload, FollowUpDetail, VoiceTone } from '@/lib/types';
import { api, errorMessage, uploadAudio } from '@/lib/api';
import { IconCheck, IconMic, IconStop } from '@/components/icons/LineIcons';
import AssistantAvatar from '@/components/app/AssistantAvatar';
import { ErrorNote } from '@/components/app/Status';
import HeartbeatLoader from '@/components/motion/HeartbeatLoader';
import PulseTrace from '@/components/motion/PulseTrace';

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isConcerning(value: number, invert?: boolean) {
  return invert ? value >= 4 : value <= 2;
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function ScorePicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-3">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} of 5`}
          aria-pressed={n === value}
          className={`h-12 w-12 flex-1 rounded-[14px] text-base font-semibold transition-all duration-150 ${
            n <= value
              ? 'scale-100 bg-brand-500 text-white shadow-[0_6px_14px_-6px_rgba(43,127,92,0.5)]'
              : 'scale-95 bg-black/[0.04] text-ink-faint hover:bg-black/[0.07]'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function FollowUpPrompt({ detail, onChange }: { detail: FollowUpDetail; onChange: (next: FollowUpDetail) => void }) {
  return (
    <div className="anim-rise mt-5 rounded-[14px] bg-black/[0.03] p-4">
      <p className="text-xs font-medium text-ink-secondary">What&apos;s contributing to this? (optional)</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {FOLLOW_UP_REASONS.map((r) => {
          const active = detail.reasons.includes(r);
          return (
            <button
              key={r}
              type="button"
              onClick={() =>
                onChange({
                  ...detail,
                  reasons: active ? detail.reasons.filter((x) => x !== r) : [...detail.reasons, r],
                })
              }
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                active
                  ? 'bg-brand-500 text-white'
                  : 'border border-black/[0.08] bg-white text-ink-secondary hover:border-black/20'
              }`}
            >
              {r}
            </button>
          );
        })}
      </div>
      <textarea
        value={detail.note}
        onChange={(e) => onChange({ ...detail, note: e.target.value })}
        maxLength={500}
        aria-label="Anything else you'd like to add"
        placeholder="Anything else you'd like to add…"
        rows={2}
        className="mt-3 w-full resize-none rounded-[10px] border border-black/[0.08] bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-brand-500 focus:outline-none"
      />
    </div>
  );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = ((step + 1) / total) * 100;
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-black/[0.06]">
      <div
        className="h-full rounded-full bg-brand-500 transition-[width] duration-300 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

type VoiceStatus = 'idle' | 'recording' | 'recorded' | 'analyzing' | 'done' | 'error';

function MicButton({ status, onToggle }: { status: VoiceStatus; onToggle: () => void }) {
  const recording = status === 'recording';
  const showRipples = recording && !reducedMotion();
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      {showRipples && (
        <>
          <span className="absolute h-28 w-28 rounded-full bg-brand-400/40 animate-mic-ripple" />
          <span className="absolute h-28 w-28 rounded-full bg-brand-400/40 animate-mic-ripple [animation-delay:0.6s]" />
          <span className="absolute h-28 w-28 rounded-full bg-brand-400/40 animate-mic-ripple [animation-delay:1.2s]" />
        </>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={recording ? 'Stop recording' : 'Start voice recording'}
        className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full text-white shadow-[0_10px_24px_-8px_rgba(29,29,31,0.35)] transition-transform duration-150 hover:scale-105 active:scale-95 ${
          recording ? 'bg-ink' : 'bg-brand-500'
        }`}
      >
        {recording ? <IconStop className="h-6 w-6" /> : <IconMic className="h-7 w-7" />}
      </button>
    </div>
  );
}

export default function CheckIn({ onDone }: { onDone: () => void }) {
  const [scores, setScores] = useState<Record<Metric, number>>(
    METRICS.reduce((acc, m) => ({ ...acc, [m.key]: 3 }), {} as Record<Metric, number>),
  );
  const [details, setDetails] = useState<Partial<Record<Metric, FollowUpDetail>>>({});
  const [step, setStep] = useState(0);
  const totalSteps = METRICS.length + 2; // questions + voice step + review step
  const [status, setStatus] = useState<'form' | 'analyzing' | 'result'>('form');
  const [result, setResult] = useState<Analysis | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);

  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [voiceTone, setVoiceTone] = useState<VoiceTone | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = stepRef.current;
    if (!el || reducedMotion()) return;
    animate(el, { opacity: [0, 1], translateY: [8, 0], duration: 280, ease: 'outQuad' });
  }, [step]);

  async function startRecording() {
    setVoiceError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceStatus('error');
      setVoiceError('Voice recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        blobRef.current = blob;
        setAudioURL(URL.createObjectURL(blob));
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setVoiceDuration(0);
      timerRef.current = setInterval(() => setVoiceDuration((d) => d + 1), 1000);
      setVoiceStatus('recording');
    } catch {
      setVoiceStatus('error');
      setVoiceError('Microphone access was denied or unavailable.');
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setVoiceStatus('recorded');
  }

  async function analyzeVoice() {
    if (!blobRef.current) return;
    setVoiceError(null);
    setVoiceStatus('analyzing');
    try {
      const tone = await uploadAudio<VoiceTone>('/ai/voice-tone', blobRef.current);
      setVoiceTone(tone);
      setVoiceStatus('done');
    } catch (err) {
      setVoiceError(errorMessage(err));
      setVoiceStatus('recorded');
    }
  }

  useEffect(() => {
    if (voiceStatus === 'recording' && voiceDuration >= 60) stopRecording();
  });

  function resetVoice() {
    if (audioURL) URL.revokeObjectURL(audioURL);
    setAudioURL(null);
    setVoiceTone(null);
    setVoiceDuration(0);
    setVoiceError(null);
    setVoiceStatus('idle');
  }

  async function submit() {
    setSubmitError(null);
    setStatus('analyzing');
    const payload: CheckInPayload = {
      date: localDay(),
      scores,
      // Only send follow-ups for readings that are still concerning.
      details: Object.fromEntries(
        METRICS.filter((m) => details[m.key] && isConcerning(scores[m.key], m.invert)).map((m) => [m.key, details[m.key]]),
      ),
      voiceTone: voiceTone?.label ?? null,
    };
    try {
      const { assessment } = await api<{ assessment: Assessment }>('/assessments', 'POST', payload);
      setResult(assessment.analysis);
      setStatus('result');
    } catch (err) {
      setSubmitError(errorMessage(err));
      setStatus('form');
    }
  }

  useEffect(() => {
    if (status !== 'result') return;
    const el = resultRef.current;
    if (!el || reducedMotion()) return;
    animate(el, { opacity: [0, 1], translateY: [14, 0], duration: 450, ease: 'outQuad' });
  }, [status]);

  if (status === 'analyzing') {
    return (
      <div className="flex flex-col items-center justify-center rounded-[28px] border border-black/[0.06] bg-white py-20 text-center shadow-sm">
        <HeartbeatLoader size="lg" messages={['Saving your check-in…', 'Reading your scores…', 'Writing your observation…']} />
        <p className="mt-4 max-w-xs text-xs text-ink-faint">
          Only your scores, reasons and notes are sent to the AI provider. No diagnosis is generated.
        </p>
      </div>
    );
  }

  if (status === 'result' && result) {
    return (
      <div
        ref={resultRef}
        className="mx-auto max-w-xl rounded-[28px] border border-black/[0.06] bg-white p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)] sm:p-10"
      >
        <AssistantAvatar size="h-11 w-11" />
        <h3 className="mt-5 text-lg font-semibold text-ink">{result.crisis ? 'Please reach out to someone' : 'Non-clinical observation'}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{result.summary}</p>
        {result.tags.length > 0 && (
          <div className="stagger mt-4 flex flex-wrap gap-2">
            {result.tags.map((t) => (
              <span key={t} className="rounded-full bg-black/[0.04] px-3 py-1 text-xs font-medium text-ink-secondary">
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onDone}
            className="flex items-center gap-2 rounded-[12px] bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconCheck className="h-4 w-4" />
            View on dashboard
          </button>
          <button
            onClick={() => {
              setStatus('form');
              setResult(null);
              setStep(0);
            }}
            className="rounded-[12px] border border-black/[0.08] px-4 py-2.5 text-sm font-medium text-ink-secondary transition hover:border-black/20"
          >
            Adjust answers
          </button>
        </div>
      </div>
    );
  }

  const isQuestion = step < METRICS.length;
  const isVoiceStep = step === METRICS.length;
  const isReviewStep = step === METRICS.length + 1;
  const metric = isQuestion ? METRICS[step] : null;
  const eyebrow = isQuestion
    ? `Question ${step + 1} of ${METRICS.length}`
    : isVoiceStep
      ? 'Voice note'
      : 'Review & submit';

  return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-black/[0.06] bg-white p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)] sm:p-10">
      <div className="flex items-center justify-between text-xs font-medium text-ink-faint">
        <span>{eyebrow}</span>
        <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
      </div>
      <div className="mt-2.5">
        <ProgressBar step={step} total={totalSteps} />
      </div>

      <div ref={stepRef} className="mt-10 min-h-[260px]">
        {isQuestion && metric && (
          <div className="text-center">
            <h3 className="font-display text-2xl font-semibold text-ink">{metric.label}</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">{metric.helper}</p>
            <div className="mx-auto mt-9 max-w-sm">
              <ScorePicker value={scores[metric.key]} onChange={(v) => setScores((s) => ({ ...s, [metric.key]: v }))} />
              <div className="mt-2 flex justify-between px-0.5 text-xs text-ink-faint">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
            {isConcerning(scores[metric.key], metric.invert) && (
              <div className="mt-2 text-left">
                <FollowUpPrompt
                  detail={details[metric.key] ?? { reasons: [], note: '' }}
                  onChange={(next) => setDetails((d) => ({ ...d, [metric.key]: next }))}
                />
              </div>
            )}
          </div>
        )}

        {isVoiceStep && (
          <div className="text-center">
            <h3 className="font-display text-2xl font-semibold text-ink">Add a voice note</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
              Up to 60 seconds, completely optional. The clip is processed by our AI provider to suggest a tone from what you say; neither the audio nor a transcript is stored.
            </p>
            <div className="mt-8 flex flex-col items-center">
              <MicButton status={voiceStatus} onToggle={voiceStatus === 'recording' ? stopRecording : startRecording} />

              {voiceStatus === 'idle' && <p className="mt-4 text-xs text-ink-faint">Tap to start recording</p>}
              {voiceStatus === 'recording' && (
                <p className="mt-4 text-sm font-medium text-ink-secondary">Recording… {formatDuration(voiceDuration)}</p>
              )}
              {voiceStatus === 'error' && voiceError && <p className="mt-4 text-xs text-red-600">{voiceError}</p>}

              {(voiceStatus === 'recorded' || voiceStatus === 'analyzing' || voiceStatus === 'done') && audioURL && (
                <div className="mt-6 w-full max-w-xs">
                  {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                  <audio controls src={audioURL} className="h-9 w-full" />
                  <div className="mt-3 flex items-center justify-center gap-4">
                    {voiceStatus === 'recorded' && (
                      <button
                        type="button"
                        onClick={analyzeVoice}
                        className="rounded-[10px] bg-brand-500 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-brand-600"
                      >
                        Analyze tone
                      </button>
                    )}
                    {voiceStatus === 'analyzing' && (
                      <span role="status" className="flex items-center gap-2 text-xs text-ink-faint">
                        <PulseTrace className="h-5 w-12 text-brand-500" duration={1} />
                        Listening to the tone…
                      </span>
                    )}
                    {voiceStatus === 'done' && voiceTone?.label && (
                      <span className="rounded-full bg-black/[0.04] px-3 py-1 text-xs font-medium text-ink-secondary">
                        {voiceTone.label}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={resetVoice}
                      className="text-xs font-medium text-ink-faint transition hover:text-ink-secondary"
                    >
                      Re-record
                    </button>
                  </div>
                </div>
              )}

              {voiceStatus === 'recorded' && voiceError && <p className="mt-3 text-xs text-red-600">{voiceError}</p>}
              {voiceStatus === 'done' && voiceTone && !voiceTone.label && (
                <p role="alert" className="mt-3 max-w-sm text-sm text-ink-secondary">{voiceTone.note}</p>
              )}
            </div>
          </div>
        )}

        {isReviewStep && (
          <div className="text-center">
            <h3 className="font-display text-2xl font-semibold text-ink">Ready to submit</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
              {METRICS.length} questions answered{voiceTone?.label ? ' and a voice note added' : ''}. Take a look before you
              send it.
            </p>
            <div className="stagger mt-7 flex flex-wrap justify-center gap-2">
              {METRICS.map((m) => (
                <span key={m.key} className="rounded-full bg-black/[0.04] px-3 py-1 text-xs font-medium text-ink-secondary">
                  {m.label} · {scores[m.key]}/5
                </span>
              ))}
              {voiceTone?.label && (
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600">
                  Voice · {voiceTone.label}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {submitError && <div className="mt-6"><ErrorNote message={submitError} /></div>}

      <div className="mt-10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className={`rounded-[10px] px-2 py-2 text-sm font-medium text-ink-secondary transition hover:text-ink ${
            step === 0 ? 'invisible' : ''
          }`}
        >
          Back
        </button>
        {isReviewStep ? (
          <button
            type="button"
            onClick={submit}
            className="rounded-[12px] bg-brand-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            Submit check-in
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
            className="rounded-[12px] bg-brand-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {isVoiceStep ? 'Continue' : 'Next'}
          </button>
        )}
      </div>
    </div>
  );
}
