import { DEFAULT_MATCH_VARIANCE, simulateMatch } from './match.js';
import { hashString } from './random.js';
import { ASEAN_TEAMS, RANKING_SNAPSHOT_DATE } from './rankings.js';
import type {
  AseanTeam,
  LeagueRound,
  LeagueStanding,
  LeagueTournament,
  TieredLeagueTournament
} from './types.js';

export const ASEAN_LEAGUE_TEAMS = 11;
export const ASEAN_LEAGUE_ROUNDS = 11;
export const ASEAN_LEAGUE_MATCHES = 55;

const orientations = (
  count: number,
  first: number,
  second: number
): [number, number] => {
  const low = Math.min(first, second);
  const high = Math.max(first, second);
  const distance = (high - low) % count;
  if (count % 2 === 1) {
    return distance >= 1 && distance <= Math.floor(count / 2)
      ? [low, high]
      : [high, low];
  }
  if (distance < count / 2) return [low, high];
  if (distance > count / 2) return [high, low];
  return (low + high) % 2 === 0 ? [low, high] : [high, low];
};

export const roundRobinSchedule = (
  count: number
): { matches: [number, number][]; bye: number | null }[] => {
  if (count < 2) throw new Error('Round robin requires at least two teams');
  const slots = count % 2 === 0 ? count : count + 1;
  const ring = Array.from({ length: slots - 1 }, (_, index) => index + 1);
  const rounds: { matches: [number, number][]; bye: number | null }[] = [];

  for (let round = 0; round < slots - 1; round += 1) {
    const left = [0, ...ring.slice(0, (slots - 2) / 2)];
    const right = [...ring.slice((slots - 2) / 2)].reverse();
    const matches: [number, number][] = [];
    let bye: number | null = null;

    for (let index = 0; index < left.length; index += 1) {
      const first = left[index];
      const second = right[index];
      if (first >= count || second >= count) {
        bye = first >= count ? second : first;
        continue;
      }
      matches.push(orientations(count, first, second));
    }

    rounds.push({ matches, bye });
    ring.unshift(ring.pop() as number);
  }

  return rounds;
};

/** Double round robin: the single-RR fixture list followed by the mirrored
 * second leg (reversed round order, swapped sides). */
export const doubleRoundRobinSchedule = (
  count: number
): { matches: [number, number][]; bye: number | null }[] => {
  const legs = roundRobinSchedule(count);
  const secondLeg = [...legs].reverse().map((round) => ({
    matches: round.matches.map(([first, second]): [number, number] => [
      second,
      first
    ]),
    bye: round.bye
  }));
  return [...legs, ...secondLeg];
};

export const createRoundRobinLeague = (
  seed: string,
  teams: readonly AseanTeam[],
  name: string,
  tournamentIdPrefix: string,
  matchIdPrefix: string,
  schedule: {
    matches: [number, number][];
    bye: number | null;
  }[] = roundRobinSchedule(teams.length)
): LeagueTournament => {
  const orderedTeams = [...teams].sort((a, b) => a.fifaRank - b.fifaRank);
  const rounds: LeagueRound[] = schedule.map((round, roundIndex) => ({
    number: roundIndex + 1,
    byeTeamId: round.bye === null ? undefined : orderedTeams[round.bye].id,
    matches: round.matches.map(([firstIndex, secondIndex], matchIndex) => ({
      id: `${matchIdPrefix}-r${roundIndex + 1}-m${matchIndex + 1}`,
      roundNumber: roundIndex + 1,
      matchNumber: matchIndex + 1,
      firstTeamId: orderedTeams[firstIndex].id,
      secondTeamId: orderedTeams[secondIndex].id,
      firstGoals: null,
      secondGoals: null
    }))
  }));

  return {
    format: 'LEAGUE',
    id: `${tournamentIdPrefix}-${hashString(seed).toString(36)}`,
    name,
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: orderedTeams,
    rounds
  };
};

