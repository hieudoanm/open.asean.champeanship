import { describe, expect, it } from 'vitest';
import {
  ASEAN_LEAGUE_MATCHES,
  createLeaguePhaseCup,
  createTopEight,
  simulateEntireTopEight,
  simulateTopEightFinalMatch,
  topEightInfo,
  leaguePhaseCupInfo,
  leaguePhaseGroups,
  simulateLeaguePhaseLeg,
  simulateWholeLeaguePhase,
  simulateEntireLeaguePhaseKnockout,
  ASEAN_LEAGUE_ROUNDS,
  ASEAN_TEAM_COUNT,
  ASEAN_TEAMS,
  createCup,
  createEastAsiaCup,
  createEastAsiaLeague,
  createEastAsiaTieredLeague,
  createDoubleEliminationCup,
  createLeague,
  createTieredLeague,
  cupInfo,
  eastAsiaCupInfo,
  leagueInfo,
  leagueStandings,
  ratingsFor,
  roundRobinSchedule,
  simulateCupMatch,
  simulateEastAsiaCupRound,
  simulateWholeEastAsiaCup,
  simulateLeagueMatch,
  simulateWholeCup,
  simulateWholeLeague,
  simulateWholeTieredLeague,
  tieredLeagueInfo,
  type LeagueTournament
} from '../src/index.js';

describe('ASEAN ranking snapshot', () => {
  it('contains exactly the 11 ASEAN associations ordered by FIFA rank', () => {
    expect(ASEAN_TEAMS).toHaveLength(ASEAN_TEAM_COUNT);
    expect(ASEAN_TEAMS.map((team) => team.name)).toEqual([
      'Thailand',
      'Vietnam',
      'Indonesia',
      'Malaysia',
      'Philippines',
      'Singapore',
      'Myanmar',
      'Cambodia',
      'Laos',
      'Brunei',
      'Timor-Leste'
    ]);
    for (let index = 1; index < ASEAN_TEAMS.length; index += 1) {
      expect(ASEAN_TEAMS[index].fifaRank).toBeGreaterThan(
        ASEAN_TEAMS[index - 1].fifaRank
      );
    }
  });

  it('derives stronger ratings for stronger-ranked ASEAN teams', () => {
    expect(ratingsFor(ASEAN_TEAMS[0]).overall).toBeGreaterThan(
      ratingsFor(ASEAN_TEAMS[10]).overall
    );
  });
});

describe('round-robin league', () => {
  it('creates 11 rounds, 55 matches, one bye per round and every pair once', () => {
    const league = createLeague('test-league');
    expect(league.rounds).toHaveLength(ASEAN_LEAGUE_ROUNDS);
    expect(league.rounds.flatMap((round) => round.matches)).toHaveLength(
      ASEAN_LEAGUE_MATCHES
    );
    expect(new Set(league.rounds.map((round) => round.byeTeamId)).size).toBe(
      ASEAN_TEAM_COUNT
    );

    const pairings = new Set<string>();
    const appearances = new Map<string, number>();
    for (const round of league.rounds) {
      const roundTeams = new Set<string>();
      for (const match of round.matches) {
        const key = [match.firstTeamId, match.secondTeamId].sort().join(':');
        expect(pairings.has(key)).toBe(false);
        pairings.add(key);
        expect(roundTeams.has(match.firstTeamId)).toBe(false);
        expect(roundTeams.has(match.secondTeamId)).toBe(false);
        roundTeams.add(match.firstTeamId);
        roundTeams.add(match.secondTeamId);
        appearances.set(
          match.firstTeamId,
          (appearances.get(match.firstTeamId) ?? 0) + 1
        );
        appearances.set(
          match.secondTeamId,
          (appearances.get(match.secondTeamId) ?? 0) + 1
        );
      }
      expect(roundTeams.size).toBe(10);
      expect(round.byeTeamId).toBeDefined();
      expect(roundTeams.has(round.byeTeamId as string)).toBe(false);
    }
    expect(pairings.size).toBe(ASEAN_LEAGUE_MATCHES);
    for (const team of ASEAN_TEAMS) {
      expect(appearances.get(team.id)).toBe(10);
    }
  });

  it('supports even and odd round-robin sizes', () => {
    const even = roundRobinSchedule(6);
    expect(even).toHaveLength(5);
    expect(even.every((round) => round.matches.length === 3)).toBe(true);
    expect(even.every((round) => round.bye === null)).toBe(true);

    const odd = roundRobinSchedule(5);
    expect(odd).toHaveLength(5);
    expect(odd.every((round) => round.matches.length === 2)).toBe(true);
    expect(new Set(odd.map((round) => round.bye)).size).toBe(5);
    expect(() => roundRobinSchedule(1)).toThrow(/at least two teams/);
  });

  it('is deterministic for the same seed', () => {
    const first = simulateWholeLeague(createLeague('repeatable'));
    const second = simulateWholeLeague(createLeague('repeatable'));
    expect(first).toEqual(second);
  });

  it('simulates individual matches once and computes a complete table', () => {
    let league = createLeague('manual-step');
    league = simulateLeagueMatch(league, 0, 0);
    const afterOne = league.rounds[0].matches[0];
    expect(afterOne.firstGoals).not.toBeNull();
    expect(simulateLeagueMatch(league, 0, 0)).toBe(league);

    league = simulateWholeLeague(league);
    const info = leagueInfo(league);
    expect(info.complete).toBe(true);
    expect(info.matchesPlayed).toBe(ASEAN_LEAGUE_MATCHES);
    expect(info.championTeamId).toBeDefined();

    const table = leagueStandings(league);
    expect(table.every((row) => row.played === 10)).toBe(true);
    expect(table.reduce((sum, row) => sum + row.played, 0)).toBe(
      ASEAN_LEAGUE_MATCHES * 2
    );
    expect(table[0].rank).toBe(1);
    expect(table[10].rank).toBe(11);
  });
});

