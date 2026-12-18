export interface AseanTeam {
  id: string;
  fifaTeamId: string;
  name: string;
  countryCode: string;
  confederation: 'AFC';
  fifaRank: number;
  previousRank: number;
  totalPoints: number;
  ratedMatches: number;
  flagUrl: string;
}

export interface TeamRatings {
  overall: number;
  attack: number;
  defense: number;
  goalkeeper: number;
}

export type DecisionType = 'REGULATION' | 'EXTRA_TIME' | 'PENALTIES';

export interface Scoreline {
  firstGoals: number;
  secondGoals: number;
  extraTimeFirstGoals?: number;
  extraTimeSecondGoals?: number;
  penaltyFirstGoals?: number;
  penaltySecondGoals?: number;
  expectedGoalsFirst: number;
  expectedGoalsSecond: number;
  winnerSide?: 'FIRST' | 'SECOND';
  decidedBy: DecisionType;
}

export interface LeagueMatch {
  id: string;
  roundNumber: number;
  matchNumber: number;
  firstTeamId: string;
  secondTeamId: string;
  firstGoals: number | null;
  secondGoals: number | null;
  expectedGoalsFirst?: number;
  expectedGoalsSecond?: number;
}

export interface LeagueRound {
  number: number;
  byeTeamId?: string;
  matches: LeagueMatch[];
}

export interface LeagueTournament {
  format: 'LEAGUE';
  id: string;
  name: string;
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  rounds: LeagueRound[];
}

export interface TieredLeagueTournament {
  format: 'TIERED_LEAGUE';
  id: string;
  name: string;
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  tier1: LeagueTournament;
  tier2: LeagueTournament;
}

/** Top-eight format: FIFA ranks 1–7 auto-qualify; ranks 8–11 play a single
 * round robin playoff and the winner takes the eighth berth. The resulting
 * top eight then play a single round robin final to crown the champion. */
export interface TopEightTournament {
  format: 'TOP_EIGHT';
  id: string;
  name: string;
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  autoQualified: AseanTeam[];
  playoff: LeagueTournament;
  playoffWinnerTeamId?: string;
  final?: LeagueTournament;
  championTeamId?: string;
}

export interface LeagueStanding {
  rank: number;
  teamId: string;
  teamName: string;
  countryCode: string;
  fifaRank: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export type CupRound =
  | 'PRELIMINARY'
  | 'QUARTER_FINALS'
  | 'SEMI_FINALS'
  | 'FINAL'
  | 'WINNERS_FINAL'
  | 'LOSERS_ROUND_1'
  | 'LOSERS_ROUND_2'
  | 'LOSERS_ROUND_3'
  | 'LOSERS_FINAL'
  | 'GRAND_FINAL'
  | 'BRACKET_RESET';

export type CupMatchStatus = 'SCHEDULED' | 'COMPLETED' | 'NOT_REQUIRED';

export interface CupMatch {
  id: string;
  round: CupRound;
  matchNumber: number;
  label: string;
  status: CupMatchStatus;
  firstTeamId?: string;
  secondTeamId?: string;
  firstSource?: string;
  secondSource?: string;
  firstScore?: number;
  secondScore?: number;
  extraTimeFirstScore?: number;
  extraTimeSecondScore?: number;
  penaltyFirstScore?: number;
  penaltySecondScore?: number;
  expectedGoalsFirst?: number;
  expectedGoalsSecond?: number;
  winnerTeamId?: string;
  decidedBy?: DecisionType;
}

export interface CupTournament {
  format: 'CUP' | 'DOUBLE_ELIMINATION_CUP';
  id: string;
  name: string;
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  matches: Record<string, CupMatch>;
  rounds: Record<CupRound, string[]>;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  currentRound: CupRound;
  championTeamId?: string;
}

export interface LeaguePhaseLeg {
  id: string;
  firstTeamId?: string;
  secondTeamId?: string;
  firstGoals: number | null;
  secondGoals: number | null;
  extraTimeFirstGoals?: number;
  extraTimeSecondGoals?: number;
  penaltyFirstGoals?: number;
  penaltySecondGoals?: number;
  expectedGoalsFirst?: number;
  expectedGoalsSecond?: number;
}

export interface LeaguePhaseTie {
  id: string;
  label: string;
  legs: LeaguePhaseLeg[];
  winnerTeamId?: string;
  decidedBy?: DecisionType;
}

/** League-phase format: 11 ASEAN sides plus one invited guest are split into
 * two six-team fixture groups. Teams only play group opponents and one
 * combined table ranks all twelve sides. Positions 1–2 auto-advance to the
 * semi-finals; positions 3–6 contest one-off playoffs for the other two
 * semi-final places. Every playoff, semi-final, and final tie is a single
 * decisive neutral match. */
export interface LeaguePhaseCupTournament {
  format: 'LEAGUE_PHASE_CUP';
  id: string;
  name: string;
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  league: LeagueTournament;
  ties: LeaguePhaseTie[];
  championTeamId?: string;
}

export type EastAsiaCupRound =
  'QUALIFYING' | 'ROUND_OF_16' | 'QUARTER_FINALS' | 'SEMI_FINALS' | 'FINAL';

export interface EastAsiaCupMatch {
  id: string;
  round: EastAsiaCupRound;
  matchNumber: number;
  label: string;
  status: CupMatchStatus;
  firstTeamId?: string;
  secondTeamId?: string;
  firstSource?: string;
  secondSource?: string;
  firstScore?: number;
  secondScore?: number;
  extraTimeFirstScore?: number;
  extraTimeSecondScore?: number;
  penaltyFirstScore?: number;
  penaltySecondScore?: number;
  expectedGoalsFirst?: number;
  expectedGoalsSecond?: number;
  winnerTeamId?: string;
  decidedBy?: DecisionType;
}

/** East Asia + ASEAN cup: 20 teams seeded by combined FIFA rank. Seeds 13–20
 * play four qualifying ties; the winners join seeds 1–12 in a round of 16,
 * then quarter-finals, semi-finals and a neutral final — every tie single-leg
 * and decisive. */
export interface EastAsiaCupTournament {
  format: 'EAST_ASIA_CUP';
  id: string;
  name: string;
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  matches: EastAsiaCupMatch[];
  rounds: Record<EastAsiaCupRound, string[]>;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  currentRound: EastAsiaCupRound;
  championTeamId?: string;
}
