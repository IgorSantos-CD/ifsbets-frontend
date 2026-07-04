import { useEffect, useRef }       from 'react';
import ReconnectingWebSocket        from 'reconnecting-websocket';
import { useAuthStore }             from '../store/auth';
import { useSignalsStore }          from '../store/signals';
import { useLiveSignalsStore }      from '../store/liveSignals';
import { notifyNewSignal }          from '../utils/notifications';
import type { Signal }              from '../types';

const WS_URL = 'wss://ifsbets.com.br/ws';

export function useWebSocket() {
  const token          = useAuthStore(s => s.token);
  const addSignal      = useSignalsStore(s => s.addSignal);
  const setConnected   = useSignalsStore(s => s.setConnected);
  const addLiveSignal  = useLiveSignalsStore(s => s.addSignal);
  const wsRef          = useRef<ReconnectingWebSocket | null>(null);

  useEffect(() => {
    if (!token) return;

    const ws = new ReconnectingWebSocket(`${WS_URL}?token=${token}`, [], {
      maxRetries:                  Infinity,
      reconnectionDelayGrowFactor: 1.5,
      minReconnectionDelay:        2000,
      maxReconnectionDelay:        30000,
    });

    wsRef.current = ws;

    ws.onopen  = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event: MessageEvent) => {
      try {
        const msg = JSON.parse(event.data);

        // Formato direto — sinal sem envelope
        if (msg.signal_id) {
          const signal = msg as Signal;
          if (signal.match_datetime) {
            addLiveSignal(signal);
          } else {
            addSignal(signal);
          }
          notifyNewSignal(signal);
          return;
        }

        // Formato com envelope { type, payload }
        if (msg.type === 'signal' && msg.payload) {
          const signal = msg.payload as Signal;
          if (signal.match_datetime) {
            addLiveSignal(signal);
          } else {
            addSignal(signal);
          }
          notifyNewSignal(signal);
        }
      } catch {
        // mensagem malformada — ignorar
      }
    };

    return () => {
      ws.close();
      setConnected(false);
    };
  }, [token]);
}