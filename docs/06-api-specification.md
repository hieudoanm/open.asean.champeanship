# 06 — API Specification

All exports come from `@open.asean.champeashing/simulation`
(`packages/simulation/src/index.ts` re-exports every module).

## Constants

```ts
ASEAN_TEAMS: readonly AseanTeam[]        // 11 teams, FIFA-rank order
ASEAN_TEAM_COUNT = 11
RANKING_SNAPSHOT_DATE = '2026-11-18'
RANKING_SOURCE: string                   // upstream FIFA API URL
ASEAN_LEAGUE_TEAMS = 11
ASEAN_LEAGUE_ROUNDS = 11
ASEAN_LEAGUE_MATCHES = 55
DEFAULT_MATCH_VARIANCE = 0.35
CUP_ROUND_SEQUENCE: readonly CupRound[]  // PRELIMINARY → QF → SF → FINAL
CUP_ROUND_LABELS: Record<CupRound, string>
```

## Random / ratings

```ts
hashString(value: string): number            // FNV-1a → uint32
createRng(seed: string): () => number        // deterministic PRNG in [0,1)
poisson(lambda: number, rng: () => number): number
clamp(value: number, min: number, max: number): number

ratingsFor(team: AseanTeam): TeamRatings     // {overall, attack, defense, goalkeeper}
expectedGoals(attack, defending): number
```

## Match

```ts
simulateMatch(
  first: AseanTeam,
  second: AseanTeam,
  seed: string,        // callers pass `${tournament.seed}:${match.id}`
  decisive: boolean,   // false = draws allowed (league); true = ET+pens (cup)
  variance?: number    // match-day xG jitter; default DEFAULT_MATCH_VARIANCE (0.35)
): Scoreline
```

Behaviour:

- xG per side via `expectedGoals`; there is no venue term — every match
  is played at one neutral host venue.
- `variance` scales a per-match `exp(±variance·0.9)` multiplier on each
  side's xG (two draws from the match RNG before the Poisson samples),
  producing upsets; `0` disables it.
- Goals ~ Poisson(λ), capped at 12.
- `decisive && level` → extra time: two more Poisson draws at `λ × 0.34`,
  added to the 90' score; `decidedBy = 'EXTRA_TIME'` if it separates.
- Still level → penalties: 5 kicks per side, per-kick probability
  `0.73 ± (oppGK − GK)/400` clamped to [0.66, 0.8], early termination when
  mathematically decided, sudden death until different; `decidedBy =
'PENALTIES'`.
- `winnerSide` set only for decisive matches.

## League

```ts
roundRobinSchedule(count: number): { matches: [number, number][]; bye: number | null }[]
createLeague(seed?, teams?): LeagueTournament
createTieredLeague(seed?, teams?): TieredLeagueTournament   // tiers of 6 + 5, double RR each
createTopEight(seed?, teams?): TopEightTournament             // ranks 1–7 auto + 8–11 playoff

simulateLeagueMatch(league, roundIndex, matchIndex, variance?): LeagueTournament
simulateLeagueRound(league, roundIndex, variance?): LeagueTournament
simulateWholeLeague(league, variance?): LeagueTournament

simulateTieredLeagueRound(tiered, roundIndex, variance?): TieredLeagueTournament
simulateWholeTieredLeague(tiered, variance?): TieredLeagueTournament

leagueStandings(league): LeagueStanding[]
leagueInfo(league): { matchesPlayed, matchesTotal, roundsTotal,
                      currentRoundIndex: number | null, complete,
                      championTeamId?: string }
tieredLeagueInfo(tiered): same + tier1Info, tier2Info, tier2WinnerTeamId?
```

- All functions are pure: input is never mutated; `null` scores mark
  unplayed matches; re-simulating a played match returns the input.
- `roundRobinSchedule` implements the circle method; a distance-based
  rule only fixes the display order of the two sides — there is no
  home/away concept.

## Cup

```ts
createCup(seed?, teams?): CupTournament
cupMatchReady(match: CupMatch): boolean
simulateCupMatch(cup, matchId, variance?): CupTournament
simulateCupRound(cup, round: CupRound, variance?): CupTournament
simulateWholeCup(cup, variance?): CupTournament
cupInfo(cup): { matchesPlayed, matchesTotal, currentRound,
                currentRoundLabel, complete, championTeamId?, goals,
                averageGoals }
```

- `createCup` builds all 10 matches up-front: 3 preliminaries (6v11,
  7v10, 8v9), 4 QFs, 2 SFs, 1 F. QF/SF/F opponent slots start empty and
  are filled by `propagateCup` as winners are decided.
- `simulateCupMatch` uses `decisive: true`; records score + ET/pens +
  `winnerTeamId`, then propagates the winner into the next bracket slot
  and refreshes status/champion.
- `cupMatchReady` = both slots filled and not completed — the UI gates
  the Simulate button on it.

## Errors

Engine functions throw `Error` on invalid input (unknown match id,
wrong team count, unplayed league match reference). UI catches import
errors only; simulation calls on valid state do not throw.

## Top eight

```ts
simulateTopEightMatch/Round(tournament, roundIndex, ..., variance?)   // playoff stage
simulateTopEightFinalMatch/Round(tournament, roundIndex, ..., variance?) // final stage
simulateWholeTopEight / simulateWholeTopEightFinal / simulateEntireTopEight
topEightInfo(tournament): { playoff, final?, qualifiedCount, finalStarted,
                            complete, championTeamId? }

The 8-team final league is generated automatically once the playoff
produces its winner; final simulators are no-ops until then.
```

## League-phase cup

```ts
createLeaguePhaseCup(seed?, teams?): LeaguePhaseCupTournament  // 11 ASEAN + Australia
simulateLeaguePhaseMatch(cup, roundIndex, matchIndex, variance?): LeaguePhaseCupTournament
simulateLeaguePhaseRound(cup, roundIndex, variance?): LeaguePhaseCupTournament
simulateWholeLeaguePhase(cup, variance?): LeaguePhaseCupTournament
simulateLeaguePhaseLeg(cup, tieId, legIndex, variance?): LeaguePhaseCupTournament
simulateLeaguePhaseTie(cup, tieId, variance?): LeaguePhaseCupTournament
simulateEntireLeaguePhaseKnockout(cup, variance?): LeaguePhaseCupTournament
leaguePhaseCupInfo(cup): { league, legsPlayed, legsTotal, tiesDecided,
                           tiesTotal, knockoutStarted, complete, championTeamId? }
```

- Every mutator ends with `advance()`: once the 30-match league phase
  completes, positions 3–6 fill the one-off playoffs; playoff winners join
  auto-advanced positions 1–2 in the semi-finals; completed semis feed the
  neutral final.
- Playoff pairing is fixed as 3v6 and 4v5. SF1 is seed 1 v winner of 4v5;
  SF2 is seed 2 v winner of 3v6.
- Every playoff, semi-final, and final tie is a single decisive leg; level
  matches trigger extra time then penalties.
