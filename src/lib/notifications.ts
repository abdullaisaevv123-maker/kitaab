let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export async function requestNotificationPermission(): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      // ignore if blocked by iframe
    }
  }
}

export type LoudAlertKind = 'sent' | 'approved' | 'rejected' | 'message' | 'timer';

/**
 * Plays a crisp, loud multi-tone chime via Web Audio API.
 * Designed so users and operators unmistakably hear receipts, approvals, and replies.
 */
export function playLoudAlertSound(kind: LoudAlertKind, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes: { freq: number; start: number; dur: number; gain: number; type: OscillatorType }[] =
    kind === 'approved'
      ? [
          { freq: 523.25, start: 0, dur: 0.18, gain: 0.85, type: 'triangle' },
          { freq: 659.25, start: 0.14, dur: 0.18, gain: 0.85, type: 'triangle' },
          { freq: 783.99, start: 0.28, dur: 0.24, gain: 0.9, type: 'triangle' },
          { freq: 1046.5, start: 0.44, dur: 0.55, gain: 0.95, type: 'sine' },
        ]
      : kind === 'sent'
        ? [
            { freq: 660, start: 0, dur: 0.16, gain: 0.85, type: 'triangle' },
            { freq: 880, start: 0.14, dur: 0.22, gain: 0.9, type: 'triangle' },
            { freq: 1174.66, start: 0.3, dur: 0.42, gain: 0.9, type: 'sine' },
          ]
        : kind === 'rejected'
          ? [
              { freq: 392, start: 0, dur: 0.22, gain: 0.8, type: 'sawtooth' },
              { freq: 311.13, start: 0.2, dur: 0.38, gain: 0.75, type: 'sawtooth' },
            ]
          : kind === 'timer'
            ? [
                { freq: 587.33, start: 0, dur: 0.22, gain: 0.7, type: 'sine' },
                { freq: 880, start: 0.2, dur: 0.4, gain: 0.75, type: 'sine' },
              ]
            : [
                { freq: 740, start: 0, dur: 0.14, gain: 0.82, type: 'triangle' },
                { freq: 987.77, start: 0.13, dur: 0.32, gain: 0.85, type: 'sine' },
              ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, now + n.start);

    gainNode.gain.setValueAtTime(0.001, now + n.start);
    gainNode.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now + n.start);
    osc.stop(now + n.start + n.dur + 0.03);
  }
}

export function triggerVibration(kind: LoudAlertKind, enabled = true): void {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    if (kind === 'approved' || kind === 'sent') {
      navigator.vibrate([220, 100, 220, 100, 320]);
    } else if (kind === 'rejected') {
      navigator.vibrate([350, 120, 350]);
    } else {
      navigator.vibrate([160, 80, 160]);
    }
  } catch {
    // ignore unsupported vibration API
  }
}

export function sendDeviceNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/assets/aistudio/ic_launcher_art_c67a343f.jpg',
        badge: '/assets/aistudio/ic_launcher_art_c67a343f.jpg',
      });
    } catch {
      // ignore sandboxed notification errors
    }
  }
}

export function fireLoudNotification(options: {
  title: string;
  body: string;
  kind: LoudAlertKind;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}): void {
  playLoudAlertSound(options.kind, options.soundEnabled);
  triggerVibration(options.kind, options.vibrationEnabled);
  sendDeviceNotification(options.title, options.body);
}
