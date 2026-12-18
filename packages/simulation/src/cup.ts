import { DEFAULT_MATCH_VARIANCE, simulateMatch } from './match.js';
import { hashString } from './random.js';
import { ASEAN_TEAMS, RANKING_SNAPSHOT_DATE } from './rankings.js';
import type { AseanTeam, CupMatch, CupRound, CupTournament } from './types.js';

export const SINGLE_CUP_ROUND_SEQUENCE: readonly CupRound[] = [
  'PRELIMINARY',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'FINAL'
] as const;

/** Compatibility alias for the original single-elimination format. */
export const CUP_ROUND_SEQUENCE = SINGLE_CUP_ROUND_SEQUENCE;

/** A topological ordering: every round appears after the rounds whose winners
 * or losers it needs, which lets whole-cup simulation proceed in one pass. */
export const DOUBLE_CUP_ROUND_SEQUENCE: readonly CupRound[] = [
  'PRELIMINARY',
  'QUARTER_FINALS',
  'LOSERS_ROUND_1',
  'SEMI_FINALS',
  'LOSERS_ROUND_2',
  'LOSERS_ROUND_3',
  'WINNERS_FINAL',
  'LOSERS_FINAL',
  'GRAND_FINAL',
  'BRACKET_RESET'
] as const;

export const CUP_ROUND_LABELS: Record<CupRound, string> = {
  PRELIMINARY: 'Preliminary round',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  FINAL: 'Final',
  WINNERS_FINAL: 'Winners final',
  LOSERS_ROUND_1: 'Losers round 1',
  LOSERS_ROUND_2: 'Losers round 2',
  LOSERS_ROUND_3: 'Losers round 3',
  LOSERS_FINAL: 'Losers final',
  GRAND_FINAL: 'Grand final',
  BRACKET_RESET: 'Bracket reset'
};

export const cupRoundSequence = (cup: CupTournament): readonly CupRound[] =>
  cup.format === 'DOUBLE_ELIMINATION_CUP'
    ? DOUBLE_CUP_ROUND_SEQUENCE
    : SINGLE_CUP_ROUND_SEQUENCE;

const createMatch = (
  id: string,
  round: CupRound,
  matchNumber: number,
  patch: Partial<CupMatch> = {}
): CupMatch => ({
  id,
  round,
  matchNumber,
  label: `${CUP_ROUND_LABELS[round]} ${matchNumber}`,
  status: 'SCHEDULED',
  ...patch
});

const emptyCupRounds = (): Record<CupRound, string[]> => ({
  PRELIMINARY: [],
  QUARTER_FINALS: [],
  SEMI_FINALS: [],
  FINAL: [],
  WINNERS_FINAL: [],
  LOSERS_ROUND_1: [],
  LOSERS_ROUND_2: [],
  LOSERS_ROUND_3: [],
  LOSERS_FINAL: [],
  GRAND_FINAL: [],
  BRACKET_RESET: []
});

const ordered = (teams: readonly AseanTeam[]): AseanTeam[] =>
  [...teams].sort((a, b) => a.fifaRank - b.fifaRank);

const addPreliminaries = (
  add: (match: CupMatch) => void,
  list: readonly AseanTeam[]
): void => {
  add(
    createMatch('cup-p-1', 'PRELIMINARY', 1, {
      firstTeamId: list[5].id,
      secondTeamId: list[10].id,
      firstSource: 'ASEAN seed 6',
      secondSource: 'ASEAN seed 11'
    })
  );
  add(
    createMatch('cup-p-2', 'PRELIMINARY', 2, {
      firstTeamId: list[6].id,
      secondTeamId: list[9].id,
      firstSource: 'ASEAN seed 7',
      secondSource: 'ASEAN seed 10'
    })
  );
  add(
    createMatch('cup-p-3', 'PRELIMINARY', 3, {
      firstTeamId: list[7].id,
      secondTeamId: list[8].id,
      firstSource: 'ASEAN seed 8',
      secondSource: 'ASEAN seed 9'
    })
  );
};

