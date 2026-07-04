import client from './client';
import type { Signal, SignalsResponse } from '../types';

export const getSignalsDraw  = () => client.request<Signal[]>('/signals/draw');
export const getSignalsGoals = () => client.request<Signal[]>('/signals/goals');
export const getSignalsAll   = () =>
  client.request<SignalsResponse>('/signals/all').then(r => r.signals);
export const getSignalsHealth = () =>
  client.request<{ status: string }>('/signals/health', {}, false);