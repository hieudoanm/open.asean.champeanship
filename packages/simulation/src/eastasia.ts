import { DEFAULT_MATCH_VARIANCE, simulateMatch } from './match.js';
import { hashString } from './random.js';
import { createRoundRobinLeague } from './league.js';
import {
  EAST_ASIA_TEAMS,
  RANKING_SNAPSHOT_DATE
} from './east-asia-rankings.js';
import type {
  AseanTeam,
  EastAsiaCupMatch,
  EastAsiaCupRound,
  EastAsiaCupTournament,
  LeagueTournament,
  TieredLeagueTournament
} from './types.js';

export const EAST_ASIA_TEAM_COUNT = 20;

const ordered = (teams: readonly AseanTeam[]): AseanTeam[] =>
  [...teams].sort((a, b) => a.fifaRank - b.fifaRank);

const expectTeams = (teams: readonly AseanTeam[]): void => {
  if (teams.length !== EAST_ASIA_TEAM_COUNT) {
    throw new Error(
      `Expected ${EAST_ASIA_TEAM_COUNT} East Asia + ASEAN teams, received ${teams.length}`
    );
  }
};

/** Single round robin across all 20 teams: 19 rounds, 190 matches, no byes. */
export const createEastAsiaLeague = (
  seed = 'east-asia-league-2026',
  teams: readonly AseanTeam[] = EAST_ASIA_TEAMS
): LeagueTournament => {
  expectTeams(teams);
  return createRoundRobinLeague(
    seed,
    teams,
    'East Asia Championship League — All',
    'east-asia-league',
    'east-asia-league'
  );
};

/** Two single round robins: Elite = top 10 seeds, Challengers = bottom 10. */
export const createEastAsiaTieredLeague = (
  seed = 'east-asia-tiered-league-2026',
  teams: readonly AseanTeam[] = EAST_ASIA_TEAMS
): TieredLeagueTournament => {
  expectTeams(teams);
  const orderedTeams = ordered(teams);
  const tier1 = createRoundRobinLeague(
    `${seed}:tier1`,
    orderedTeams.slice(0, 10),
    'East Asia Championship League — Elite',
    'east-asia-tier-1',
    'east-asia-tier1'
  );
  const tier2 = createRoundRobinLeague(
    `${seed}:tier2`,
    orderedTeams.slice(10),
    'East Asia Championship League — Challenger',
    'east-asia-tier-2',
    'east-asia-tier2'
  );
  return {
    format: 'TIERED_LEAGUE',
    id: `east-asia-tiered-league-${hashString(seed).toString(36)}`,
    name: 'East Asia Championship League — Tiers',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: orderedTeams,
    tier1,
    tier2
  };
};

export const EAST_ASIA_CUP_ROUND_SEQUENCE: readonly EastAsiaCupRound[] = [
  'QUALIFYING',
  'ROUND_OF_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'FINAL'
] as const;

export const EAST_ASIA_CUP_ROUND_LABELS: Record<EastAsiaCupRound, string> = {
  QUALIFYING: 'Qualifying round',
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  FINAL: 'Final'
};

const createMatch = (
  id: string,
  round: EastAsiaCupRound,
  matchNumber: number,
  label: string,
  patch: Partial<EastAsiaCupMatch> = {}
): EastAsiaCupMatch => ({
  id,
  round,
  matchNumber,
  label,
  status: 'SCHEDULED',
  ...patch
});

const emptyRounds = (): Record<EastAsiaCupRound, string[]> => ({
  QUALIFYING: [],
  ROUND_OF_16: [],
  QUARTER_FINALS: [],
  SEMI_FINALS: [],
  FINAL: []
});

type Slot = 'first' | 'second';
interface Advancement {
  target: string;
  slot: Slot;
}

/** matchId -> where its winner lands next. Round-of-16 slots 13–16 are
 * filled by the qualifying winners in seed order (q-1 → slot 13 … q-4 →
 * slot 16), matching the position pairing used in createEastAsiaCup. */
const ADVANCEMENT: Record<string, Advancement> = {
  'ea-q-1': { target: 'ea-r16-4', slot: 'second' },
  'ea-q-2': { target: 'ea-r16-5', slot: 'second' },
  'ea-q-3': { target: 'ea-r16-8', slot: 'second' },
  'ea-q-4': { target: 'ea-r16-1', slot: 'second' },
  'ea-r16-1': { target: 'ea-qf-1', slot: 'first' },
  'ea-r16-2': { target: 'ea-qf-1', slot: 'second' },
  'ea-r16-3': { target: 'ea-qf-2', slot: 'first' },
  'ea-r16-4': { target: 'ea-qf-2', slot: 'second' },
  'ea-r16-5': { target: 'ea-qf-3', slot: 'first' },
  'ea-r16-6': { target: 'ea-qf-3', slot: 'second' },
  'ea-r16-7': { target: 'ea-qf-4', slot: 'first' },
  'ea-r16-8': { target: 'ea-qf-4', slot: 'second' },
  'ea-qf-1': { target: 'ea-sf-1', slot: 'first' },
  'ea-qf-2': { target: 'ea-sf-1', slot: 'second' },
  'ea-qf-3': { target: 'ea-sf-2', slot: 'first' },
  'ea-qf-4': { target: 'ea-sf-2', slot: 'second' },
  'ea-sf-1': { target: 'ea-f-1', slot: 'first' },
  'ea-sf-2': { target: 'ea-f-1', slot: 'second' }
};