const addWinnersQuarterFinals = (
  add: (match: CupMatch) => void,
  list: readonly AseanTeam[]
): void => {
  add(
    createMatch('cup-qf-1', 'QUARTER_FINALS', 1, {
      firstTeamId: list[0].id,
      firstSource: 'ASEAN seed 1',
      secondSource: 'Winner preliminary 3'
    })
  );
  add(
    createMatch('cup-qf-2', 'QUARTER_FINALS', 2, {
      firstTeamId: list[3].id,
      secondTeamId: list[4].id,
      firstSource: 'ASEAN seed 4',
      secondSource: 'ASEAN seed 5'
    })
  );
  add(
    createMatch('cup-qf-3', 'QUARTER_FINALS', 3, {
      firstTeamId: list[1].id,
      firstSource: 'ASEAN seed 2',
      secondSource: 'Winner preliminary 2'
    })
  );
  add(
    createMatch('cup-qf-4', 'QUARTER_FINALS', 4, {
      firstTeamId: list[2].id,
      firstSource: 'ASEAN seed 3',
      secondSource: 'Winner preliminary 1'
    })
  );
};

/** Create the original single-elimination ASEAN cup shell. FIFA ranks 1–5
 * within ASEAN receive quarter-final byes; ranks 6–11 play three preliminary
 * ties. Matches are single-leg; every tie is played at one neutral host
 * venue, so ratings alone decide the outcome. */
export const createCup = (
  seed = 'asean-cup-2026',
  teams: readonly AseanTeam[] = ASEAN_TEAMS
): CupTournament => {
  if (teams.length !== 11)
    throw new Error(`Expected 11 ASEAN teams, received ${teams.length}`);
  const list = ordered(teams);
  const matches: Record<string, CupMatch> = {};
  const add = (match: CupMatch): void => {
    matches[match.id] = match;
  };

  addPreliminaries(add, list);
  addWinnersQuarterFinals(add, list);
  add(
    createMatch('cup-sf-1', 'SEMI_FINALS', 1, {
      firstSource: 'Winner quarter-final 1',
      secondSource: 'Winner quarter-final 2'
    })
  );
  add(
    createMatch('cup-sf-2', 'SEMI_FINALS', 2, {
      firstSource: 'Winner quarter-final 3',
      secondSource: 'Winner quarter-final 4'
    })
  );
  add(
    createMatch('cup-f-1', 'FINAL', 1, {
      firstSource: 'Winner semi-final 1',
      secondSource: 'Winner semi-final 2'
    })
  );

  return propagateCup({
    format: 'CUP',
    id: `asean-cup-${hashString(seed).toString(36)}`,
    name: 'ASEAN Championship Cup — Single Elimination',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: list,
    matches,
    rounds: {
      ...emptyCupRounds(),
      PRELIMINARY: ['cup-p-1', 'cup-p-2', 'cup-p-3'],
      QUARTER_FINALS: ['cup-qf-1', 'cup-qf-2', 'cup-qf-3', 'cup-qf-4'],
      SEMI_FINALS: ['cup-sf-1', 'cup-sf-2'],
      FINAL: ['cup-f-1']
    },
    status: 'SCHEDULED',
    currentRound: 'PRELIMINARY'
  });
};

export const createSingleEliminationCup = createCup;

/** Create a true eleven-team double-elimination cup. The three preliminary
 * ties are the first winners-bracket round: their losers are not eliminated,
 * but drop into the losers bracket. A team is eliminated only after its
 * second cup loss. The grand final can require one bracket-reset match. */
