const SOUND_KEY = 'bro-sound';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      localStorage.removeItem(SOUND_KEY);
    } else {
      localStorage.setItem(SOUND_KEY, 'off');
    }
    window.dispatchEvent(new Event('bro-sound-change'));
  } catch {
    // ignore storage errors
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'triangle'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Crisp, upbeat 2-note pop-chime + subtle haptic tap when sending a Bro.
 */
export function triggerBroSentFx() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(18);
    } catch {
      // ignore unsupported vibrate
    }
  }

  if (!isSoundEnabled()) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    // Warm C5 -> G5 pop
    playTone(ctx, 523.25, 0, 0.11, 0.14, 'triangle');
    playTone(ctx, 783.99, 0.055, 0.16, 0.12, 'sine');
  } catch {
    // ignore Web Audio errors
  }
}

/**
 * Friendly 3-note golden shimmer chime + double haptic tap when receiving a Bro.
 */
export function triggerBroReceivedFx() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([20, 55, 28]);
    } catch {
      // ignore unsupported vibrate
    }
  }

  if (!isSoundEnabled()) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    // Shimmering G5 -> B5 -> D6 chord arpeggio
    playTone(ctx, 783.99, 0, 0.14, 0.12, 'sine');
    playTone(ctx, 987.77, 0.075, 0.16, 0.11, 'sine');
    playTone(ctx, 1174.66, 0.15, 0.24, 0.13, 'triangle');
  } catch {
    // ignore Web Audio errors
  }
}
