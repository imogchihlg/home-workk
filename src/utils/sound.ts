import { SoundTone } from '../types/homework';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playNote(ctx: AudioContext, freq: number, startTime: number, duration: number, volume = 0.16, type: OscillatorType = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playReminderSound(tone: SoundTone = 'bell'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  if (tone === 'bell') {
    playNote(ctx, 783.99, now, 0.35, 0.16, 'triangle'); // G5
    playNote(ctx, 1046.5, now + 0.18, 0.55, 0.18, 'sine'); // C6
  } else if (tone === 'chime') {
    playNote(ctx, 523.25, now, 0.25, 0.14, 'sine'); // C5
    playNote(ctx, 659.25, now + 0.14, 0.25, 0.14, 'sine'); // E5
    playNote(ctx, 783.99, now + 0.28, 0.45, 0.16, 'sine'); // G5
    playNote(ctx, 1046.5, now + 0.42, 0.6, 0.16, 'sine'); // C6
  } else {
    playNote(ctx, 880, now, 0.14, 0.18, 'triangle');
    playNote(ctx, 880, now + 0.2, 0.14, 0.18, 'triangle');
    playNote(ctx, 1174.66, now + 0.42, 0.4, 0.2, 'triangle');
  }
}

export function sendBrowserNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        tag: 'homework-reminder',
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
