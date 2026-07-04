// ── Auth ──────────────────────────────────────────────────────────────────
export interface AuthToken {
  access_token: string;
  token_type:   string;
}

// ── Signal ────────────────────────────────────────────────────────────────
export type Strategy = 'draw' | 'goals';
export type Market   = string;

export interface Signal {
  signal_id:           string;
  strategy:            string;
  market:              string;
  generated_at:        string;
  mode:                string;
  matchup: {
    matchup_key:             string;
    h2h_total_games:         number;
    h2h_games_with_draw_at_7: number | null;
  };
  match_datetime:      string | null;
  minutes_until_start: number | null;
  analysis:            Record<string, number>;
  prediction: {
    estimated_probability: number;
    confidence:            string;
    min_recommended_odd:   number;
  };
  kelly: {
    full_kelly:       number;
    fractional_kelly: number;
    fraction_used:    number;
    is_positive_ev:   boolean;
  };
}

export interface SignalsResponse {
  total:   number;
  signals: Signal[];
  meta?:   Record<string, unknown>;
}

// ── Match ─────────────────────────────────────────────────────────────────
export interface Match {
  id:               number;
  match_external_id: number;
  league_id:        number;
  home_team_id:     number;
  away_team_id:     number;
  home_team_name:   string;
  home_player_name: string;
  away_team_name:   string;
  away_player_name: string;
  match_datetime:   string;
  home_score:       number | null;
  away_score:       number | null;
  status?:          string;
}

export interface MatchEvent {
  id:          number;
  match_id:    number;
  minute:      number;
  event_type:  string;
  player_name: string;
  side:        'home' | 'away';
}

export interface PaginatedMatches {
  items: Match[];
  total: number;
  page:  number;
  size:  number;
  pages: number;
}

// ── League / Team ─────────────────────────────────────────────────────────
export interface League {
  id:          number;
  name:        string;
  external_id: number;
}

export interface Team {
  id:   number;
  name: string;
}

// ── WebSocket ─────────────────────────────────────────────────────────────
export interface WSMessage {
  type:    'signal' | 'ping' | 'error';
  payload: Signal | null;
}