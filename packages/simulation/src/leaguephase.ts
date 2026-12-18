import { DEFAULT_MATCH_VARIANCE, simulateMatch } from './match.js';
import { hashString } from './random.js';
import { ASEAN_TEAMS, RANKING_SNAPSHOT_DATE } from './rankings.js';
import {
  createRoundRobinLeague,
  leagueInfo,
  leagueStandings,
  roundRobinSchedule,
  simulateLeagueRound,
  simulateWholeLeague
} from './league.js';
import type {
  AseanTeam,
  LeaguePhaseCupTournament,
  LeaguePhaseLeg,
  LeaguePhaseTie,
  LeagueTournament
} from './types.js';

/** The invited guest side: Australia (AFC, strongest non-ASEAN association),
 * taking the 12th and last seed in the league phase. */
export const LEAGUE_PHASE_INVITEE: AseanTeam = {
  id: 'fifa-43976',
  fifaTeamId: '43976',
  name: 'Australia',
  countryCode: 'AUS',
  confederation: 'AFC',
  fifaRank: 27,
  previousRank: 27,
  totalPoints: 1576.9,
  ratedMatches: 63,
  flagUrl: 'https://api.fifa.com/api/v3/picture/flags-sq-2/AUS'
};

export const LEAGUE_PHASE_TEAMS = 12;
export const LEAGUE_PHASE_GROUP_SIZE = 6;
export const LEAGUE_PHASE_AUTO_ADVANCE = 2;
export const LEAGUE_PHASE_QUALIFIERS = 6;

/** Split the ordered field by odd/even seeds: Group A receives ranks 1, 3,
 * 5, 7, 9 and 11; Group B receives ranks 2, 4, 6, 8, 10 and 12. Teams only
 * play inside their fixture group, but all twelve share one league table. */
export const leaguePhaseGroups = (
  teams: readonly AseanTeam[]
): { id: string; label: string; teams: AseanTeam[] }[] => {
  const ordered = [...teams].sort((a, b) => a.fifaRank - b.fifaRank);
  return [
    {
      id: 'group-a',
      label: 'Group A',
      teams: ordered.filter((_, index) => index % 2 === 0)
    },
    {
      id: 'group-b',
      label: 'Group B',
      teams: ordered.filter((_, index) => index % 2 === 1)
    }
  ];
};

const emptyLeg = (id: string): LeaguePhaseLeg => ({
  id,
  firstGoals: null,
  secondGoals: null
});

const emptyTie = (id: string, label: string, legs: number): LeaguePhaseTie => ({
  id,
  label,
  legs: Array.from({ length: legs }, (_, index) =>
    emptyLeg(`${id}-l${index + 1}`)
  )
});

/** Championship-style league-phase cup: 11 ASEAN teams plus one invited
 * guest are split by odd/even seeds into two six-team fixture groups. Teams
 * only play their five group opponents (30 league matches total), while one
 * combined table ranks all twelve sides. The top two auto-advance to the
 * semi-finals; ranks 3–6 play one-off qualifying playoffs for the other two
 * semi-final places. Every playoff, semi-final, and final tie is a single
 * decisive neutral match. */
export const createLeaguePhaseCup = (
  seed = 'asean-league-phase-cup-2026',
  teams: readonly AseanTeam[] = ASEAN_TEAMS
): LeaguePhaseCupTournament => {
  if (teams.length !== ASEAN_TEAMS.length) {
    throw new Error(
      `Expected ${ASEAN_TEAMS.length} ASEAN teams, received ${teams.length}`
    );
  }
  const field = [...teams, LEAGUE_PHASE_INVITEE].sort(
    (a, b) => a.fifaRank - b.fifaRank
  );
  const groups = leaguePhaseGroups(field);
  const positions = new Map(field.map((team, index) => [team.id, index]));
  const groupSchedule = roundRobinSchedule(LEAGUE_PHASE_GROUP_SIZE);
  const schedule = groupSchedule.map((round) => ({
    bye: null,
    matches: groups.flatMap((group) =>
      round.matches.map(([firstIndex, secondIndex]): [number, number] => [
        positions.get(group.teams[firstIndex].id) as number,
        positions.get(group.teams[secondIndex].id) as number
      ])
    )
  }));
  const league = createRoundRobinLeague(
    `${seed}:league`,
    field,
    'ASEAN Championship — League Phase',
    'asean-league-phase',
    'lp',
    schedule
  );

  return {
    format: 'LEAGUE_PHASE_CUP',
    id: `asean-league-phase-cup-${hashString(seed).toString(36)}`,
    name: 'ASEAN Championship Cup — League Phase',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: field,
    league,
    ties: [
      emptyTie('playoff-1', 'Playoff 1 · 3v6', 1),
      emptyTie('playoff-2', 'Playoff 2 · 4v5', 1),
      emptyTie('sf-1', 'Semi-final 1', 1),
      emptyTie('sf-2', 'Semi-final 2', 1),
      emptyTie('final', 'Final', 1)
    ],
    championTeamId: undefined
  };
};

