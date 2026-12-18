import { DEFAULT_MATCH_VARIANCE, simulateMatch } from './match.js';
import { hashString } from './random.js';
import {
  CONFERENCE_TEAMS,
  RANKING_SNAPSHOT_DATE
} from './conference-rankings.js';
import type {
  AseanTeam,
  ConferenceCupMatch,
  ConferenceCupRound,
  ConferenceCupTournament
} from './types.js';

export const CONFERENCE_CUP_TEAM_COUNT = 47;
export const CONFERENCE_CUP_AUTO_SEEDS = 17;
export const CONFERENCE_CUP_QUALIFYING_TEAMS = 30;

const ordered = (teams: readonly AseanTeam[]): AseanTeam[] =>
  [...teams].sort((a, b) => a.fifaRank - b.fifaRank);

const expectTeams = (teams: readonly AseanTeam[]): void => {
  if (teams.length !== CONFERENCE_CUP_TEAM_COUNT) {
    throw new Error(
      `Expected ${CONFERENCE_CUP_TEAM_COUNT} conference teams, received ${teams.length}`
    );
  }
};

export const CONFERENCE_CUP_ROUND_SEQUENCE: readonly ConferenceCupRound[] = [
  'QUALIFYING',
  'ROUND_OF_32',
  'ROUND_OF_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'FINAL'
] as const;

export const CONFERENCE_CUP_ROUND_LABELS: Record<ConferenceCupRound, string> = {
  QUALIFYING: 'Qualifying round',
  ROUND_OF_32: 'Round of 32',
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  FINAL: 'Final'
};

const createMatch = (
  id: string,
  round: ConferenceCupRound,
  matchNumber: number,
  label: string,
  patch: Partial<ConferenceCupMatch> = {}
): ConferenceCupMatch => ({
  id,
  round,
  matchNumber,
  label,
  status: 'SCHEDULED',
  ...patch
});

const emptyRounds = (): Record<ConferenceCupRound, string[]> => ({
  QUALIFYING: [],
  ROUND_OF_32: [],
  ROUND_OF_16: [],
  QUARTER_FINALS: [],
  SEMI_FINALS: [],
  FINAL: []
});

/** Bracket position order for seeds 1–32: position i and i+1 form a
 * round-of-32 tie, and the pairing keeps the top seeds apart until the
 * final (seed 1 vs seed 2). */
const R32_SEED_ORDER = [
  1, 32, 16, 17, 8, 25, 9, 24, 4, 29, 13, 20, 5, 28, 12, 21, 3, 30, 14, 19, 7,
  26, 10, 23, 6, 27, 11, 22, 2, 31, 15, 18
] as const;

/** Seed slot (18–32) filled by each qualifying match winner: qualifying
 * match k pits seeds (17+k) vs (48-k), and its winner takes seed slot
 * 17+k in the round of 32. */
const qualifyingWinnerSeed = (matchNumber: number): number =>
  CONFERENCE_CUP_AUTO_SEEDS + matchNumber;

const r32SlotForSeed = (
  seed: number
): { matchNumber: number; slot: 'first' | 'second' } => {
  const position = R32_SEED_ORDER.indexOf(
    seed as (typeof R32_SEED_ORDER)[number]
  );
  if (position === -1)
    throw new Error(`Seed ${seed} is not in the round of 32`);
  return {
    matchNumber: Math.floor(position / 2) + 1,
    slot: position % 2 === 0 ? 'first' : 'second'
  };
};

type Slot = 'first' | 'second';
interface Advancement {
  target: string;
  slot: Slot;
}

/** Compute where a completed match's winner lands. Knockout ties feed the
 * next round's match ceil(n/2) — odd match numbers take the 'first' slot.
 * Qualifying winners take their seed's round-of-32 slot. */