export const createDoubleEliminationCup = (
  seed = 'asean-double-cup-2026',
  teams: readonly AseanTeam[] = ASEAN_TEAMS
): CupTournament => {
  if (teams.length !== 11)
    throw new Error(`Expected 11 ASEAN teams, received ${teams.length}`);
  const list = ordered(teams);
  const matches: Record<string, CupMatch> = {};
  const add = (match: CupMatch): void => {
    matches[match.id] = match;
  };

  addPreliminaries(add, list);
  addWinnersQuarterFinals(add, list);
  add(
    createMatch('cup-sf-1', 'SEMI_FINALS', 1, {
      firstSource: 'Winner quarter-final 1',
      secondSource: 'Winner quarter-final 2'
    })
  );
  add(
    createMatch('cup-sf-2', 'SEMI_FINALS', 2, {
      firstSource: 'Winner quarter-final 3',
      secondSource: 'Winner quarter-final 4'
    })
  );
  add(
    createMatch('cup-wf-1', 'WINNERS_FINAL', 1, {
      firstSource: 'Winner semi-final 1',
      secondSource: 'Winner semi-final 2'
    })
  );

  add(
    createMatch('cup-lr1-1', 'LOSERS_ROUND_1', 1, {
      firstSource: 'Loser quarter-final 1',
      secondSource: 'Loser quarter-final 2'
    })
  );
  add(
    createMatch('cup-lr1-2', 'LOSERS_ROUND_1', 2, {
      firstSource: 'Loser quarter-final 3',
      secondSource: 'Loser quarter-final 4'
    })
  );
  add(
    createMatch('cup-lr2-1', 'LOSERS_ROUND_2', 1, {
      firstSource: 'Winner losers round 1 match 1',
      secondSource: 'Loser semi-final 1'
    })
  );
  add(
    createMatch('cup-lr2-2', 'LOSERS_ROUND_2', 2, {
      firstSource: 'Winner losers round 1 match 2',
      secondSource: 'Loser semi-final 2'
    })
  );
  add(
    createMatch('cup-lr3-1', 'LOSERS_ROUND_3', 1, {
      firstSource: 'Winner losers round 2 match 1',
      secondSource: 'Winner losers round 2 match 2'
    })
  );
  add(
    createMatch('cup-lf-1', 'LOSERS_FINAL', 1, {
      firstSource: 'Winner losers round 3',
      secondSource: 'Loser winners final'
    })
  );
  add(
    createMatch('cup-gf-1', 'GRAND_FINAL', 1, {
      firstSource: 'Winner winners final',
      secondSource: 'Winner losers final'
    })
  );
  add(
    createMatch('cup-reset-1', 'BRACKET_RESET', 1, {
      status: 'NOT_REQUIRED',
      firstSource: 'Winners bracket champion',
      secondSource: 'Grand-final winner',
      label: 'Bracket reset 1'
    })
  );

  return propagateCup({
    format: 'DOUBLE_ELIMINATION_CUP',
    id: `asean-double-cup-${hashString(seed).toString(36)}`,
    name: 'ASEAN Championship Cup — Double Elimination',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: list,
    matches,
    rounds: {
      ...emptyCupRounds(),
      PRELIMINARY: ['cup-p-1', 'cup-p-2', 'cup-p-3'],
      QUARTER_FINALS: ['cup-qf-1', 'cup-qf-2', 'cup-qf-3', 'cup-qf-4'],
      SEMI_FINALS: ['cup-sf-1', 'cup-sf-2'],
      WINNERS_FINAL: ['cup-wf-1'],
      LOSERS_ROUND_1: ['cup-lr1-1', 'cup-lr1-2'],
      LOSERS_ROUND_2: ['cup-lr2-1', 'cup-lr2-2'],
      LOSERS_ROUND_3: ['cup-lr3-1'],
      LOSERS_FINAL: ['cup-lf-1'],
      GRAND_FINAL: ['cup-gf-1'],
      BRACKET_RESET: ['cup-reset-1']
    },
    status: 'SCHEDULED',
    currentRound: 'PRELIMINARY'
  });
};

interface SlotAdvancement {
  target: string;
  slot: 'first' | 'second';
}