export const createLeague = (
  seed = 'asean-league-2026',
  teams: readonly AseanTeam[] = ASEAN_TEAMS
): LeagueTournament => {
  if (teams.length !== ASEAN_LEAGUE_TEAMS) {
    throw new Error(
      `Expected ${ASEAN_LEAGUE_TEAMS} ASEAN teams, received ${teams.length}`
    );
  }
  return createRoundRobinLeague(
    seed,
    teams,
    'ASEAN Championship League — All',
    'asean-league',
    'league'
  );
};

export const createTieredLeague = (
  seed = 'asean-tiered-league-2026',
  teams: readonly AseanTeam[] = ASEAN_TEAMS
): TieredLeagueTournament => {
  if (teams.length !== ASEAN_LEAGUE_TEAMS) {
    throw new Error(
      `Expected ${ASEAN_LEAGUE_TEAMS} ASEAN teams, received ${teams.length}`
    );
  }
  const orderedTeams = [...teams].sort((a, b) => a.fifaRank - b.fifaRank);
  const tier1 = createRoundRobinLeague(
    `${seed}:tier1`,
    orderedTeams.slice(0, 6),
    'ASEAN Championship League — Elite',
    'asean-tier-1',
    'tier1',
    doubleRoundRobinSchedule(6)
  );
  const tier2 = createRoundRobinLeague(
    `${seed}:tier2`,
    orderedTeams.slice(6),
    'ASEAN Championship League — Challenger',
    'asean-tier-2',
    'tier2',
    doubleRoundRobinSchedule(5)
  );
  return {
    format: 'TIERED_LEAGUE',
    id: `asean-tiered-league-${hashString(seed).toString(36)}`,
    name: 'ASEAN Championship League — Tiers',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: orderedTeams,
    tier1,
    tier2
  };
};

export const simulateLeagueMatch = (
  league: LeagueTournament,
  roundIndex: number,
  matchIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): LeagueTournament => {
  const match = league.rounds[roundIndex]?.matches[matchIndex];
  if (!match)
    throw new Error(
      `Unknown league match r${roundIndex + 1} m${matchIndex + 1}`
    );
  if (match.firstGoals !== null) return league;
  const first = league.teams.find((team) => team.id === match.firstTeamId);
  const second = league.teams.find((team) => team.id === match.secondTeamId);
  if (!first || !second)
    throw new Error('League match references an unknown team');

  const score = simulateMatch(
    first,
    second,
    `${league.seed}:${match.id}`,
    false,
    variance
  );
  const next = structuredClone(league);
  const target = next.rounds[roundIndex].matches[matchIndex];
  target.firstGoals = score.firstGoals;
  target.secondGoals = score.secondGoals;
  target.expectedGoalsFirst = score.expectedGoalsFirst;
  target.expectedGoalsSecond = score.expectedGoalsSecond;
  return next;
};

export const simulateLeagueRound = (
  league: LeagueTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): LeagueTournament => {
  let next = league;
  for (
    let matchIndex = 0;
    matchIndex < league.rounds[roundIndex].matches.length;
    matchIndex += 1
  ) {
    next = simulateLeagueMatch(next, roundIndex, matchIndex, variance);
  }
  return next;
};

export const simulateWholeLeague = (
  league: LeagueTournament,
  variance = DEFAULT_MATCH_VARIANCE
): LeagueTournament => {
  let next = league;
  for (let roundIndex = 0; roundIndex < league.rounds.length; roundIndex += 1) {
    next = simulateLeagueRound(next, roundIndex, variance);
  }
  return next;
};

/** Classic 3–1–0 table. Tiebreaks: goal difference, goals for, better FIFA
 * rank, then name for complete determinism. */