const advancementFor = (match: ConferenceCupMatch): Advancement | undefined => {
  const nextRound =
    CONFERENCE_CUP_ROUND_SEQUENCE[
      CONFERENCE_CUP_ROUND_SEQUENCE.indexOf(match.round) + 1
    ];
  if (!nextRound) return undefined;
  if (match.round === 'QUALIFYING') {
    const slot = r32SlotForSeed(qualifyingWinnerSeed(match.matchNumber));
    return { target: `afccup-r32-${slot.matchNumber}`, slot: slot.slot };
  }
  if (match.round === 'FINAL') return undefined;
  const targetNumber = Math.ceil(match.matchNumber / 2);
  const slot: Slot = match.matchNumber % 2 === 1 ? 'first' : 'second';
  const prefix =
    nextRound === 'ROUND_OF_32'
      ? 'afccup-r32'
      : nextRound === 'ROUND_OF_16'
        ? 'afccup-r16'
        : nextRound === 'QUARTER_FINALS'
          ? 'afccup-qf'
          : nextRound === 'SEMI_FINALS'
            ? 'afccup-sf'
            : 'afccup-f';
  return { target: `${prefix}-${targetNumber}`, slot };
};

const assignSlot = (
  cup: ConferenceCupTournament,
  advancement: Advancement | undefined,
  teamId: string | undefined
): void => {
  if (!advancement || !teamId) return;
  const target = cup.matches.find((match) => match.id === advancement.target);
  if (!target) return;
  if (advancement.slot === 'first') target.firstTeamId = teamId;
  else target.secondTeamId = teamId;
};

