'use client';

import { useEffect, useRef, useState } from 'react';
import { triggerBroSentFx } from '../lib/bro-fx';
import BroBurst from './bro-burst';

interface Props {
  id: string | number;
  username: string;
  label?: string;
  disabled?: boolean;
  onSent?: () => void;
}

export default function BroButton({ id, username, label = 'Bro', disabled, onSent }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'double' | 'error'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const sent = state === 'sent' || state === 'double';
  const busy = state === 'sending';

  async function send() {
    setState('sending');
    try {
      const response = await fetch('/api/send-bro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toUserId: id }),
      });
      if (!response.ok) throw new Error();
      const result = await response.json<{ success: boolean; doubleBro?: boolean }>();
      if (!result.success) throw new Error();
      setState(result.doubleBro ? 'double' : 'sent');
    } catch {
      setState('error');
      return;
    }
    timer.current = setTimeout(() => setState('idle'), 1200);
    triggerBroSentFx();
    onSent?.();
  }

  const text = busy ? 'Sending…' : sent ? 'Sent!' : state === 'error' ? 'Retry' : label;
  return (
    <div className="relative shrink-0 text-center">
      <BroBurst active={sent} double={state === 'double'} />
      <button type="button" onClick={send} disabled={disabled || busy || sent}
        aria-label={`${text === 'Bro' ? 'Send Bro' : text} to @${username}`}
        className={`btn-accent bro-action min-h-[44px] min-w-20 rounded-xl px-3 py-2 text-sm ${sent ? 'bro-confirmed' : ''}`}>
        {text}
      </button>
      <div role="status" className={state === 'error' ? 'mt-1 text-xs font-bold text-[var(--danger)]' : 'sr-only'}>
        {state === 'error' ? 'Send failed' : sent ? `${state === 'double' ? 'Double Bro' : 'Bro'} sent to @${username}` : ''}
      </div>
    </div>
  );
}