describe('tiered league', () => {
  it('splits ASEAN into a top-six tier 1 and bottom-five tier 2', () => {
    const tiered = createTieredLeague('tier-split');
    expect(tiered.tier1.teams.map((team) => team.id)).toEqual(
      ASEAN_TEAMS.slice(0, 6).map((team) => team.id)
    );
    expect(tiered.tier2.teams.map((team) => team.id)).toEqual(
      ASEAN_TEAMS.slice(6).map((team) => team.id)
    );
    expect(tiered.tier1.rounds).toHaveLength(10);
    expect(tiered.tier2.rounds).toHaveLength(10);
    expect(tiered.tier1.rounds.flatMap((round) => round.matches)).toHaveLength(
      30
    );
    expect(tiered.tier2.rounds.flatMap((round) => round.matches)).toHaveLength(
      20
    );
    expect(
      tiered.tier1.rounds.every((round) => round.byeTeamId === undefined)
    ).toBe(true);
    expect(
      new Set(tiered.tier2.rounds.map((round) => round.byeTeamId)).size
    ).toBe(5);
  });

  it('plays every pair twice within each tier', () => {
    const tiered = createTieredLeague('tier-fixtures');
    for (const league of [tiered.tier1, tiered.tier2]) {
      const pairCounts = new Map<string, number>();
      const appearances = new Map<string, number>();
      for (const round of league.rounds) {
        const roundTeams = new Set<string>();
        for (const match of round.matches) {
          const key = [match.firstTeamId, match.secondTeamId].sort().join(':');
          pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
          expect(roundTeams.has(match.firstTeamId)).toBe(false);
          expect(roundTeams.has(match.secondTeamId)).toBe(false);
          roundTeams.add(match.firstTeamId);
          roundTeams.add(match.secondTeamId);
          appearances.set(
            match.firstTeamId,
            (appearances.get(match.firstTeamId) ?? 0) + 1
          );
          appearances.set(
            match.secondTeamId,
            (appearances.get(match.secondTeamId) ?? 0) + 1
          );
        }
      }
      const pairs = (league.teams.length * (league.teams.length - 1)) / 2;
      expect(pairCounts.size).toBe(pairs);
      for (const count of pairCounts.values()) expect(count).toBe(2);
      for (const team of league.teams) {
        expect(appearances.get(team.id)).toBe(2 * (league.teams.length - 1));
      }
    }
  });

  it('simulates both tiers deterministically to completion', () => {
    const first = simulateWholeTieredLeague(
      createTieredLeague('repeatable-tiered')
    );
    const second = simulateWholeTieredLeague(
      createTieredLeague('repeatable-tiered')
    );
    expect(first).toEqual(second);

    const info = tieredLeagueInfo(first);
    expect(info.complete).toBe(true);
    expect(info.matchesPlayed).toBe(50);
    expect(info.matchesTotal).toBe(50);
    expect(info.championTeamId).toBeDefined();
    expect(info.tier2WinnerTeamId).toBeDefined();
    expect(leagueStandings(first.tier1).every((row) => row.played === 10)).toBe(
      true
    );
    expect(leagueStandings(first.tier2).every((row) => row.played === 8)).toBe(
      true
    );
  });
});

