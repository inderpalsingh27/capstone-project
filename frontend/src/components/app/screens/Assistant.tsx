'use client';

import AssistantAvatar from '@/components/app/AssistantAvatar';

export default function Assistant() {
  return (
    <div className="flex min-h-[calc(100vh-220px)] flex-col items-center justify-center rounded-[28px] border border-black/[0.06] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]">
      <AssistantAvatar size="h-14 w-14" />
      <span className="mt-5 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600">
        Coming soon
      </span>
      <h2 className="mt-3 font-display text-xl font-semibold text-ink">Wellness assistant</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
        Conversational, non-clinical support is currently under development and will be available here soon.
      </p>
    </div>
  );
}

/*
import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { INITIAL_MESSAGES, assistantReply, type ChatMessage } from '@/lib/mockData';
import { IconSend } from '@/components/icons/LineIcons';
import AssistantAvatar from '@/components/app/AssistantAvatar';

function TypingDots() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dots = el.querySelectorAll('span');
    const anim = animate(dots, {
      translateY: [0, -4, 0],
      duration: 700,
      delay: stagger(120),
      loop: true,
      ease: 'inOutSine',
    });
    return () => {
      anim.revert();
    };
  }, []);
  return (
    <div ref={ref} className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
    </div>
  );
}

export default function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  function send() {
    const text = input.trim();
    if (!text) return;
    const userMsg: ChatMessage = { id: `u${Date.now()}`, from: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: `a${Date.now()}`, from: 'assistant', text: assistantReply(text) }]);
    }, 1100);
  }

  return (
    <div className="flex h-[calc(100vh-180px)] flex-col rounded-[28px] border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_40px_-20px_rgba(16,24,40,0.12)]">
      <div className="flex items-center gap-3 border-b border-black/[0.06] px-6 py-4">
        <AssistantAvatar size="h-9 w-9" pulse />
        <div>
          <p className="text-sm font-semibold text-ink">Wellness assistant</p>
          <p className="text-xs text-ink-faint">Online · Non-clinical</p>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-6">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.from === 'assistant' && <AssistantAvatar size="h-7 w-7 mr-2" />}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.from === 'user'
                  ? 'rounded-br-sm bg-brand-500 text-white'
                  : 'rounded-bl-sm border border-black/5 bg-[#F9F9F9] text-[#374151]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <AssistantAvatar size="h-7 w-7 mr-2" />
            <div className="rounded-2xl rounded-bl-sm border border-black/5 bg-[#F9F9F9] px-4 py-3">
              <TypingDots />
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2.5 border-t border-black/[0.06] p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Tell the assistant how you're doing…"
          className="flex-1 rounded-full border border-black/[0.08] bg-[#FBFBFA] px-4 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500/50 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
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
*/
