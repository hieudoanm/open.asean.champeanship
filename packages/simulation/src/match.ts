import { clamp, createRng, hashString, poisson } from './random.js';
import type { AseanTeam, Scoreline, TeamRatings } from './types.js';

const BASE_GOALS = 1.34;
const MAX_GOALS = 12;
/** Default match-day variance: scales the per-match xG jitter that produces
 * upsets. 0 disables it entirely (pure ratings), ~0.35 is balanced, higher
 * values let weaker sides win more often. */
export const DEFAULT_MATCH_VARIANCE = 0.35;
const VARIANCE_SCALE = 0.9;

/** Ratings are derived from the frozen global FIFA rank and points snapshot,
 * using the same scale as open.fifa.world.cup's engine. */
export const ratingsFor = (team: AseanTeam): TeamRatings => {
  const rankStrength = 96 - ((team.fifaRank - 1) / 210) * 38;
  const pointsStrength = 58 + ((team.totalPoints - 700) / 1320) * 38;
  const overall = clamp(rankStrength * 0.45 + pointsStrength * 0.55, 52, 97);
  const variance = (hashString(team.id) % 9) - 4;
  return {
    overall,
    attack: clamp(overall + variance * 0.7, 48, 99),
    defense: clamp(overall - variance * 0.45, 48, 99),
    goalkeeper: clamp(overall + ((hashString(`${team.id}-gk`) % 7) - 3), 48, 99)
  };
};

export const expectedGoals = (
  attackTeam: AseanTeam,
  defendingTeam: AseanTeam
): number => {
  const attack = ratingsFor(attackTeam);
  const defense = ratingsFor(defendingTeam);
  return clamp(
    BASE_GOALS * Math.exp((attack.attack - defense.defense) / 25),
    0.1,
    5
  );
};

const simulatePenalties = (
  firstGoalkeeper: number,
  secondGoalkeeper: number,
  rng: () => number
): { first: number; second: number } => {
  const firstChance = clamp(
    0.73 + (secondGoalkeeper - firstGoalkeeper) / 400,
    0.66,
    0.8
  );
  const secondChance = clamp(
    0.73 + (firstGoalkeeper - secondGoalkeeper) / 400,
    0.66,
    0.8
  );
  let first = 0;
  let second = 0;
  for (let kick = 0; kick < 5; kick += 1) {
    if (rng() < firstChance) first += 1;
    if (rng() < secondChance) second += 1;
    const remaining = 4 - kick;
    if (first > second + remaining + 1 || second > first + remaining + 1) break;
  }
  while (first === second) {
    if (rng() < firstChance) first += 1;
    if (rng() < secondChance) second += 1;
  }
  return { first, second };
};

/** Penalty shootout between two teams, deterministic for a given seed.
 * Used when a decisive knockout match remains level after extra time. */
export const simulatePenaltyShootout = (
  first: AseanTeam,
  second: AseanTeam,
  seed: string
): { first: number; second: number } =>
  simulatePenalties(
    ratingsFor(first).goalkeeper,
    ratingsFor(second).goalkeeper,
    createRng(`${seed}:pens`)
  );

/** Simulate one football match deterministically. League callers pass
 * `decisive: false` so draws remain draws; cup callers pass `true` and receive
 * extra time and penalties when required. All matches are played at a single
 * neutral host venue. */
export const simulateMatch = (
  first: AseanTeam,
  second: AseanTeam,
  seed: string,
  decisive: boolean,
  variance = DEFAULT_MATCH_VARIANCE
): Scoreline => {
  const rng = createRng(seed);
  // Match-day swing: each side's xG is multiplied by exp(±variance·scale).
  // Drawn before any Poisson sample so the whole scoreline stays
  // deterministic for a given (seed, variance).
  const swing = variance > 0 ? variance * VARIANCE_SCALE : 0;
  const firstJitter = swing === 0 ? 1 : Math.exp((rng() * 2 - 1) * swing);
  const secondJitter = swing === 0 ? 1 : Math.exp((rng() * 2 - 1) * swing);
  const firstExpected = clamp(
    expectedGoals(first, second) * firstJitter,
    0.05,
    6.5
  );
  const secondExpected = clamp(
    expectedGoals(second, first) * secondJitter,
    0.05,
    6.5
  );
  let firstGoals = Math.min(poisson(firstExpected, rng), MAX_GOALS);
  let secondGoals = Math.min(poisson(secondExpected, rng), MAX_GOALS);
  let extraTimeFirstGoals: number | undefined;
  let extraTimeSecondGoals: number | undefined;
  let penaltyFirstGoals: number | undefined;
  let penaltySecondGoals: number | undefined;
  let decidedBy: Scoreline['decidedBy'] = 'REGULATION';

  if (decisive && firstGoals === secondGoals) {
    extraTimeFirstGoals = poisson(firstExpected * 0.34, rng);
    extraTimeSecondGoals = poisson(secondExpected * 0.34, rng);
    firstGoals += extraTimeFirstGoals;
    secondGoals += extraTimeSecondGoals;
    if (firstGoals !== secondGoals) decidedBy = 'EXTRA_TIME';
  }

  if (decisive && firstGoals === secondGoals) {
    const firstRatings = ratingsFor(first);
    const secondRatings = ratingsFor(second);
    const penalties = simulatePenalties(
      firstRatings.goalkeeper,
      secondRatings.goalkeeper,
      rng
    );
    penaltyFirstGoals = penalties.first;
    penaltySecondGoals = penalties.second;
    decidedBy = 'PENALTIES';
  }

  const winnerSide = decisive
    ? penaltyFirstGoals !== undefined && penaltySecondGoals !== undefined
      ? penaltyFirstGoals > penaltySecondGoals
        ? 'FIRST'
        : 'SECOND'
      : firstGoals > secondGoals
        ? 'FIRST'
        : 'SECOND'
    : undefined;

  return {
    firstGoals,
    secondGoals,
    extraTimeFirstGoals,
    extraTimeSecondGoals,
    penaltyFirstGoals,
    penaltySecondGoals,
    expectedGoalsFirst: Number(firstExpected.toFixed(2)),
    expectedGoalsSecond: Number(secondExpected.toFixed(2)),
    winnerSide,
    decidedBy
  };
};