describe('full cup', () => {
  it('gives the top five teams byes and pairs seeds 6–11 in the preliminary round', () => {
    const cup = createCup('test-cup');
    const preliminaries = cup.rounds.PRELIMINARY.map((id) => cup.matches[id]);
    expect(preliminaries).toHaveLength(3);
    expect(preliminaries[0].firstTeamId).toBe(ASEAN_TEAMS[5].id);
    expect(preliminaries[0].secondTeamId).toBe(ASEAN_TEAMS[10].id);
    expect(preliminaries[1].firstTeamId).toBe(ASEAN_TEAMS[6].id);
    expect(preliminaries[1].secondTeamId).toBe(ASEAN_TEAMS[9].id);
    expect(preliminaries[2].firstTeamId).toBe(ASEAN_TEAMS[7].id);
    expect(preliminaries[2].secondTeamId).toBe(ASEAN_TEAMS[8].id);

    const preliminaryTeams = new Set(
      preliminaries.flatMap((match) => [match.firstTeamId, match.secondTeamId])
    );
    for (const team of ASEAN_TEAMS.slice(0, 5))
      expect(preliminaryTeams.has(team.id)).toBe(false);
    expect(cup.matches['cup-qf-2'].firstTeamId).toBe(ASEAN_TEAMS[3].id);
    expect(cup.matches['cup-qf-2'].secondTeamId).toBe(ASEAN_TEAMS[4].id);
  });

  it('creates a ten-match single-elimination cup shell', () => {
    const cup = createCup('shell');
    expect(cup.rounds.PRELIMINARY).toHaveLength(3);
    expect(cup.rounds.QUARTER_FINALS).toHaveLength(4);
    expect(cup.rounds.SEMI_FINALS).toHaveLength(2);
    expect(cup.rounds.FINAL).toHaveLength(1);
    expect(Object.keys(cup.matches)).toHaveLength(10);
  });

  it('is deterministic and advances winners through the complete bracket', () => {
    const first = simulateWholeCup(createCup('repeatable-cup'));
    const second = simulateWholeCup(createCup('repeatable-cup'));
    expect(first).toEqual(second);

    const info = cupInfo(first);
    expect(info.complete).toBe(true);
    expect(info.matchesPlayed).toBe(10);
    expect(info.championTeamId).toBeDefined();
    expect(
      Object.values(first.matches).every(
        (match) => match.status === 'COMPLETED'
      )
    ).toBe(true);
    expect(
      Object.values(first.matches).every((match) => match.winnerTeamId)
    ).toBe(true);

    const final = first.matches['cup-f-1'];
    expect(final.firstTeamId).toBeDefined();
    expect(final.secondTeamId).toBeDefined();
    expect(first.championTeamId).toBe(final.winnerTeamId);
  });

  it('propagates preliminary winners into seeded quarter-final slots', () => {
    let cup = createCup('advancement');
    for (const matchId of cup.rounds.PRELIMINARY)
      cup = simulateCupMatch(cup, matchId);
    expect(cup.matches['cup-qf-4'].secondTeamId).toBe(
      cup.matches['cup-p-1'].winnerTeamId
    );
    expect(cup.matches['cup-qf-3'].secondTeamId).toBe(
      cup.matches['cup-p-2'].winnerTeamId
    );
    expect(cup.matches['cup-qf-1'].secondTeamId).toBe(
      cup.matches['cup-p-3'].winnerTeamId
    );
    for (const matchId of cup.rounds.QUARTER_FINALS) {
      expect(cup.matches[matchId].firstTeamId).toBeDefined();
      expect(cup.matches[matchId].secondTeamId).toBeDefined();
    }
  });
});