const legPlayed = (leg: LeaguePhaseLeg): boolean => leg.firstGoals !== null;

/** Resolve one single-leg tie. Fill empty team slots is the caller's job;
 * playoff, semi-final, and final matches are all decisive. */
const resolveTie = (
  cup: LeaguePhaseCupTournament,
  tie: LeaguePhaseTie
): void => {
  if (tie.winnerTeamId) return;
  const leg = tie.legs[0];
  if (!leg || !legPlayed(leg) || !leg.firstTeamId || !leg.secondTeamId) return;
  const hasPens =
    leg.penaltyFirstGoals !== undefined && leg.penaltySecondGoals !== undefined;
  const pens = hasPens
    ? (leg.penaltyFirstGoals ?? 0) > (leg.penaltySecondGoals ?? 0)
    : undefined;
  tie.decidedBy = hasPens
    ? 'PENALTIES'
    : leg.extraTimeFirstGoals !== undefined
      ? 'EXTRA_TIME'
      : 'REGULATION';
  tie.winnerTeamId = pens
    ? pens
      ? leg.firstTeamId
      : leg.secondTeamId
    : (leg.firstGoals ?? 0) > (leg.secondGoals ?? 0)
      ? leg.firstTeamId
      : leg.secondTeamId;
  if (tie.id === 'final') cup.championTeamId = tie.winnerTeamId;
};

const fillTie = (
  tie: LeaguePhaseTie,
  firstTeamId?: string,
  secondTeamId?: string
): void => {
  for (const leg of tie.legs) {
    if (firstTeamId && !leg.firstTeamId) leg.firstTeamId = firstTeamId;
    if (secondTeamId && !leg.secondTeamId) leg.secondTeamId = secondTeamId;
  }
};

/** Fill bracket slots and resolve completed ties. Called after every state
 * change so callers never handle propagation themselves. */
const advance = (cup: LeaguePhaseCupTournament): LeaguePhaseCupTournament => {
  const next = structuredClone(cup);
  const ties = new Map(next.ties.map((tie) => [tie.id, tie]));
  const playoff1 = ties.get('playoff-1');
  const playoff2 = ties.get('playoff-2');
  const semi1 = ties.get('sf-1');
  const semi2 = ties.get('sf-2');
  const final = ties.get('final');
  if (!playoff1 || !playoff2 || !semi1 || !semi2 || !final) return next;

  if (leagueInfo(next.league).complete) {
    const qualifiers = leagueStandings(next.league)
      .slice(0, LEAGUE_PHASE_QUALIFIERS)
      .map((row) => row.teamId);
    const [first, second, third, fourth, fifth, sixth] = qualifiers;

    fillTie(playoff1, third, sixth);
    fillTie(playoff2, fourth, fifth);
    resolveTie(next, playoff1);
    resolveTie(next, playoff2);

    fillTie(semi1, first, playoff2.winnerTeamId);
    fillTie(semi2, second, playoff1.winnerTeamId);
    resolveTie(next, semi1);
    resolveTie(next, semi2);

    fillTie(final, semi1.winnerTeamId, semi2.winnerTeamId);
    resolveTie(next, final);
  }

  return next;
};

export const simulateLeaguePhaseMatch = (
  cup: LeaguePhaseCupTournament,
  roundIndex: number,
  matchIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): LeaguePhaseCupTournament =>
  advance({
    ...cup,
    league: simulateLeagueRoundForMatch(
      cup.league,
      roundIndex,
      matchIndex,
      variance
    )
  });

