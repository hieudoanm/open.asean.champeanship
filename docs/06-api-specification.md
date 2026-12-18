# 06 — API Specification

All exports come from `@open.asean.championship/simulation`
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

## East Asia (`eastasia.ts`)

```ts
EAST_ASIA_TEAMS: readonly AseanTeam[]       // 20 teams, FIFA-rank order
createEastAsiaLeague(seed?, teams?): LeagueTournament
createEastAsiaTieredLeague(seed?, teams?): TieredLeagueTournament
createEastAsiaCup(seed?, teams?): EastAsiaCupTournament
simulateEastAsiaCupMatch(cup, matchId, variance?): EastAsiaCupTournament
simulateEastAsiaCupRound(cup, round, variance?): EastAsiaCupTournament
simulateWholeEastAsiaCup(cup, variance?): EastAsiaCupTournament
eastAsiaCupInfo(cup): { matchesPlayed, matchesTotal, complete,
                        championTeamId?, currentRound }
```

- The cup fields 20 teams: seeds 1–12 advance to the round of 16; seeds
  13–20 play four qualifying ties (13v20, 14v19, 15v18, 16v17) whose
  winners join the round of 16.
- League and tiered variants reuse the standard league simulators over
  the 20-team pool (single round robin; Elite top-10 / Challengers
  bottom-10 tiers).

## Conferences (`conferences.ts`)

```ts
CONFERENCE_TEAMS: readonly AseanTeam[]     // 47 AFC member associations
CONFERENCE_STAGE_LABELS: Record<ConferenceStage, string>
createEastWestConferenceChampionship(seed?, teams?): ConferenceTournament
createFourConferenceChampionship(seed?, teams?): ConferenceTournament
simulateConferenceLeagueMatch(t, conferenceId, roundIndex, matchIndex, variance?)
simulateConferenceLeagueRound(t, roundIndex, variance?)
simulateWholeConferenceLeague(t, variance?)
simulateConferenceMatch(t, matchId, variance?)
simulateConferenceStage(t, stage, variance?)
simulateEntireConferenceKnockout(t, variance?)
simulateWholeConferenceChampionship(t, variance?)
conferenceChampionshipInfo(t): { leagueMatchesPlayed, leagueMatchesTotal,
  knockoutMatchesPlayed, knockoutMatchesTotal, roundsTotal,
  currentRoundIndex, currentStage, leagueComplete, complete,
  championTeamId? }
```

- `EAST_WEST` layout: East (23, one bye per round) and West (24)
  conferences; positions 1–12 auto-advance, 13–20 play four playoffs.
- `EAST_WEST_SOUTH_CENTRAL` layout: East (11, includes Bangladesh `*`),
  Southeast (12 AFF), West (12 WAFF), Central South (12 CAFA+SAFF);
  positions 1–6 auto-advance, 7–10 play two playoffs.
- Knockout matches carry `firstQualifier`/`secondQualifier`
  (`{conferenceId, divisionId, position}`) or `winnerTarget`
  (`{matchId, slot}`) references; propagation resolves them as league
  standings and upstream matches complete.

## Divisional (`divisions.ts`)

```ts
divisionalStageSequence(tournament): ConferenceStage[]
createEastWestDivisionChampionship(seed?, teams?): DivisionalTournament   // A/B/C per conference
createEastWestTwoDivisionChampionship(seed?, teams?): DivisionalTournament // Elite/Challenger ×2 conferences
createEastWestFourDivisionChampionship(seed?, teams?): DivisionalTournament // A–D per conference
createSouthCentralTwoDivisionChampionship(seed?, teams?): DivisionalTournament // Elite/Challenger ×4
simulateDivisionalLeagueMatch(t, conferenceId, divisionId, roundIndex, matchIndex, variance?)
simulateDivisionalLeagueRound(t, roundIndex, variance?)
simulateWholeDivisionalLeague(t, variance?)
simulateDivisionalMatch(t, matchId, variance?)
simulateDivisionalStage(t, stage, variance?)
simulateEntireDivisionalKnockout(t, variance?)
simulateWholeDivisionalChampionship(t, variance?)
divisionalChampionshipInfo(t): same shape as conferenceChampionshipInfo
```

- Promotion/relegation are season outcomes only — division membership is
  fixed; the UI marks top-N (promoted/qualified) and bottom-N (relegated)
  rows once each division completes.
- Knockout qualification flows through `LeagueQualifier` references on
  `ConferenceMatch`.

## Four-conference cup (`confcup.ts`)

```ts
CONFERENCE_CUP_TEAM_COUNT = 47
CONFERENCE_CUP_AUTO_SEEDS = 17
CONFERENCE_CUP_ROUND_SEQUENCE / CONFERENCE_CUP_ROUND_LABELS
createFourConferenceCup(seed?, teams?): ConferenceCupTournament
simulateConferenceCupMatch(t, matchId, variance?)
simulateConferenceCupRound(t, round, variance?)
simulateWholeConferenceCup(t, variance?)
conferenceCupInfo(t): { matchesPlayed, matchesTotal, currentRound,
  currentRoundLabel, complete, championTeamId?, goals, averageGoals }
```

- Rounds: `QUALIFYING` (15 ties, seeds 18v47 … 32v33) →
  `ROUND_OF_32` (16) → `ROUND_OF_16` (8) → `QUARTER_FINALS` (4) →
  `SEMI_FINALS` (2) → `FINAL` (1) — 46 decisive single-leg matches.
- Seeds 1–17 are placed directly in the round of 32; qualifying winners
  fill seed slots 18–32 via a seeded bracket order that keeps the top
  seeds apart until the final.
- `ConferenceCupMatch` mirrors `EastAsiaCupMatch` (scores, ET, penalties,
  xG, winner, `decidedBy`); `ConferenceCupTournament` mirrors
  `EastAsiaCupTournament` with `format: 'CONFERENCE_CUP'`.