describe('double-elimination cup', () => {
  const loserOf = (match: {
    firstTeamId?: string;
    secondTeamId?: string;
    winnerTeamId?: string;
  }): string | undefined =>
    match.winnerTeamId === match.firstTeamId
      ? match.secondTeamId
      : match.firstTeamId;

  it('creates a winners bracket plus a losers bracket fed only from quarter-finals', () => {
    const cup = createDoubleEliminationCup('double-shell');
    expect(cup.format).toBe('DOUBLE_ELIMINATION_CUP');
    expect(cup.rounds.PRELIMINARY).toHaveLength(3);
    expect(cup.rounds.QUARTER_FINALS).toHaveLength(4);
    expect(cup.rounds.SEMI_FINALS).toHaveLength(2);
    expect(cup.rounds.WINNERS_FINAL).toHaveLength(1);
    expect(cup.rounds.LOSERS_ROUND_1).toHaveLength(2);
    expect(cup.rounds.LOSERS_ROUND_2).toHaveLength(2);
    expect(cup.rounds.LOSERS_ROUND_3).toHaveLength(1);
    expect(cup.rounds.LOSERS_FINAL).toHaveLength(1);
    expect(cup.rounds.GRAND_FINAL).toHaveLength(1);
    expect(cup.rounds.BRACKET_RESET).toHaveLength(1);
    expect(Object.keys(cup.matches)).toHaveLength(18);
    expect(cup.matches['cup-reset-1'].status).toBe('NOT_REQUIRED');
    expect(cupInfo(cup).matchesTotal).toBe(17);
  });

  it('keeps the preliminary round single-elimination and drops quarter-final losers into the losers bracket', () => {
    let cup = createDoubleEliminationCup('double-advancement');
    for (const matchId of cup.rounds.PRELIMINARY)
      cup = simulateCupMatch(cup, matchId);

    // Preliminary losers are eliminated — no losers-bracket slot is filled yet.
    expect(cup.matches['cup-lr1-1'].firstTeamId).toBeUndefined();
    expect(cup.matches['cup-lr1-2'].firstTeamId).toBeUndefined();
    expect(cup.matches['cup-lf-1'].firstTeamId).toBeUndefined();

    for (const matchId of cup.rounds.QUARTER_FINALS)
      cup = simulateCupMatch(cup, matchId);

    expect(cup.matches['cup-lr1-1'].firstTeamId).toBe(
      loserOf(cup.matches['cup-qf-1'])
    );
    expect(cup.matches['cup-lr1-1'].secondTeamId).toBe(
      loserOf(cup.matches['cup-qf-2'])
    );
    expect(cup.matches['cup-lr1-2'].firstTeamId).toBe(
      loserOf(cup.matches['cup-qf-3'])
    );
    expect(cup.matches['cup-lr1-2'].secondTeamId).toBe(
      loserOf(cup.matches['cup-qf-4'])
    );
    expect(cup.matches['cup-qf-4'].secondTeamId).toBe(
      cup.matches['cup-p-1'].winnerTeamId
    );
  });

  it('completes deterministically: preliminary losers exit after one loss, everyone else eliminated after two', () => {
    for (const seed of [
      'double-repeatable',
      'double-reset-audit-2',
      'double-reset-audit-7',
      'double-reset-audit-17'
    ]) {
      const first = simulateWholeCup(createDoubleEliminationCup(seed));
      const second = simulateWholeCup(createDoubleEliminationCup(seed));
      expect(first).toEqual(second);

      const info = cupInfo(first);
      expect(info.complete).toBe(true);
      expect(info.matchesPlayed).toBe(info.matchesTotal);
      expect([17, 18]).toContain(info.matchesTotal);
      expect(info.championTeamId).toBeDefined();

      const losses = new Map<string, number>();
      for (const match of Object.values(first.matches)) {
        if (match.status !== 'COMPLETED') continue;
        const loser = loserOf(match);
        expect(loser).toBeDefined();
        losses.set(loser as string, (losses.get(loser as string) ?? 0) + 1);
      }
      const prelimLosers = new Set(
        ['cup-p-1', 'cup-p-2', 'cup-p-3'].map(
          (id) => loserOf(first.matches[id] as never) as string
        )
      );
      for (const [teamId, count] of losses) {
        if (teamId === first.championTeamId) continue;
        expect(count).toBe(prelimLosers.has(teamId) ? 1 : 2);
      }
      expect(
        losses.get(first.championTeamId as string) ?? 0
      ).toBeLessThanOrEqual(1);

      const grandFinal = first.matches['cup-gf-1'];
      const winnersFinal = first.matches['cup-wf-1'];
      const reset = first.matches['cup-reset-1'];
      if (grandFinal.winnerTeamId === winnersFinal.winnerTeamId) {
        expect(reset.status).toBe('NOT_REQUIRED');
        expect(info.matchesTotal).toBe(17);
        expect(first.championTeamId).toBe(grandFinal.winnerTeamId);
      } else {
        expect(reset.status).toBe('COMPLETED');
        expect(info.matchesTotal).toBe(18);
        expect(first.championTeamId).toBe(reset.winnerTeamId);
      }
    }
  });
});

describe('top eight', () => {
  it('auto-qualifies ranks 1–7 and stages a 4-team playoff for the eighth spot', () => {
    const tournament = createTopEight('top8-shell');
    expect(tournament.format).toBe('TOP_EIGHT');
    expect(tournament.autoQualified).toHaveLength(7);
    expect(tournament.autoQualified.map((team) => team.id)).toEqual(
      ASEAN_TEAMS.slice(0, 7).map((team) => team.id)
    );
    expect(tournament.playoff.teams).toHaveLength(4);
    expect(tournament.playoff.teams.map((team) => team.id)).toEqual(
      ASEAN_TEAMS.slice(7).map((team) => team.id)
    );
    expect(tournament.playoff.rounds).toHaveLength(3);
    expect(
      tournament.playoff.rounds.flatMap((round) => round.matches)
    ).toHaveLength(6);
    expect(tournament.final).toBeUndefined();
  });

  it('builds an 8-team single round-robin final once the playoff completes', () => {
    const tournament = simulateEntireTopEight(createTopEight('top8-run'));
    const second = simulateEntireTopEight(createTopEight('top8-run'));
    expect(tournament).toEqual(second);

    const info = topEightInfo(tournament);
    expect(info.playoff.complete).toBe(true);
    expect(info.qualifiedCount).toBe(8);
    expect(info.finalStarted).toBe(true);
    expect(info.complete).toBe(true);

    // The final fields all eight qualifiers including the playoff winner.
    expect(tournament.final?.teams).toHaveLength(8);
    expect(tournament.final?.teams.map((team) => team.id)).toContain(
      tournament.playoffWinnerTeamId
    );
    expect(tournament.final?.rounds).toHaveLength(7);
    expect(
      tournament.final?.rounds.flatMap((round) => round.matches)
    ).toHaveLength(28);
    expect(info.championTeamId).toBe(
      leagueStandings(tournament.final as LeagueTournament)[0].teamId
    );
    expect(tournament.championTeamId).toBe(info.championTeamId);
  });

  it('cannot simulate final matches before the playoff finishes', () => {
    const tournament = createTopEight('top8-early');
    const after = simulateTopEightFinalMatch(tournament, 0, 0);
    expect(after.final).toBeUndefined();
    expect(after).toEqual(tournament);
  });
});