const assignSlot = (
  cup: EastAsiaCupTournament,
  advancement: Advancement | undefined,
  teamId: string | undefined
): void => {
  if (!advancement || !teamId) return;
  const target = cup.matches.find((match) => match.id === advancement.target);
  if (!target) return;
  if (advancement.slot === 'first') target.firstTeamId = teamId;
  else target.secondTeamId = teamId;
};

const propagateCup = (cup: EastAsiaCupTournament): EastAsiaCupTournament => {
  for (const match of cup.matches) {
    if (match.status !== 'COMPLETED' || !match.winnerTeamId) continue;
    assignSlot(cup, ADVANCEMENT[match.id], match.winnerTeamId);
  }
  cup.championTeamId = cup.matches.find(
    (match) => match.id === 'ea-f-1'
  )?.winnerTeamId;
  cup.currentRound =
    EAST_ASIA_CUP_ROUND_SEQUENCE.find((round) =>
      (cup.rounds[round] ?? []).some((id) => {
        const status = cup.matches.find((match) => match.id === id)?.status;
        return status !== 'COMPLETED';
      })
    ) ?? 'FINAL';
  cup.status = cup.championTeamId
    ? 'COMPLETED'
    : cup.matches.some((match) => match.status === 'COMPLETED')
      ? 'IN_PROGRESS'
      : 'SCHEDULED';
  return cup;
};

/** Create the 20-team East Asia + ASEAN single-elimination cup. Seeds 13–20
 * play four qualifying ties (13v20, 14v19, 15v18, 16v17); the winners fill
 * the last four round-of-16 slots behind seeds 1–12. Every tie is a single
 * decisive neutral match. */
export const createEastAsiaCup = (
  seed = 'east-asia-cup-2026',
  teams: readonly AseanTeam[] = EAST_ASIA_TEAMS
): EastAsiaCupTournament => {
  expectTeams(teams);
  const list = ordered(teams);
  const matches: EastAsiaCupMatch[] = [];
  const rounds = emptyRounds();
  const add = (match: EastAsiaCupMatch): void => {
    matches.push(match);
    rounds[match.round].push(match.id);
  };

  // Qualifying: seeds 13–20, highest vs lowest.
  const qualifyingPairs: [number, number][] = [
    [12, 19],
    [13, 18],
    [14, 17],
    [15, 16]
  ];
  qualifyingPairs.forEach(([firstIndex, secondIndex], index) => {
    add(
      createMatch(
        `ea-q-${index + 1}`,
        'QUALIFYING',
        index + 1,
        `${EAST_ASIA_CUP_ROUND_LABELS.QUALIFYING} ${index + 1}`,
        {
          firstTeamId: list[firstIndex].id,
          secondTeamId: list[secondIndex].id,
          firstSource: `Seed ${firstIndex + 1}`,
          secondSource: `Seed ${secondIndex + 1}`
        }
      )
    );
  });

  // Round of 16: seeds 1–12 plus the four qualifying winners in slots
  // 13–16. Position pairing (1-indexed): (1,16) (8,9) (5,12) (4,13)
  // (3,14) (6,11) (7,10) (2,15); a 'qN' entry resolves to qualifying match N.
  const r16Pairs: [
    number | `q${1 | 2 | 3 | 4}`,
    number | `q${1 | 2 | 3 | 4}`
  ][] = [
    [0, 'q4'],
    [7, 8],
    [4, 11],
    [3, 'q1'],
    [2, 'q2'],
    [5, 10],
    [6, 9],
    [1, 'q3']
  ];
  r16Pairs.forEach(([first, second], index) => {
    const resolve = (
      value: number | `q${1 | 2 | 3 | 4}`
    ): { teamId?: string; source: string } => {
      if (typeof value === 'number') {
        return { teamId: list[value].id, source: `Seed ${value + 1}` };
      }
      return { source: `Winner qualifying ${value.slice(1)}` };
    };
    const firstSide = resolve(first);
    const secondSide = resolve(second);
    add(
      createMatch(
        `ea-r16-${index + 1}`,
        'ROUND_OF_16',
        index + 1,
        `${EAST_ASIA_CUP_ROUND_LABELS.ROUND_OF_16} ${index + 1}`,
        {
          firstTeamId: firstSide.teamId,
          secondTeamId: secondSide.teamId,
          firstSource: firstSide.source,
          secondSource: secondSide.source
        }
      )
    );
  });

  // Quarter-finals, semi-finals, final.
  const qfPairs: [string, string][] = [
    ['ea-r16-1', 'ea-r16-2'],
    ['ea-r16-3', 'ea-r16-4'],
    ['ea-r16-5', 'ea-r16-6'],
    ['ea-r16-7', 'ea-r16-8']
  ];
  qfPairs.forEach(([firstSource, secondSource], index) => {
    add(
      createMatch(
        `ea-qf-${index + 1}`,
        'QUARTER_FINALS',
        index + 1,
        `${EAST_ASIA_CUP_ROUND_LABELS.QUARTER_FINALS} ${index + 1}`,
        {
          firstSource: `Winner round of 16 ${firstSource.slice(-1)}`,
          secondSource: `Winner round of 16 ${secondSource.slice(-1)}`
        }
      )
    );
  });
  const sfPairs: [string, string][] = [
    ['ea-qf-1', 'ea-qf-2'],
    ['ea-qf-3', 'ea-qf-4']
  ];
  sfPairs.forEach(([firstSource, secondSource], index) => {
    add(
      createMatch(
        `ea-sf-${index + 1}`,
        'SEMI_FINALS',
        index + 1,
        `${EAST_ASIA_CUP_ROUND_LABELS.SEMI_FINALS} ${index + 1}`,
        {
          firstSource: `Winner quarter-final ${firstSource.slice(-1)}`,
          secondSource: `Winner quarter-final ${secondSource.slice(-1)}`
        }
      )
    );
  });
  add(
    createMatch('ea-f-1', 'FINAL', 1, EAST_ASIA_CUP_ROUND_LABELS.FINAL, {
      firstSource: 'Winner semi-final 1',
      secondSource: 'Winner semi-final 2'
    })
  );

  return propagateCup({
    format: 'EAST_ASIA_CUP',
    id: `east-asia-cup-${hashString(seed).toString(36)}`,
    name: 'East Asia Championship Cup — Single Elimination',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: list,
    matches,
    rounds,
    status: 'SCHEDULED',
    currentRound: 'QUALIFYING'
  });
};

