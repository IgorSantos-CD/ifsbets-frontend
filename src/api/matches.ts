import client from './client';
import type { PaginatedMatches, MatchEvent } from '../types';

export function getMatches(params: {
  page?:      number;
  size?:      number;
  date_from?: string;
  date_to?:   string;
}): Promise<PaginatedMatches> {
  const qs = new URLSearchParams();
  if (params.page)      qs.set('page',      String(params.page));
  if (params.size)      qs.set('size',      String(params.size));
  if (params.date_from) qs.set('date_from', params.date_from);
  if (params.date_to)   qs.set('date_to',   params.date_to);
  return client.request<PaginatedMatches>(`/matches/?${qs}`);
}

export function getMatchEvents(matchId: number): Promise<MatchEvent[]> {
  return client.request<MatchEvent[]>(`/matches/${matchId}/events`);
}