describe('league-phase cup', () => {
  it('fields 11 ASEAN teams plus the invited guest in two groups of six', () => {
    const cup = createLeaguePhaseCup('lp-shell');
    expect(cup.format).toBe('LEAGUE_PHASE_CUP');
    expect(cup.teams).toHaveLength(12);
    expect(cup.teams[0]?.name).toBe('Australia');
    expect(cup.league.rounds).toHaveLength(5);
    expect(cup.league.rounds.flatMap((round) => round.matches)).toHaveLength(
      30
    );

    const groups = leaguePhaseGroups(cup.teams);
    expect(groups.map((group) => group.teams)).toSatisfy(
      (entries: unknown[][]) => entries.every((entry) => entry.length === 6)
    );
    const groupOf = new Map(
      groups.flatMap((group) =>
        group.teams.map((team) => [team.id, group.id] as const)
      )
    );
    const matches = cup.league.rounds.flatMap((round) => round.matches);
    expect(
      matches.every(
        (match) =>
          groupOf.get(match.firstTeamId) === groupOf.get(match.secondTeamId)
      )
    ).toBe(true);
    for (const team of cup.teams) {
      const opponents = new Set(
        matches.flatMap((match) =>
          match.firstTeamId === team.id
            ? [match.secondTeamId]
            : match.secondTeamId === team.id
              ? [match.firstTeamId]
              : []
        )
      );
      expect(opponents.size).toBe(5);
    }
    expect(cup.ties.map((tie) => tie.id)).toEqual([
      'playoff-1',
      'playoff-2',
      'sf-1',
      'sf-2',
      'final'
    ]);
    expect(cup.ties.every((tie) => tie.legs.length === 1)).toBe(true);
  });

  it('advances through one-legged playoffs and semis to a neutral final', () => {
    const cup = simulateWholeLeaguePhase(createLeaguePhaseCup('lp-run'));
    expect(leagueInfo(cup.league).complete).toBe(true);
    const top = leagueStandings(cup.league)
      .slice(0, 6)
      .map((row) => row.teamId);
    const byId = new Map(cup.ties.map((tie) => [tie.id, tie]));

    // Ranks 3v6 and 4v5 contest one-off playoffs for the semi-final places.
    expect(byId.get('playoff-1')?.legs[0].firstTeamId).toBe(top[2]);
    expect(byId.get('playoff-1')?.legs[0].secondTeamId).toBe(top[5]);
    expect(byId.get('playoff-2')?.legs[0].firstTeamId).toBe(top[3]);
    expect(byId.get('playoff-2')?.legs[0].secondTeamId).toBe(top[4]);

    // Play the playoffs, then both one-legged semis, then the final.
    let next = cup;
    for (const tieId of ['playoff-1', 'playoff-2']) {
      next = simulateLeaguePhaseLeg(next, tieId, 0);
    }
    const playoff1 = next.ties.find((tie) => tie.id === 'playoff-1');
    const playoff2 = next.ties.find((tie) => tie.id === 'playoff-2');
    expect(playoff1?.winnerTeamId).toBeDefined();
    expect(playoff2?.winnerTeamId).toBeDefined();
    expect(
      next.ties.find((tie) => tie.id === 'sf-1')?.legs[0].firstTeamId
    ).toBe(top[0]);
    expect(
      next.ties.find((tie) => tie.id === 'sf-1')?.legs[0].secondTeamId
    ).toBe(playoff2?.winnerTeamId);
    expect(
      next.ties.find((tie) => tie.id === 'sf-2')?.legs[0].firstTeamId
    ).toBe(top[1]);
    expect(
      next.ties.find((tie) => tie.id === 'sf-2')?.legs[0].secondTeamId
    ).toBe(playoff1?.winnerTeamId);

    for (const tieId of ['sf-1', 'sf-2']) {
      next = simulateLeaguePhaseLeg(next, tieId, 0);
    }
    const semis = next.ties.filter((tie) => tie.id.startsWith('sf-'));
    for (const tie of semis) {
      expect(tie.winnerTeamId).toBeDefined();
    }
    const finalTie = next.ties.find((tie) => tie.id === 'final');
    expect(finalTie?.legs[0].firstTeamId).toBe(semis[0].winnerTeamId);
    expect(finalTie?.legs[0].secondTeamId).toBe(semis[1].winnerTeamId);

    next = simulateLeaguePhaseLeg(next, 'final', 0);
    const decidedFinal = next.ties.find((tie) => tie.id === 'final');
    const info = leaguePhaseCupInfo(next);
    expect(info.complete).toBe(true);
    expect(info.legsPlayed).toBe(5);
    expect(info.legsTotal).toBe(5);
    expect(next.championTeamId).toBe(decidedFinal?.winnerTeamId);
    expect(decidedFinal?.legs[0].firstTeamId).not.toBe(
      decidedFinal?.legs[0].secondTeamId
    );
  });

  it('is deterministic for the same seed', () => {
    const run = () =>
      simulateEntireLeaguePhaseKnockout(
        simulateWholeLeaguePhase(createLeaguePhaseCup('lp-det'))
      );
    expect(run()).toEqual(run());
  });
});