const SINGLE_ADVANCEMENT: Record<string, SlotAdvancement> = {
  'cup-p-1': { target: 'cup-qf-4', slot: 'second' },
  'cup-p-2': { target: 'cup-qf-3', slot: 'second' },
  'cup-p-3': { target: 'cup-qf-1', slot: 'second' },
  'cup-qf-1': { target: 'cup-sf-1', slot: 'first' },
  'cup-qf-2': { target: 'cup-sf-1', slot: 'second' },
  'cup-qf-3': { target: 'cup-sf-2', slot: 'first' },
  'cup-qf-4': { target: 'cup-sf-2', slot: 'second' },
  'cup-sf-1': { target: 'cup-f-1', slot: 'first' },
  'cup-sf-2': { target: 'cup-f-1', slot: 'second' }
};

const DOUBLE_ADVANCEMENT: Record<
  string,
  { winner?: SlotAdvancement; loser?: SlotAdvancement }
> = {
  'cup-p-1': {
    winner: { target: 'cup-qf-4', slot: 'second' }
  },
  'cup-p-2': {
    winner: { target: 'cup-qf-3', slot: 'second' }
  },
  'cup-p-3': {
    winner: { target: 'cup-qf-1', slot: 'second' }
  },
  'cup-qf-1': {
    winner: { target: 'cup-sf-1', slot: 'first' },
    loser: { target: 'cup-lr1-1', slot: 'first' }
  },
  'cup-qf-2': {
    winner: { target: 'cup-sf-1', slot: 'second' },
    loser: { target: 'cup-lr1-1', slot: 'second' }
  },
  'cup-qf-3': {
    winner: { target: 'cup-sf-2', slot: 'first' },
    loser: { target: 'cup-lr1-2', slot: 'first' }
  },
  'cup-qf-4': {
    winner: { target: 'cup-sf-2', slot: 'second' },
    loser: { target: 'cup-lr1-2', slot: 'second' }
  },
  'cup-sf-1': {
    winner: { target: 'cup-wf-1', slot: 'first' },
    loser: { target: 'cup-lr2-1', slot: 'second' }
  },
  'cup-sf-2': {
    winner: { target: 'cup-wf-1', slot: 'second' },
    loser: { target: 'cup-lr2-2', slot: 'second' }
  },
  'cup-wf-1': {
    winner: { target: 'cup-gf-1', slot: 'first' },
    loser: { target: 'cup-lf-1', slot: 'second' }
  },
  'cup-lr1-1': {
    winner: { target: 'cup-lr2-1', slot: 'first' }
  },
  'cup-lr1-2': {
    winner: { target: 'cup-lr2-2', slot: 'first' }
  },
  'cup-lr2-1': {
    winner: { target: 'cup-lr3-1', slot: 'first' }
  },
  'cup-lr2-2': {
    winner: { target: 'cup-lr3-1', slot: 'second' }
  },
  'cup-lr3-1': {
    winner: { target: 'cup-lf-1', slot: 'first' }
  },
  'cup-lf-1': {
    winner: { target: 'cup-gf-1', slot: 'second' }
  }
};

const assignSlot = (
  cup: CupTournament,
  advancement: SlotAdvancement | undefined,
  teamId: string | undefined
): void => {
  if (!advancement || !teamId) return;
  const target = cup.matches[advancement.target];
  if (!target) return;
  if (advancement.slot === 'first') target.firstTeamId = teamId;
  else target.secondTeamId = teamId;
};

/** Propagate every completed winner and loser through the fixed bracket and
 * refresh current round, status and champion. */