export const leagueStandings = (league: LeagueTournament): LeagueStanding[] => {
  const rows: LeagueStanding[] = league.teams.map((team) => ({
    rank: 0,
    teamId: team.id,
    teamName: team.name,
    countryCode: team.countryCode,
    fifaRank: team.fifaRank,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0
  }));
  const byId = new Map(rows.map((row) => [row.teamId, row]));

  for (const round of league.rounds) {
    for (const match of round.matches) {
      if (match.firstGoals === null || match.secondGoals === null) continue;
      const first = byId.get(match.firstTeamId);
      const second = byId.get(match.secondTeamId);
      if (!first || !second) continue;
      first.played += 1;
      second.played += 1;
      first.goalsFor += match.firstGoals;
      first.goalsAgainst += match.secondGoals;
      second.goalsFor += match.secondGoals;
      second.goalsAgainst += match.firstGoals;
      if (match.firstGoals > match.secondGoals) {
        first.wins += 1;
        first.points += 3;
        second.losses += 1;
      } else if (match.firstGoals < match.secondGoals) {
        second.wins += 1;
        second.points += 3;
        first.losses += 1;
      } else {
        first.draws += 1;
        second.draws += 1;
        first.points += 1;
        second.points += 1;
      }
    }
  }

  for (const row of rows) row.goalDifference = row.goalsFor - row.goalsAgainst;
  rows.sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      a.fifaRank - b.fifaRank ||
      a.teamName.localeCompare(b.teamName)
  );
  rows.forEach((row, index) => {
    row.rank = index + 1;
  });
  return rows;
};

export const leagueInfo = (league: LeagueTournament) => {
  const matches = league.rounds.flatMap((round) => round.matches);
  const played = matches.filter((match) => match.firstGoals !== null).length;
  const currentRoundIndex = league.rounds.findIndex((round) =>
    round.matches.some((match) => match.firstGoals === null)
  );
  const complete = played === matches.length;
  return {
    matchesPlayed: played,
    matchesTotal: matches.length,
    roundsTotal: league.rounds.length,
    currentRoundIndex: currentRoundIndex === -1 ? null : currentRoundIndex,
    complete,
    championTeamId: complete ? leagueStandings(league)[0].teamId : undefined
  };
};

export const simulateTieredLeagueRound = (
  tiered: TieredLeagueTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): TieredLeagueTournament => ({
  ...tiered,
  tier1: simulateLeagueRound(tiered.tier1, roundIndex, variance),
  tier2: simulateLeagueRound(tiered.tier2, roundIndex, variance)
});

export const simulateWholeTieredLeague = (
  tiered: TieredLeagueTournament,
  variance = DEFAULT_MATCH_VARIANCE
): TieredLeagueTournament => {
  let next = tiered;
  const rounds = Math.max(
    tiered.tier1.rounds.length,
    tiered.tier2.rounds.length
  );
  for (let roundIndex = 0; roundIndex < rounds; roundIndex += 1) {
    next = simulateTieredLeagueRound(next, roundIndex, variance);
  }
  return next;
};

export const tieredLeagueInfo = (tiered: TieredLeagueTournament) => {
  const tier1Info = leagueInfo(tiered.tier1);
  const tier2Info = leagueInfo(tiered.tier2);
  const roundsTotal = Math.max(tier1Info.roundsTotal, tier2Info.roundsTotal);
  let currentRoundIndex: number | null = null;
  for (let roundIndex = 0; roundIndex < roundsTotal; roundIndex += 1) {
    const tier1Incomplete = tiered.tier1.rounds[roundIndex]?.matches.some(
      (match) => match.firstGoals === null
    );
    const tier2Incomplete = tiered.tier2.rounds[roundIndex]?.matches.some(
      (match) => match.firstGoals === null
    );
    if (tier1Incomplete || tier2Incomplete) {
      currentRoundIndex = roundIndex;
      break;
    }
  }
  const complete = tier1Info.complete && tier2Info.complete;
  return {
    matchesPlayed: tier1Info.matchesPlayed + tier2Info.matchesPlayed,
    matchesTotal: tier1Info.matchesTotal + tier2Info.matchesTotal,
    roundsTotal,
    currentRoundIndex,
    complete,
    championTeamId: complete
      ? leagueStandings(tiered.tier1)[0].teamId
      : undefined,
    tier2WinnerTeamId: complete
      ? leagueStandings(tiered.tier2)[0].teamId
      : undefined,
    tier1Info,
    tier2Info
  };
};