describe('east asia formats', () => {
  it('builds a 20-team single round robin league', () => {
    const league = createEastAsiaLeague('ea-league');
    expect(league.teams).toHaveLength(20);
    expect(league.rounds).toHaveLength(19);
    const matches = league.rounds.flatMap((round) => round.matches);
    expect(matches).toHaveLength(190);
    expect(matches.every((match) => match.firstGoals === null)).toBe(true);
    expect(leagueInfo(league).matchesTotal).toBe(190);
  });

  it('splits the tiered league into Elite and Challenger single round robins', () => {
    const tiered = createEastAsiaTieredLeague('ea-tier');
    expect(tiered.tier1.teams).toHaveLength(10);
    expect(tiered.tier2.teams).toHaveLength(10);
    expect(tiered.tier1.rounds).toHaveLength(9);
    expect(tiered.tier2.rounds).toHaveLength(9);
    const eliteMatches = tiered.tier1.rounds.flatMap((r) => r.matches);
    const challengerMatches = tiered.tier2.rounds.flatMap((r) => r.matches);
    expect(eliteMatches).toHaveLength(45);
    expect(challengerMatches).toHaveLength(45);
    expect(tiered.tier1.teams[0].name).toBe('Japan');
    expect(tiered.tier2.teams[9].name).toBe('Guam');
  });

  it('builds the qualifying cup shell with correct slot counts', () => {
    const cup = createEastAsiaCup('ea-cup');
    expect(cup.matches).toHaveLength(19);
    expect(cup.rounds.QUALIFYING).toHaveLength(4);
    expect(cup.rounds.ROUND_OF_16).toHaveLength(8);
    expect(cup.rounds.QUARTER_FINALS).toHaveLength(4);
    expect(cup.rounds.SEMI_FINALS).toHaveLength(2);
    expect(cup.rounds.FINAL).toHaveLength(1);

    const r16 = cup.matches.filter((m) => m.round === 'ROUND_OF_16');
    const pendingSlots = r16.filter((m) => !m.firstTeamId || !m.secondTeamId);
    expect(pendingSlots).toHaveLength(4);
    // Seeds 1–7 and 9–12 are placed; only the four qualifier slots wait.
    const placedSeeds = r16
      .flatMap((m) => [m.firstSource, m.secondSource])
      .filter((s): s is string => Boolean(s?.startsWith('Seed')));
    expect(placedSeeds).toHaveLength(12);
  });

  it('propagates qualifying winners into the round of 16 and completes', () => {
    let cup = createEastAsiaCup('ea-cup-run');
    cup = simulateEastAsiaCupRound(cup, 'QUALIFYING');
    const r16 = cup.matches.filter((m) => m.round === 'ROUND_OF_16');
    expect(r16.every((m) => m.firstTeamId && m.secondTeamId)).toBe(true);

    cup = simulateWholeEastAsiaCup(cup);
    const info = eastAsiaCupInfo(cup);
    expect(info.complete).toBe(true);
    expect(info.matchesPlayed).toBe(19);
    expect(cup.championTeamId).toBeDefined();
    const final = cup.matches.find((m) => m.id === 'ea-f-1');
    expect(cup.championTeamId).toBe(final?.winnerTeamId);
  });

  it('is deterministic for the same seed', () => {
    const run = () => simulateWholeEastAsiaCup(createEastAsiaCup('ea-cup-det'));
    expect(run()).toEqual(run());
    const leagueRun = () => simulateWholeLeague(createEastAsiaLeague('ea-det'));
    expect(leagueRun()).toEqual(leagueRun());
  });
});

