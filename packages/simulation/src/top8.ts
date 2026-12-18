import { DEFAULT_MATCH_VARIANCE } from './match.js';
import { hashString } from './random.js';
import { ASEAN_TEAMS, RANKING_SNAPSHOT_DATE } from './rankings.js';
import {
  createRoundRobinLeague,
  leagueInfo,
  leagueStandings,
  simulateLeagueMatch,
  simulateLeagueRound,
  simulateWholeLeague
} from './league.js';
import type { AseanTeam, TopEightTournament } from './types.js';

export const TOP_EIGHT_AUTO = 7;
export const TOP_EIGHT_TOTAL = 8;

/** Top-eight format: FIFA ranks 1–7 auto-qualify; ranks 8–11 play a single
 * round robin playoff (3 rounds, 6 matches) and the winner takes the eighth
 * berth. The resulting top eight then play a single round robin final
 * (7 rounds, 28 matches) to crown the champion. */
export const createTopEight = (
  seed = 'asean-top-eight-2026',
  teams: readonly AseanTeam[] = ASEAN_TEAMS
): TopEightTournament => {
  if (teams.length !== ASEAN_TEAMS.length) {
    throw new Error(
      `Expected ${ASEAN_TEAMS.length} ASEAN teams, received ${teams.length}`
    );
  }
  const orderedTeams = [...teams].sort((a, b) => a.fifaRank - b.fifaRank);
  const playoff = createRoundRobinLeague(
    `${seed}:playoff`,
    orderedTeams.slice(TOP_EIGHT_AUTO),
    'ASEAN Championship — Top Eight Playoff',
    'asean-top8-playoff',
    'top8'
  );

  return {
    format: 'TOP_EIGHT',
    id: `asean-top-eight-${hashString(seed).toString(36)}`,
    name: 'ASEAN Championship — Top Eight',
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: orderedTeams,
    autoQualified: orderedTeams.slice(0, TOP_EIGHT_AUTO),
    playoff
  };
};

/** Build the 8-team final once the playoff has produced its winner. */
const ensureFinal = (tournament: TopEightTournament): TopEightTournament => {
  if (tournament.final || !tournament.playoffWinnerTeamId) return tournament;
  const winner = tournament.teams.find(
    (team) => team.id === tournament.playoffWinnerTeamId
  );
  if (!winner) return tournament;
  const finalTeams = [...tournament.autoQualified, winner].sort(
    (a, b) => a.fifaRank - b.fifaRank
  );
  return {
    ...tournament,
    final: createRoundRobinLeague(
      `${tournament.seed}:final`,
      finalTeams,
      'ASEAN Championship — Top Eight Final',
      'asean-top8-final',
      'top8f'
    )
  };
};

const settle = (tournament: TopEightTournament): TopEightTournament => {
  const next = ensureFinal(tournament);
  if (next.final && leagueInfo(next.final).complete && !next.championTeamId) {
    return {
      ...next,
      championTeamId: leagueStandings(next.final)[0].teamId
    };
  }
  return next;
};

const withPlayoffWinner = (
  tournament: TopEightTournament
): TopEightTournament => {
  const info = leagueInfo(tournament.playoff);
  const withWinner =
    info.complete && !tournament.playoffWinnerTeamId
      ? {
          ...tournament,
          playoffWinnerTeamId: leagueStandings(tournament.playoff)[0].teamId
        }
      : tournament;
  return settle(withWinner);
};

export const simulateTopEightMatch = (
  tournament: TopEightTournament,
  roundIndex: number,
  matchIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament =>
  withPlayoffWinner({
    ...settle(tournament),
    playoff: simulateLeagueMatch(
      tournament.playoff,
      roundIndex,
      matchIndex,
      variance
    )
  });

export const simulateTopEightRound = (
  tournament: TopEightTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament =>
  withPlayoffWinner({
    ...settle(tournament),
    playoff: simulateLeagueRound(tournament.playoff, roundIndex, variance)
  });

export const simulateWholeTopEight = (
  tournament: TopEightTournament,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament =>
  withPlayoffWinner({
    ...tournament,
    playoff: simulateWholeLeague(tournament.playoff, variance)
  });

export const simulateTopEightFinalMatch = (
  tournament: TopEightTournament,
  roundIndex: number,
  matchIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament => {
  const prepared = settle(tournament);
  if (!prepared.final) return prepared;
  return settle({
    ...prepared,
    final: simulateLeagueMatch(prepared.final, roundIndex, matchIndex, variance)
  });
};

export const simulateTopEightFinalRound = (
  tournament: TopEightTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament => {
  const prepared = settle(tournament);
  if (!prepared.final) return prepared;
  return settle({
    ...prepared,
    final: simulateLeagueRound(prepared.final, roundIndex, variance)
  });
};

export const simulateWholeTopEightFinal = (
  tournament: TopEightTournament,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament => {
  const prepared = settle(tournament);
  if (!prepared.final) return prepared;
  return settle({
    ...prepared,
    final: simulateWholeLeague(prepared.final, variance)
  });
};

/** Convenience: run the playoff then the final end to end. */
export const simulateEntireTopEight = (
  tournament: TopEightTournament,
  variance = DEFAULT_MATCH_VARIANCE
): TopEightTournament =>
  simulateWholeTopEightFinal(
    simulateWholeTopEight(tournament, variance),
    variance
  );

export const topEightInfo = (tournament: TopEightTournament) => {
  const prepared = ensureFinal(tournament);
  const playoff = leagueInfo(prepared.playoff);
  const final = prepared.final ? leagueInfo(prepared.final) : undefined;
  return {
    playoff,
    final,
    qualifiedCount: TOP_EIGHT_AUTO + (playoff.complete ? 1 : 0),
    finalStarted: Boolean(prepared.final),
    complete: Boolean(prepared.championTeamId),
    championTeamId: prepared.championTeamId
  };
};
