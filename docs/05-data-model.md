# 05 — Data Model

All types live in `packages/simulation/src/types.ts`.

## `AseanTeam`

```ts
interface AseanTeam {
  id: string; // 'fifa-<fifaTeamId>'
  fifaTeamId: string;
  name: string; // 'Thailand'
  countryCode: string; // 'THA'
  confederation: 'AFC';
  fifaRank: number; // 1..211 global rank (ASEAN teams span ~90–210)
  previousRank: number;
  totalPoints: number; // FIFA rating points
  ratedMatches: number;
  flagUrl: string;
}
```

## `Scoreline` (match result)

```ts
interface Scoreline {
  firstGoals: number;
  secondGoals: number;
  extraTimeFirstGoals?: number; // cup only, when level after 90'
  extraTimeSecondGoals?: number;
  penaltyFirstGoals?: number; // cup only, when level after ET
  penaltySecondGoals?: number;
  expectedGoalsFirst: number; // xG (2dp)
  expectedGoalsSecond: number;
  winnerSide?: 'FIRST' | 'SECOND'; // decisive matches only
  decidedBy: 'REGULATION' | 'EXTRA_TIME' | 'PENALTIES';
}
```

## League

```ts
interface LeagueTournament {
  format: 'LEAGUE';
  id: string; // 'asean-league-<hash36(seed)>'
  name: string; // 'ASEAN Championship League — All'
  seed: string;
  rankingSnapshotDate: string; // '2026-11-18'
  teams: AseanTeam[]; // rank-sorted
  rounds: LeagueRound[]; // 11 rounds
}

interface LeagueRound {
  number: number; // 1..11
  byeTeamId?: string; // one per round (odd count)
  matches: LeagueMatch[]; // 5 per round
}

interface LeagueMatch {
  id: string; // 'league-r<n>-m<m>'
  roundNumber: number;
  matchNumber: number;
  firstTeamId: string;
  secondTeamId: string;
  firstGoals: number | null; // null = unplayed
  secondGoals: number | null;
  expectedGoalsFirst?: number;
  expectedGoalsSecond?: number;
}
```

## Tiered league

```ts
interface TieredLeagueTournament {
  format: 'TIERED_LEAGUE';
  id: string;
  name: string; // 'ASEAN Championship League — Tiers'
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[]; // all 11, rank-sorted
  tier1: LeagueTournament; // ranks 1–6, double RR: 10 rounds × 3 matches
  tier2: LeagueTournament; // ranks 7–11, double RR: 10 rounds × 2 matches + bye
}
```

## Top eight

```ts
interface TopEightTournament {
  format: 'TOP_EIGHT';
  teams: AseanTeam[]; // all 11, rank-sorted
  autoQualified: AseanTeam[]; // ranks 1–7
  playoff: LeagueTournament; // ranks 8–11, single RR: 3 rounds, 6 matches
  playoffWinnerTeamId?: string; // eighth qualifier once complete
  final?: LeagueTournament; // top-8 single RR built once playoff completes
  championTeamId?: string; // final winner
}
```

## League-phase cup

```ts
interface LeaguePhaseLeg {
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

interface LeaguePhaseTie {
  id: string; // 'sf-1' | 'sf-2' | 'final'
  label: string;
  legs: LeaguePhaseLeg[]; // 2 for semis, 1 for the final
  winnerTeamId?: string;
  decidedBy?: 'REGULATION' | 'EXTRA_TIME' | 'PENALTIES';
}

interface LeaguePhaseCupTournament {
  format: 'LEAGUE_PHASE_CUP';
  teams: AseanTeam[]; // 11 ASEAN + Australia (rank 27) as 12th seed
  league: LeagueTournament; // 12 teams, 5 rounds, 30 intra-group matches
  ties: LeaguePhaseTie[]; // playoffs (3v6, 4v5), semis, final
  championTeamId?: string;
}
```

## Cup

```ts
interface CupTournament {
  format: 'CUP';
  id: string;
  name: string; // 'ASEAN Championship Cup'
  seed: string;
  rankingSnapshotDate: string;
  teams: AseanTeam[];
  matches: Record<string, CupMatch>; // keyed by match id
  rounds: Record<CupRound, string[]>; // PRELIMINARY|QF|SF|FINAL → match ids
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  currentRound: CupRound;
  championTeamId?: string;
}

interface CupMatch {
  id: string; // 'cup-p-1', 'cup-qf-1', 'cup-sf-1', 'cup-f-1', ...
  round: CupRound;
  matchNumber: number;
  label: string; // 'Quarter-finals 2'
  status: 'SCHEDULED' | 'COMPLETED';
  firstTeamId?: string; // bracket slot (seed or propagated winner)
  secondTeamId?: string;
  firstSource?: string; // 'ASEAN seed 4', 'Winner preliminary 3', ...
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
```

## Standings

```ts
interface LeagueStanding {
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
  points: number; // 3/1/0
}
```

Sort order: points → GD → GF → better FIFA rank → name (fully
deterministic).

## East Asia cup

```ts
interface EastAsiaCupTournament {
  format: 'EAST_ASIA_CUP';
  teams: AseanTeam[]; // 20 teams (11 ASEAN + 9 East Asian)
  matches: EastAsiaCupMatch[]; // QUALIFYING → R16 → QF → SF → F
  championTeamId?: string;
}
```

East Asia league and tiered formats reuse `LeagueTournament` /
`TieredLeagueTournament` over the 20-team pool.

## Conference championship

```ts
type ConferenceLayout = 'EAST_WEST' | 'EAST_WEST_SOUTH_CENTRAL';
type ConferenceStage =
  | 'PLAYOFF'
  | 'ROUND_OF_16'
  | 'QUARTER_FINALS'
  | 'SEMI_FINALS'
  | 'CONFERENCE_FINAL'
  | 'CHAMPIONSHIP_SEMI_FINAL'
  | 'FINAL';

interface ConferenceTournament {
  format: 'CONFERENCE_TOURNAMENT';
  layout: ConferenceLayout;
  teams: AseanTeam[]; // 47 AFC member associations
  conferences: ConferenceLeague[]; // each wraps a LeagueTournament
  matches: ConferenceMatch[];
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  championTeamId?: string;
}

interface ConferenceMatch {
  id: string;
  conferenceId?: string; // set for conference-scoped stages
  stage: ConferenceStage;
  // slots, scores, ET/pens, winnerTeamId, decidedBy — same shape as CupMatch
  firstQualifier?: LeagueQualifier; // structured league-standing reference
  secondQualifier?: LeagueQualifier;
  winnerTarget?: { matchId: string; slot: 'first' | 'second' };
}

interface LeagueQualifier {
  conferenceId: string;
  divisionId: DivisionId;
  position: number;
}
```

## Divisional championship

```ts
type DivisionId = 'A' | 'B' | 'C' | 'D';

interface DivisionalTournament {
  format: 'DIVISIONAL_CONFERENCE_TOURNAMENT';
  teams: AseanTeam[]; // 47 AFC member associations
  conferences: DivisionalConference[]; // each holds DivisionLeague[]
  matches: ConferenceMatch[];
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  championTeamId?: string;
}

interface DivisionalConference {
  id: string;
  label: string;
  divisions: DivisionLeague[]; // { id: DivisionId; label; league }
}
```

Division membership is fixed for the season — promotion/relegation are
reported as outcomes (top-N markers) and never move teams mid-tournament.

## Persistence

Tournaments serialize to plain JSON (all fields JSON-safe) and persist in
`localStorage` under per-format keys (`asean-*`, `east-asia-*`, `afc-*`).

Import/export uses the same JSON via file download/upload.
