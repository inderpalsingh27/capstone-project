'use client';

import { useEffect, useRef, useState } from 'react';
import PulseTrace from '@/components/motion/PulseTrace';
import { api, errorMessage } from '@/lib/api';
import type { ChatMessage } from '@/lib/types';
import { ErrorNote } from '@/components/app/Status';
import { IconSend } from '@/components/icons/LineIcons';
import AssistantAvatar from '@/components/app/AssistantAvatar';

const GREETING: ChatMessage = {
  role: 'assistant',
  content:
    "Hi, I'm your wellness assistant. I can talk through how you're feeling or point you to a resource — nothing here is a diagnosis, and anything serious is always better with a person.",
};

export default function Assistant() {
  // The conversation lives only in this screen; the server does not store it.
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  async function request(history: ChatMessage[]) {
    setError(null);
    setTyping(true);
    try {
      const { reply } = await api<{ reply: string }>('/ai/assistant', 'POST', {
        messages: history.slice(1).slice(-20).map((m) => ({ ...m, content: m.content.slice(0, 1500) })),
      });
      setMessages((m) => [...m, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setTyping(false);
    }
  }

  function send() {
    const text = input.trim();
    if (!text || typing) return;
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    request(next);
  }

  return (
    <div className="flex h-[calc(100dvh-180px)] flex-col rounded-[28px] border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]">
      <div className="flex items-center gap-3 border-b border-black/[0.06] px-6 py-4">
        <AssistantAvatar size="h-9 w-9" pulse />
        <div>
          <p className="text-sm font-semibold text-ink">Wellness assistant</p>
          <p className="text-xs text-ink-faint">AI · Non-clinical · Messages are not saved</p>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-6">
        {messages.map((m, i) => (
          <div key={i} className={`anim-pop flex ${m.role === 'user' ? 'origin-right' : 'origin-left'} ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && <AssistantAvatar size="h-7 w-7 mr-2" />}
            <div
              className={`max-w-[75%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'rounded-br-sm bg-brand-500 text-white'
                  : 'rounded-bl-sm border border-black/5 bg-[#F9F9F9] text-[#374151]'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {typing && (
          <div className="anim-pop flex justify-start">
            <AssistantAvatar size="h-7 w-7 mr-2" />
            <div className="rounded-2xl rounded-bl-sm border border-black/5 bg-[#F9F9F9] px-4 py-3">
              <span role="status" aria-label="Assistant is typing"><PulseTrace className="h-5 w-14 text-brand-500" duration={1.1} /></span>
            </div>
          </div>
        )}
      </div>
      {error && (
        <div className="px-4">
          <ErrorNote message={error} onRetry={() => request(messages)} />
        </div>
      )}
      <div className="flex items-center gap-2.5 border-t border-black/[0.06] p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && send()}
          maxLength={1500}
          aria-label="Message"
          placeholder="Tell the assistant how you're doing…"
          className="min-w-0 flex-1 rounded-full border border-black/[0.08] bg-[#FBFBFA] px-4 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500/50 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
        />
        <button
          onClick={send}
          className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          aria-label="Send"
        >
          <IconSend className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
