export type SignalStatus = 'upcoming' | 'live' | 'expired';

const MATCH_DURATION_MS = 8 * 60 * 1000; // 8minutos em ms

export function getSignalStatus(matchDateTime: string | null): SignalStatus {
    if (!matchDateTime) return 'upcoming';

    const matchTime = new Date(matchDateTime).getTime();
    const now = Date.now();
    const elapsed = now - matchTime;

    if (elapsed < 0)    return 'upcoming';
    if (elapsed < MATCH_DURATION_MS)    return 'live';
    return 'expired';
}

export function getMinutesUntilStart(matchDateTime: string | null): number {
    if (!matchDateTime) return 999;
    const matchTime = new Date(matchDateTime).getTime();
    return Math.floor((matchTime - Date.now()) / 60000);
}

export function formatCountdownLive(matchDateTime: string | null): string {
    if (!matchDateTime) return '-';

    const minutes = getMinutesUntilStart(matchDateTime);

    if (minutes > 60){
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return m === 0 ? `${h}h` : `${h}h${m}`;
    }
    if (minutes > 0) return `${minutes}min`;
    if (minutes === 0) return 'AO VIVO';

    // Jogo já começou - mostra tempo decorrido
    const elapsed = Math.abs(minutes);
    return `+${elapsed}min`
}