describe('east–west four-division championship', () => {
  it('splits each conference into Divisions A–D with near-equal sizes', async () => {
    const { createEastWestFourDivisionChampionship } =
      await import('../src/divisions.js');
    const tournament = createEastWestFourDivisionChampionship('ew4-test');
    expect(tournament.conferences).toHaveLength(2);
    for (const conference of tournament.conferences) {
      expect(conference.divisions.map((d) => d.id)).toEqual([
        'A',
        'B',
        'C',
        'D'
      ]);
      const sizes = conference.divisions.map((d) => d.league.teams.length);
      const total = sizes.reduce((a, b) => a + b, 0);
      for (const size of sizes) {
        expect(Math.abs(size - total / 4)).toBeLessThanOrEqual(1);
      }
    }
    const east = tournament.conferences.find((c) => c.id === 'east');
    const west = tournament.conferences.find((c) => c.id === 'west');
    expect(east?.divisions.map((d) => d.league.teams.length)).toEqual([
      6, 6, 6, 6
    ]);
    expect(west?.divisions.map((d) => d.league.teams.length)).toEqual([
      6, 6, 6, 5
    ]);
  });

  it('fields two cross-conference semi-finals and a final fed by Division A qualifiers', async () => {
    const {
      createEastWestFourDivisionChampionship,
      simulateWholeDivisionalChampionship,
      divisionalChampionshipInfo
    } = await import('../src/divisions.js');
    const tournament = createEastWestFourDivisionChampionship('ew4-test');
    expect(tournament.matches.map((m) => m.stage)).toEqual([
      'CHAMPIONSHIP_SEMI_FINAL',
      'CHAMPIONSHIP_SEMI_FINAL',
      'FINAL'
    ]);
    const csf1 = tournament.matches.find((m) => m.id === 'ew4-csf-1');
    expect(csf1?.firstSource).toBe('East Division A #1');
    expect(csf1?.secondSource).toBe('West Division A #2');

    const done = simulateWholeDivisionalChampionship(tournament);
    const info = divisionalChampionshipInfo(done);
    expect(info.complete).toBe(true);
    expect(done.championTeamId).toBeDefined();
    const final = done.matches.find((m) => m.stage === 'FINAL');
    expect(done.championTeamId).toBe(final?.winnerTeamId);
    // Semi-final winners must come from Division A standings.
    for (const match of done.matches.filter(
      (m) => m.stage === 'CHAMPIONSHIP_SEMI_FINAL'
    )) {
      for (const teamId of [match.firstTeamId, match.secondTeamId]) {
        const inDivisionA = tournament.conferences.some((conference) =>
          conference.divisions
            .find((d) => d.id === 'A')
            ?.league.teams.some((team) => team.id === teamId)
        );
        expect(inDivisionA).toBe(true);
      }
    }
  });
});

describe('four-conference two-division championship', () => {
  it('splits every conference into Elite and Challenger', async () => {
    const { createSouthCentralTwoDivisionChampionship } =
      await import('../src/divisions.js');
    const tournament = createSouthCentralTwoDivisionChampionship('sc2-test');
    expect(tournament.conferences.map((c) => c.id)).toEqual([
      'east',
      'west',
      'south',
      'central'
    ]);
    for (const conference of tournament.conferences) {
      expect(conference.divisions.map((d) => d.label)).toEqual([
        'Elite',
        'Challenger'
      ]);
      const [elite, challenger] = conference.divisions.map(
        (d) => d.league.teams.length
      );
      expect(elite).toBe(Math.ceil((elite + challenger) / 2));
    }
    const east = tournament.conferences.find((c) => c.id === 'east');
    expect(east?.divisions.map((d) => d.league.teams.length)).toEqual([6, 5]);
  });

  it('fields a cross-conference quarter-final, semi-final and final bracket', async () => {
    const {
      createSouthCentralTwoDivisionChampionship,
      simulateWholeDivisionalChampionship,
      divisionalChampionshipInfo
    } = await import('../src/divisions.js');
    const tournament = createSouthCentralTwoDivisionChampionship('sc2-test');
    expect(tournament.matches).toHaveLength(7);
    expect(
      tournament.matches.filter((m) => m.stage === 'QUARTER_FINALS')
    ).toHaveLength(4);
    const qf1 = tournament.matches.find((m) => m.id === 'sc2-qf-1');
    expect(qf1?.firstSource).toBe('East Elite #1');
    expect(qf1?.secondSource).toBe('Southeast Elite #2');

    const done = simulateWholeDivisionalChampionship(tournament);
    const info = divisionalChampionshipInfo(done);
    expect(info.complete).toBe(true);
    const final = done.matches.find((m) => m.stage === 'FINAL');
    expect(done.championTeamId).toBe(final?.winnerTeamId);
    // Every knockout participant must come from an Elite division.
    for (const match of done.matches.filter((m) => m.stage !== 'FINAL')) {
      for (const teamId of [match.firstTeamId, match.secondTeamId]) {
        if (!teamId) continue;
        const inElite = tournament.conferences.some((conference) =>
          conference.divisions
            .find((d) => d.id === 'A')
            ?.league.teams.some((team) => team.id === teamId)
        );
        expect(inElite).toBe(true);
      }
    }
  });

  it('is deterministic for the same seed', async () => {
    const {
      createEastWestFourDivisionChampionship,
      createSouthCentralTwoDivisionChampionship,
      simulateWholeDivisionalChampionship
    } = await import('../src/divisions.js');
    const run = () =>
      simulateWholeDivisionalChampionship(
        createEastWestFourDivisionChampionship('det')
      );
    expect(run()).toEqual(run());
    const runSc = () =>
      simulateWholeDivisionalChampionship(
        createSouthCentralTwoDivisionChampionship('det')
      );
    expect(runSc()).toEqual(runSc());
  });
});