const propagateCup = (
  cup: ConferenceCupTournament
): ConferenceCupTournament => {
  for (const match of cup.matches) {
    if (match.status !== 'COMPLETED' || !match.winnerTeamId) continue;
    assignSlot(cup, advancementFor(match), match.winnerTeamId);
  }
  cup.championTeamId = cup.matches.find(
    (match) => match.id === 'afccup-f-1'
  )?.winnerTeamId;
  cup.currentRound =
    CONFERENCE_CUP_ROUND_SEQUENCE.find((round) =>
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

/** Create the 47-team four-conference single-elimination cup. Seeds 1–17
 * advance directly to the round of 32; seeds 18–47 play 15 qualifying ties
 * (highest vs lowest) whose winners fill seed slots 18–32. Every tie is a
 * single decisive neutral match. */
export const createFourConferenceCup = (
  seed = 'afc-four-conference-cup-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): ConferenceCupTournament => {
  expectTeams(teams);
  const list = ordered(teams);
  const matches: ConferenceCupMatch[] = [];
  const rounds = emptyRounds();
  const add = (match: ConferenceCupMatch): void => {
    matches.push(match);
    rounds[match.round].push(match.id);
  };

  // Qualifying: seeds 18–47, highest vs lowest → winners take seeds 18–32.
  for (let k = 1; k <= CONFERENCE_CUP_QUALIFYING_TEAMS / 2; k += 1) {
    const firstIndex = CONFERENCE_CUP_AUTO_SEEDS + k - 1;
    const secondIndex = CONFERENCE_CUP_TEAM_COUNT - k;
    add(
      createMatch(
        `afccup-q-${k}`,
        'QUALIFYING',
        k,
        `${CONFERENCE_CUP_ROUND_LABELS.QUALIFYING} ${k}`,
        {
          firstTeamId: list[firstIndex].id,
          secondTeamId: list[secondIndex].id,
          firstSource: `Seed ${firstIndex + 1}`,
          secondSource: `Seed ${secondIndex + 1}`
        }
      )
    );
  }

  // Round of 32: bracket positions pair consecutive seeds; seeds 18–32 are
  // filled by qualifying winners (seed s → winner of qualifying match s-17).
  const teamBySeed = (seedNumber: number): AseanTeam => {
    const team = list[seedNumber - 1];
    if (!team) throw new Error(`Missing seed ${seedNumber}`);
    return team;
  };
  for (let i = 0; i < 16; i += 1) {
    const firstSeed = R32_SEED_ORDER[i * 2];
    const secondSeed = R32_SEED_ORDER[i * 2 + 1];
    const firstIsQualifier = firstSeed > CONFERENCE_CUP_AUTO_SEEDS;
    const secondIsQualifier = secondSeed > CONFERENCE_CUP_AUTO_SEEDS;
    add(
      createMatch(
        `afccup-r32-${i + 1}`,
        'ROUND_OF_32',
        i + 1,
        `${CONFERENCE_CUP_ROUND_LABELS.ROUND_OF_32} ${i + 1}`,
        {
          firstTeamId: firstIsQualifier ? undefined : teamBySeed(firstSeed).id,
          secondTeamId: secondIsQualifier
            ? undefined
            : teamBySeed(secondSeed).id,
          firstSource: firstIsQualifier
            ? `Winner qualifying ${firstSeed - CONFERENCE_CUP_AUTO_SEEDS}`
            : `Seed ${firstSeed}`,
          secondSource: secondIsQualifier
            ? `Winner qualifying ${secondSeed - CONFERENCE_CUP_AUTO_SEEDS}`
            : `Seed ${secondSeed}`
        }
      )
    );
  }

  // Round of 16, quarter-finals, semi-finals, final.
  const stageSpecs: {
    round: ConferenceCupRound;
    prefix: string;
    count: number;
    feederRound: ConferenceCupRound;
  }[] = [
    {
      round: 'ROUND_OF_16',
      prefix: 'afccup-r16',
      count: 8,
      feederRound: 'ROUND_OF_32'
    },
    {
      round: 'QUARTER_FINALS',
      prefix: 'afccup-qf',
      count: 4,
      feederRound: 'ROUND_OF_16'
    },
    {
      round: 'SEMI_FINALS',
      prefix: 'afccup-sf',
      count: 2,
      feederRound: 'QUARTER_FINALS'
    }
  ];
  for (const spec of stageSpecs) {
    for (let i = 0; i < spec.count; i += 1) {
      const feederLabel =
        CONFERENCE_CUP_ROUND_LABELS[spec.feederRound].toLowerCase();
      add(
        createMatch(
          `${spec.prefix}-${i + 1}`,
          spec.round,
          i + 1,
          `${CONFERENCE_CUP_ROUND_LABELS[spec.round]} ${i + 1}`,
          {
            firstSource: `Winner ${feederLabel} ${i * 2 + 1}`,
            secondSource: `Winner ${feederLabel} ${i * 2 + 2}`
          }
        )
      );
    }
  }
  add(
    createMatch('afccup-f-1', 'FINAL', 1, CONFERENCE_CUP_ROUND_LABELS.FINAL, {
      firstSource: 'Winner semi-final 1',
      secondSource: 'Winner semi-final 2'
    })
  );

  return propagateCup({
    format: 'CONFERENCE_CUP',
    id: `afc-four-conference-cup-${hashString(seed).toString(36)}`,
    name: 'AFC Four-Conference Championship Cup — Single Elimination',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: list,
    matches,
    rounds,
    status: 'SCHEDULED',
    currentRound: 'QUALIFYING'
  });
};

export const simulateConferenceCupMatch = (
  cup: ConferenceCupTournament,
  matchId: string,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceCupTournament => {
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

export const simulateConferenceCupRound = (
  cup: ConferenceCupTournament,
  round: ConferenceCupRound,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceCupTournament => {
  let next = cup;
  for (const matchId of cup.rounds[round] ?? [])
    next = simulateConferenceCupMatch(next, matchId, variance);
  return next;
};

export const simulateWholeConferenceCup = (
  cup: ConferenceCupTournament,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceCupTournament => {
  let next = cup;
  for (const round of CONFERENCE_CUP_ROUND_SEQUENCE)
    next = simulateConferenceCupRound(next, round, variance);
  return next;
};

export const conferenceCupInfo = (cup: ConferenceCupTournament) => {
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
    currentRoundLabel: CONFERENCE_CUP_ROUND_LABELS[cup.currentRound],
    complete: cup.status === 'COMPLETED',
    championTeamId: cup.championTeamId,
    goals,
    averageGoals: completed > 0 ? goals / completed : 0
  };
};
