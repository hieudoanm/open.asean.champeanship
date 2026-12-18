# 02 — Features

## `packages/simulation` — engine

| Feature                   | API                                                                                                                                      | Notes                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Ranking snapshot          | `ASEAN_TEAMS`, `RANKING_SNAPSHOT_DATE`                                                                                                   | Generated; 11 teams sorted by FIFA rank                                                               |
| Team ratings              | `ratingsFor(team)`                                                                                                                       | Rank (45%) + points (55%) blend, clamped 52–97; per-team hash variance for attack/defense/GK          |
| Expected goals            | `expectedGoals(att, def)`                                                                                                                | `1.34 · e^((atk−def)/25)`, clamped                                                                    |
| Match simulation          | `simulateMatch(first, second, seed, decisive, variance?)`                                                                                | Poisson goals (cap 12); decisive adds ET (λ×0.34) then 5-kick shootout with early termination         |
| Schedule generator        | `roundRobinSchedule(count)`                                                                                                              | Circle method; returns matches + bye index per round                                                  |
| League                    | `createLeague`, `simulateLeagueMatch/Round/Whole`, `leagueStandings`, `leagueInfo`                                                       | 11 teams / 11 rounds / 55 matches                                                                     |
| Tiered league             | `createTieredLeague`, `simulateTieredLeagueRound`, `simulateWholeTieredLeague`, `tieredLeagueInfo`                                       | Tiers of 6 + 5, double round robin each, lockstep rounds                                              |
| Top-eight                 | `createTopEight`, `simulateTopEight{,Final}Match/Round`, `simulateWholeTopEight{,Final}`, `topEightInfo`                                 | Ranks 1–7 auto + 8–11 playoff RR → top-8 final RR for the champion                                    |
| Cup                       | `createCup`, `cupMatchReady`, `simulateCupMatch/Round/Whole`, `cupInfo`                                                                  | Prelim → QF → SF → F; automatic bracket propagation                                                   |
| League-phase cup          | `createLeaguePhaseCup`, `simulateLeaguePhaseMatch/Round/Leg/Tie/Whole/Knockout`, `leaguePhaseCupInfo`                                    | two odd/even-seeded groups of 6; combined table → 1–2 auto + 3–6 playoffs → one-legged SF + neutral F |
| East Asia cup/league/tier | `createEastAsia{League,TieredLeague,Cup}`, `simulate*`, `eastAsiaCupInfo`                                                                | 20-team field; cup has seeds 1–12 auto + 13–20 qualifying                                             |
| Conferences               | `create{EastWest,Four}ConferenceChampionship`, `simulateConference*`, `conferenceChampionshipInfo`                                       | East–West and four-conference layouts; playoffs → conference brackets → final                         |
| Divisional                | `create{EastWestDivision,EastWestFourDivision,SouthCentralTwoDivision}Championship`, `simulateDivisional*`, `divisionalChampionshipInfo` | seeded multi-division leagues with promotion/relegation markers and qualifier propagation             |
| Four-conf cup             | `createFourConferenceCup`, `simulateConferenceCup{Match,Round,Whole}`, `conferenceCupInfo`                                               | 47 teams; seeds 1–17 → R32, seeds 18–47 → 15 qualifying ties → single-elim                            |
| Deterministic RNG         | `hashString`, `createRng`, `poisson`, `clamp`                                                                                            | FNV-1a hash + mulberry-style PRNG                                                                     |

## `packages/landing` — site

| Feature            | Location                                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketing landing  | `src/app/page.tsx` — hero, feature grid, format links                                                                                                                   |
| Hub: format choice | `src/app/simulation/page.tsx` (five groups, sixteen formats)                                                                                                            |
| Hub: league type   | `src/app/simulation/league/page.tsx` (All / Tier / Top 8)                                                                                                               |
| League app         | `src/components/simulation/LeagueApp.tsx` — controls + `LeaguePanel`                                                                                                    |
| Tiered league app  | `src/components/simulation/TierLeagueApp.tsx` — shared `LeaguePanel` per tier                                                                                           |
| Top-eight app      | `src/components/simulation/TopEightApp.tsx` — auto-qualified grid + playoff `LeaguePanel`                                                                               |
| League-phase app   | `src/components/simulation/LeaguePhaseCupApp.tsx` — league panel + knockout tie cards                                                                                   |
| Shared league UI   | `src/components/simulation/LeaguePanel.tsx` — stats cards, standings/fixtures/teams tabs                                                                                |
| East Asia apps     | `EastAsiaLeagueApp`-style reuse of `LeagueApp`/`TierLeagueApp` + `EastAsiaCupApp`                                                                                       |
| Conference apps    | `ConferenceApp.tsx` (1-division layouts), `DivisionalConferenceApp.tsx` (`ew2`/`ew3`/`ew4`/`sc2` variants), `FourConferenceCupApp.tsx` (qualifying row + knockout rows) |
| Shared bits        | `TeamLabel.tsx` (two-line flag+code/name), `SimulationHeader.tsx` (back button + title + description)                                                                   |
| Cup app            | `src/components/simulation/CupApp.tsx` — bracket columns, per-match sim, round sim                                                                                      |
| Flag emoji         | `src/lib/flags.ts` — FIFA country code → flag emoji, applied to team names across league/cup UIs                                                                        |
| Persistence        | `localStorage` keys per format (`asean-*`, `east-asia-*`, `afc-*`)                                                                                                      |
| Import/export      | JSON download/upload of the serialized tournament                                                                                                                       |

## `packages/data` — pipeline

| Feature                                                                          | Detail                                                                                                                                  |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `sync_asean.py` / `sync_asian.py` / `sync_east_asean.py` / `sync_conferences.py` | Parse upstream `rankings.ts` → write CSV + JSON + regenerated `src/{rankings,asian-rankings,east-asia-rankings,conference-rankings}.ts` |
| `sync-data.mjs`                                                                  | Mirrors all `json/*_teams.json` → `packages/landing/src/data/` on `dev`/`build`                                                         |
| `pnpm rankings:sync`                                                             | Root script → runs both sync scripts in `packages/data`                                                                                 |

## Cross-cutting

- **Determinism** — same seed reproduces every score; match seeds are
  `${tournament.seed}:${match.id}`.
- **Immutability** — every simulate function returns a new state object
  (`structuredClone` where needed); React state stays referentially clean.
- **Static export** — `output: 'export'`, `basePath`/`assetPrefix`
  `/open.asean.championship` in production only.
