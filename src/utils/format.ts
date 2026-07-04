/** Formata minutos até o início */
export function formatCountdown(minutes: number): string {
  if (minutes <= 0)  return 'AO VIVO';
  if (minutes < 60)  return `${minutes}min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${m}m`;
}

/** Formata data ISO para exibição local */
export function formatDatetime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day:    '2-digit',
    month:  '2-digit',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

/** Formata porcentagem */
export function formatPct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

/** Formata valor em reais */
export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}