const propagateCup = (cup: CupTournament): CupTournament => {
  if (cup.format === 'DOUBLE_ELIMINATION_CUP') {
    for (const [sourceId, advancement] of Object.entries(DOUBLE_ADVANCEMENT)) {
      const source = cup.matches[sourceId];
      if (!source) continue;
      const loserTeamId =
        source.winnerTeamId && source.firstTeamId && source.secondTeamId
          ? source.winnerTeamId === source.firstTeamId
            ? source.secondTeamId
            : source.firstTeamId
          : undefined;
      assignSlot(cup, advancement.winner, source.winnerTeamId);
      assignSlot(cup, advancement.loser, loserTeamId);
    }

    const winnersFinal = cup.matches['cup-wf-1'];
    const grandFinal = cup.matches['cup-gf-1'];
    const reset = cup.matches['cup-reset-1'];
    if (
      winnersFinal?.winnerTeamId &&
      grandFinal?.status === 'COMPLETED' &&
      grandFinal.winnerTeamId &&
      reset
    ) {
      if (grandFinal.winnerTeamId === winnersFinal.winnerTeamId) {
        if (reset.status !== 'COMPLETED') reset.status = 'NOT_REQUIRED';
      } else if (reset.status !== 'COMPLETED') {
        reset.status = 'SCHEDULED';
        reset.firstTeamId = winnersFinal.winnerTeamId;
        reset.secondTeamId = grandFinal.winnerTeamId;
      }
    }

    if (reset?.status === 'COMPLETED') cup.championTeamId = reset.winnerTeamId;
    else if (
      grandFinal?.status === 'COMPLETED' &&
      grandFinal.winnerTeamId &&
      grandFinal.winnerTeamId === winnersFinal?.winnerTeamId
    ) {
      cup.championTeamId = grandFinal.winnerTeamId;
    } else {
      cup.championTeamId = undefined;
    }
  } else {
    for (const [sourceId, advancement] of Object.entries(SINGLE_ADVANCEMENT)) {
      assignSlot(cup, advancement, cup.matches[sourceId]?.winnerTeamId);
    }
    cup.championTeamId = cup.matches['cup-f-1']?.winnerTeamId;
  }

  const anyCompleted = Object.values(cup.matches).some(
    (match) => match.status === 'COMPLETED'
  );
  cup.currentRound =
    cupRoundSequence(cup).find((round) =>
      (cup.rounds[round] ?? []).some((id) => {
        const status = cup.matches[id]?.status;
        return status !== 'COMPLETED' && status !== 'NOT_REQUIRED';
      })
    ) ?? cupRoundSequence(cup)[cupRoundSequence(cup).length - 1];
  cup.status = cup.championTeamId
    ? 'COMPLETED'
    : anyCompleted
      ? 'IN_PROGRESS'
      : 'SCHEDULED';
  return cup;
};

export const cupMatchReady = (match: CupMatch): boolean =>
  match.status === 'SCHEDULED' &&
  Boolean(match.firstTeamId && match.secondTeamId);

export const simulateCupMatch = (
  cup: CupTournament,
  matchId: string,
  variance = DEFAULT_MATCH_VARIANCE
): CupTournament => {
  const source = cup.matches[matchId];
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
  const match = next.matches[matchId];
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

export const simulateCupRound = (
  cup: CupTournament,
  round: CupRound,
  variance = DEFAULT_MATCH_VARIANCE
): CupTournament => {
  let next = cup;
  for (const matchId of cup.rounds[round] ?? [])
    next = simulateCupMatch(next, matchId, variance);
  return next;
};

export const simulateWholeCup = (
  cup: CupTournament,
  variance = DEFAULT_MATCH_VARIANCE
): CupTournament => {
  let next = cup;
  for (const round of cupRoundSequence(cup))
    next = simulateCupRound(next, round, variance);
  return next;
};

export const cupInfo = (cup: CupTournament) => {
  const matches = Object.values(cup.matches).filter(
    (match) => match.status !== 'NOT_REQUIRED'
  );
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
    currentRoundLabel: CUP_ROUND_LABELS[cup.currentRound],
    complete: cup.status === 'COMPLETED',
    championTeamId: cup.championTeamId,
    goals,
    averageGoals: completed === 0 ? 0 : goals / completed
  };
};