describe('four-conference cup', () => {
  it('builds the qualifying + round-of-32 shell with correct slot counts', async () => {
    const { createFourConferenceCup } = await import('../src/confcup.js');
    const cup = createFourConferenceCup('afccup');
    expect(cup.matches).toHaveLength(46);
    expect(cup.rounds.QUALIFYING).toHaveLength(15);
    expect(cup.rounds.ROUND_OF_32).toHaveLength(16);
    expect(cup.rounds.ROUND_OF_16).toHaveLength(8);
    expect(cup.rounds.QUARTER_FINALS).toHaveLength(4);
    expect(cup.rounds.SEMI_FINALS).toHaveLength(2);
    expect(cup.rounds.FINAL).toHaveLength(1);

    // Seeds 1–17 are placed in the round of 32; the 15 qualifier slots wait.
    const r32 = cup.matches.filter((m) => m.round === 'ROUND_OF_32');
    const pendingSlots = r32.filter((m) => !m.firstTeamId || !m.secondTeamId);
    expect(pendingSlots).toHaveLength(15);
    const placedSeeds = r32
      .flatMap((m) => [m.firstSource, m.secondSource])
      .filter((s): s is string => Boolean(s?.startsWith('Seed')));
    expect(placedSeeds).toHaveLength(17);
  });

  it('propagates qualifying winners into the round of 32 and completes', async () => {
    const {
      createFourConferenceCup,
      simulateConferenceCupRound,
      simulateWholeConferenceCup,
      conferenceCupInfo
    } = await import('../src/confcup.js');
    let cup = createFourConferenceCup('afccup-run');
    cup = simulateConferenceCupRound(cup, 'QUALIFYING');
    const r32 = cup.matches.filter((m) => m.round === 'ROUND_OF_32');
    expect(r32.every((m) => m.firstTeamId && m.secondTeamId)).toBe(true);

    cup = simulateWholeConferenceCup(cup);
    const info = conferenceCupInfo(cup);
    expect(info.complete).toBe(true);
    expect(info.matchesPlayed).toBe(46);
    expect(cup.championTeamId).toBeDefined();
    const final = cup.matches.find((m) => m.id === 'afccup-f-1');
    expect(cup.championTeamId).toBe(final?.winnerTeamId);
  });

  it('is deterministic for the same seed', async () => {
    const { createFourConferenceCup, simulateWholeConferenceCup } =
      await import('../src/confcup.js');
    const run = () =>
      simulateWholeConferenceCup(createFourConferenceCup('afccup-det'));
    expect(run()).toEqual(run());
  });
});

describe('east–west two-division championship', () => {
  it('splits each conference into Elite and Challenger divisions', async () => {
    const { createEastWestTwoDivisionChampionship } =
      await import('../src/divisions.js');
    const tournament = createEastWestTwoDivisionChampionship('ew2-det');
    expect(tournament.conferences).toHaveLength(2);
    for (const conference of tournament.conferences) {
      expect(conference.divisions.map((d) => d.id)).toEqual(['A', 'B']);
      expect(conference.divisions.map((d) => d.label)).toEqual([
        'Elite',
        'Challenger'
      ]);
    }
    const sizes = tournament.conferences.map((conference) =>
      conference.divisions.map((division) => division.league.teams.length)
    );
    expect(sizes).toEqual([
      [12, 12],
      [12, 11]
    ]);
    expect(tournament.matches.map((m) => m.id)).toEqual([
      'ew2-p-1',
      'ew2-p-2',
      'ew2-p-3',
      'ew2-p-4',
      'ew2-qf-1',
      'ew2-qf-2',
      'ew2-qf-3',
      'ew2-qf-4',
      'ew2-sf-1',
      'ew2-sf-2',
      'ew2-f-1'
    ]);
    const stages = tournament.matches.map((m) => m.stage);
    expect(stages).toEqual([
      'PLAYOFF',
      'PLAYOFF',
      'PLAYOFF',
      'PLAYOFF',
      'QUARTER_FINALS',
      'QUARTER_FINALS',
      'QUARTER_FINALS',
      'QUARTER_FINALS',
      'SEMI_FINALS',
      'SEMI_FINALS',
      'FINAL'
    ]);
  });

  it('is deterministic for the same seed', async () => {
    const {
      createEastWestTwoDivisionChampionship,
      simulateWholeDivisionalChampionship
    } = await import('../src/divisions.js');
    const run = () =>
      simulateWholeDivisionalChampionship(
        createEastWestTwoDivisionChampionship('ew2-run')
      );
    const done = run();
    expect(done).toEqual(run());
    expect(done.championTeamId).toBeDefined();
  });
});