export const simulateEastAsiaCupMatch = (
  cup: EastAsiaCupTournament,
  matchId: string,
  variance = DEFAULT_MATCH_VARIANCE
): EastAsiaCupTournament => {
  const source = cup.matches.find((match) => match.id === matchId);
  if (!source) throw new Error(`Unknown cup match ${matchId}`);
  if (source.status !== 'SCHEDULED') return cup;
  if (!source.firstTeamId || !source.secondTeamId) return cup;
  const first = cup.teams.find((team) => team.id === source.firstTeamId);
  const second = cup.teams.find((team) => team.id === source.secondTeamId);
  if (!first || !second)
    throw new Error('Cup match references an unknown team');

  const score = simulateMatch(
    first,
    second,
    `${cup.seed}:${matchId}`,
    true,
    variance
  );
  const next = structuredClone(cup);
  const match = next.matches.find((entry) => entry.id === matchId);
  if (!match) return cup;
  match.status = 'COMPLETED';
  match.firstScore = score.firstGoals;
  match.secondScore = score.secondGoals;
  match.extraTimeFirstScore = score.extraTimeFirstGoals;
  match.extraTimeSecondScore = score.extraTimeSecondGoals;
  match.penaltyFirstScore = score.penaltyFirstGoals;
  match.penaltySecondScore = score.penaltySecondGoals;
  match.expectedGoalsFirst = score.expectedGoalsFirst;
  match.expectedGoalsSecond = score.expectedGoalsSecond;
  match.decidedBy = score.decidedBy;
  match.winnerTeamId =
    score.winnerSide === 'FIRST' ? source.firstTeamId : source.secondTeamId;
  return propagateCup(next);
};

export const simulateEastAsiaCupRound = (
  cup: EastAsiaCupTournament,
  round: EastAsiaCupRound,
  variance = DEFAULT_MATCH_VARIANCE
): EastAsiaCupTournament => {
  let next = cup;
  for (const matchId of cup.rounds[round] ?? [])
    next = simulateEastAsiaCupMatch(next, matchId, variance);
  return next;
};

export const simulateWholeEastAsiaCup = (
  cup: EastAsiaCupTournament,
  variance = DEFAULT_MATCH_VARIANCE
): EastAsiaCupTournament => {
  let next = cup;
  for (const round of EAST_ASIA_CUP_ROUND_SEQUENCE)
    next = simulateEastAsiaCupRound(next, round, variance);
  return next;
};

export const eastAsiaCupInfo = (cup: EastAsiaCupTournament) => {
  const matches = cup.matches;
  const completed = matches.filter(
    (match) => match.status === 'COMPLETED'
  ).length;
  const goals = matches.reduce(
    (total, match) =>
      total + (match.firstScore ?? 0) + (match.secondScore ?? 0),
    0
  );
  return {
    matchesPlayed: completed,
    matchesTotal: matches.length,
    currentRound: cup.currentRound,
    currentRoundLabel: EAST_ASIA_CUP_ROUND_LABELS[cup.currentRound],
    complete: cup.status === 'COMPLETED',
    championTeamId: cup.championTeamId,
    goals,
    averageGoals: completed === 0 ? 0 : goals / completed
  };
};
