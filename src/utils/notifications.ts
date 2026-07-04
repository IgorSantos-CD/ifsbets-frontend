import type { Signal } from '../types';

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied')  return false;
  const perm = await Notification.requestPermission();
  return perm === 'granted';
}

export function notifyNewSignal(signal: Signal): void {
  if (Notification.permission !== 'granted') return;

  const label = signal.strategy === 'draw' ? '🟢 Empate' : '🟡 Gols';

  new Notification(`${label} — ${signal.matchup}`, {
    body: `${signal.market} · Kelly ${(signal.kelly.fractional_kelly * 100).toFixed(0)}% · ${signal.prediction.estimated_probability}`,
    icon: '/favicon.ico',
    tag:  signal.signal_id,
  });
}