// simulateLeagueMatch is imported lazily to keep the public surface small.
import { simulateLeagueMatch } from './league.js';
const simulateLeagueRoundForMatch = (
  league: LeagueTournament,
  roundIndex: number,
  matchIndex: number,
  variance: number
): LeagueTournament =>
  simulateLeagueMatch(league, roundIndex, matchIndex, variance);

export const simulateLeaguePhaseRound = (
  cup: LeaguePhaseCupTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): LeaguePhaseCupTournament =>
  advance({
    ...cup,
    league: simulateLeagueRound(cup.league, roundIndex, variance)
  });

export const simulateWholeLeaguePhase = (
  cup: LeaguePhaseCupTournament,
  variance = DEFAULT_MATCH_VARIANCE
): LeaguePhaseCupTournament =>
  advance({
    ...cup,
    league: simulateWholeLeague(cup.league, variance)
  });

export const simulateLeaguePhaseLeg = (
  cup: LeaguePhaseCupTournament,
  tieId: string,
  legIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): LeaguePhaseCupTournament => {
  const tie = cup.ties.find((entry) => entry.id === tieId);
  const leg = tie?.legs[legIndex];
  if (!tie || !leg || leg.firstGoals !== null) return cup;
  if (!leg.firstTeamId || !leg.secondTeamId) return cup;
  const first = cup.teams.find((team) => team.id === leg.firstTeamId);
  const second = cup.teams.find((team) => team.id === leg.secondTeamId);
  if (!first || !second) return cup;

  // Every league-phase knockout match is single-legged and decisive.
  const score = simulateMatch(
    first,
    second,
    `${cup.seed}:${leg.id}`,
    tie.legs.length === 1,
    variance
  );
  const next = structuredClone(cup);
  const target = next.ties.find((entry) => entry.id === tieId)?.legs[legIndex];
  if (!target) return cup;
  target.firstGoals = score.firstGoals;
  target.secondGoals = score.secondGoals;
  target.extraTimeFirstGoals = score.extraTimeFirstGoals;
  target.extraTimeSecondGoals = score.extraTimeSecondGoals;
  target.penaltyFirstGoals = score.penaltyFirstGoals;
  target.penaltySecondGoals = score.penaltySecondGoals;
  target.expectedGoalsFirst = score.expectedGoalsFirst;
  target.expectedGoalsSecond = score.expectedGoalsSecond;
  return advance(next);
};

export const simulateLeaguePhaseTie = (
  cup: LeaguePhaseCupTournament,
  tieId: string,
  variance = DEFAULT_MATCH_VARIANCE
): LeaguePhaseCupTournament => {
  let next = cup;
  const tie = cup.ties.find((entry) => entry.id === tieId);
  for (let legIndex = 0; legIndex < (tie?.legs.length ?? 0); legIndex += 1) {
    next = simulateLeaguePhaseLeg(next, tieId, legIndex, variance);
  }
  return next;
};

/** Convenience mirroring the top-eight format's whole-stage helpers: simulate
 * every remaining playoff, semi-final, and final leg in bracket order. */
export const simulateEntireLeaguePhaseKnockout = (
  cup: LeaguePhaseCupTournament,
  variance = DEFAULT_MATCH_VARIANCE
): LeaguePhaseCupTournament => {
  let next = cup;
  for (const tieId of ['playoff-1', 'playoff-2', 'sf-1', 'sf-2', 'final']) {
    next = simulateLeaguePhaseTie(next, tieId, variance);
  }
  return next;
};

export const leaguePhaseCupInfo = (cup: LeaguePhaseCupTournament) => {
  const league = leagueInfo(cup.league);
  const legs = cup.ties.flatMap((tie) => tie.legs);
  const playedLegs = legs.filter(legPlayed).length;
  const decidedTies = cup.ties.filter((tie) => tie.winnerTeamId).length;
  const knockoutStarted = Boolean(cup.ties[0]?.legs[0]?.firstTeamId);
  return {
    league,
    legsPlayed: playedLegs,
    legsTotal: legs.length,
    tiesDecided: decidedTies,
    tiesTotal: cup.ties.length,
    knockoutStarted,
    complete: Boolean(cup.championTeamId),
    championTeamId: cup.championTeamId
  };
};
