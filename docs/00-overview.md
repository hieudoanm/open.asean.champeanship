# 00 — Overview

## Product

**open.asian.championship** is a deterministic football championship
simulator. It combines the frozen FIFA world-ranking snapshot used by
`open.fifa.world.cup` with a framework-free TypeScript engine and a static
Next.js site, letting anyone replay entire championships — league and cup
formats, 20-team East Asia variants, and five AFC-wide conference systems —
in the browser with a single seed.

## Field

Three team pools, all drawn from the same FIFA ranking snapshot and ordered
by FIFA rank:

- **ASEAN** — exactly **11 teams**, the ASEAN associations present in the
  snapshot (the league-phase cup adds invited Australia as a 12th side).
- **East Asia + ASEAN** — **20 teams**: the 11 ASEAN sides plus nine East
  Asian associations (Japan, South Korea, China, Hong Kong, North Korea,
  Chinese Taipei, Macau, Mongolia, Guam).
- **AFC** — **47 teams**: every AFC member association, grouped into
  conferences (East–West, or East / West / Southeast / Central South).

The ASEAN eleven:

| #   | Team        | FIFA rank (snapshot 2026-11-18) |
| --- | ----------- | ------------------------------- |
| 1   | Thailand    | 90                              |
| 2   | Vietnam     | ~100                            |
| 3   | Indonesia   | ~150                            |
| 4   | Malaysia    | ~160                            |
| 5   | Philippines | ~170                            |
| 6   | Singapore   | ~180                            |
| 7   | Myanmar     | ~190                            |
| 8   | Cambodia    | ~195                            |
| 9   | Laos        | ~200                            |
| 10  | Brunei      | ~205                            |
| 11  | Timor-Leste | ~210                            |

(Ranks above are indicative — the generated `rankings.ts` is the source of
truth.)

## Formats

| Format              | Route                                                        | Structure                                                                                                                                       | Matches    |
| ------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| League — All        | `/simulation/league/all`                                     | Single round robin, 11 rounds, one bye per round                                                                                                | 55         |
| League — Tier       | `/simulation/league/tier`                                    | Elite = ranks 1–6, Challenger = ranks 7–11; double round robin each                                                                             | 50 (30+20) |
| League — top 8      | `/simulation/league/top8`                                    | Ranks 1–7 auto + ranks 8–11 playoff → top-8 single round robin                                                                                  | 34 (6+28)  |
| Cup — single        | `/simulation/cup/single`                                     | Preliminary round → QF → SF → F                                                                                                                 | 10         |
| Cup — double        | `/simulation/cup/double`                                     | Same seeding; double-elim bracket from QF, GF + reset                                                                                           | 17–18      |
| Cup — league phase  | `/simulation/cup/league`                                     | Two odd/even-seeded groups of 6; combined table → 1–2 auto + 3–6 playoffs → one-legged SF + neutral F                                           | 30 + 5     |
| East Asia — All     | `/simulation/east-asia/league`                               | Single round robin over 20 teams (11 ASEAN + 9 East Asian)                                                                                      | 190        |
| East Asia — Tier    | `/simulation/east-asia/tier`                                 | Elite (top 10) + Challengers (bottom 10), single RR each                                                                                        | 45 + 45    |
| East Asia — Cup     | `/simulation/east-asia/cup`                                  | Seeds 1–12 to R16; seeds 13–20 play four qualifying ties                                                                                        | 19         |
| AFC East–West 1-div | `/simulation/conferences/east-west/1-division`               | East 23 / West 24 conference RR; 1–12 auto, 13–20 playoffs; conference brackets + final                                                         | 529 + KO   |
| AFC East–West 3-div | `/simulation/conferences/east-west/3-division`               | A/B/C per conference (8/8/8, 8/8/7); Division A top 4 → conference knockout                                                                     | 161 + KO   |
| AFC East–West 2-div | `/simulation/conferences/east-west/2-division`               | Elite/Challenger per conference (12/12, 12/11); Ch top 2 + 3–6 playoff promote, El bottom 3 demote; cross-conf playoffs → seeded 8-team QF/SF/F | 253 + KO   |
| AFC East–West 4-div | `/simulation/conferences/east-west/4-division`               | A–D per conference (6/6/6/6, 6/6/6/5); adjacent promotion/relegation; A top 2 → cross-conf SF                                                   | 115 + KO   |
| AFC 4-conf 1-div    | `/simulation/conferences/east-west-south-central/1-division` | East/West/Southeast/Central South RR; 1–6 auto, 7–10 playoffs; cross-conf final                                                                 | 253 + KO   |
| AFC 4-conf 2-div    | `/simulation/conferences/east-west-south-central/2-division` | Elite/Challenger per conference; Elite top 2 → cross-conf QF/SF/F                                                                               | 115 + KO   |
| AFC 4-conf cup      | `/simulation/conferences/east-west-south-central/cup`        | Seeds 1–17 → R32; seeds 18–47 play 15 qualifying ties; single-elim R32→F                                                                        | 46         |

Format chooser hubs: `/simulation` (five groups, sixteen formats),
`/simulation/league` (All / Tier / Top 8), `/simulation/cup`
(Single / Double / League phase), `/simulation/east-asia`
(All / Tier / Cup), `/simulation/conferences` (East–West /
East · West · Southeast · Central South), `/simulation/conferences/east-west`
(1 / 2 / 3 / 4 divisions) and `/simulation/conferences/east-west-south-central`
(1 / 2 divisions / cup).

### League rules

- Circle-method round robin; every pair meets exactly once.
- 11 teams → 12 slots → 11 rounds, 5 matches + 1 bye per round.
- The circle-method distance rule only fixes display order; there is no
  home/away concept — every match is between two neutral sides.
- Scoring is classic football: 3 / 1 / 0. Tiebreaks: points → goal
  difference → goals for → better FIFA rank → name.
- Draws are allowed (`decisive: false`).
- **All matches are neutral** — the whole championship is staged in one
  country, so ratings alone decide every score.
- **Match variance** (`DEFAULT_MATCH_VARIANCE = 0.35`) jitters each side's
  xG per match to produce realistic upsets; users can tune it in the UI
  (Calm 0.15 / Balanced 0.35 / Wild 0.6) or via the engine's `variance`
  parameter.

### Tiered league rules (double round robin)

- Top 6 ASEAN teams (by FIFA rank) form **Elite**; bottom 5 form
  **Challenger**.
- Each tier plays a **double round robin**: every pair meets twice (leg
  orientation is display-only — all matches are neutral).
- Elite: 6 teams, 10 rounds × 3 matches = 30 matches, no byes.
- Challenger: 5 teams, 10 rounds × 2 matches + one bye = 20 matches.
- Rounds advance in lockstep via `simulateTieredLeagueRound`.

### Top-eight rules (`/simulation/league/top8`)

- FIFA ranks **1–7 auto-qualify** — they advance without playing.
- Ranks **8–11** play a single round robin playoff (3 rounds, 6 matches,
  no byes); the winner takes the eighth and final berth.
- The resulting **top eight** then play a single round robin final
  (7 rounds, 28 matches, no byes) to crown the champion. The final stage
  is generated automatically once the playoff completes.
- `topEightInfo` reports `qualifiedCount` (7 → 8), `finalStarted`,
  `complete`, and the champion.

### Cup rules

- Seeds 1–5 (FIFA rank order within ASEAN) receive quarter-final byes.
- Seeds 6–11 play three preliminary ties: 6v11, 7v10, 8v9.
- Preliminary winners fill seeds 6, 7, 8 of a standard seeded eight-team
  bracket: QF = 1v8, 4v5, 2v7, 3v6 (winner slots resolved by advancement map).
- Single leg per match at the same neutral venue as the league. Level
  after regulation → extra time (Poisson at 34% of regulation λ) →
  penalties decided by goalkeeper ratings.

#### Double-elimination variant (`/simulation/cup/double`)

- Same 11-team seeding and preliminary round — but preliminary losers are
  **eliminated immediately** (single chance only).
- From the quarter-finals the bracket is true double elimination: QF/SF/WF
  losers drop into a losers bracket (LR1: QF losers, LR2: + SF losers,
  LR3: losers-bracket final, then Losers Final vs the winners-final
  loser), followed by a Grand Final and a conditional Bracket Reset if the
  winners-bracket champion loses the Grand Final.
- 17 matches normally, 18 if the reset is required; every eliminated team
  loses exactly twice except preliminary losers (one loss).

#### League-phase variant (`/simulation/cup/league`)

- The 11 ASEAN teams plus one invited guest — **Australia** (AFC,
  FIFA rank 27) — form a 12-team league phase.
- Odd/even seeding creates two fixture groups of six: Group A receives
  seeds 1/3/5/7/9/11 and Group B receives seeds 2/4/6/8/10/12.
- Teams play a single round robin only inside their fixture group: 5
  rounds, 6 matches per round, 30 matches. No cross-group league matches.
- All twelve teams are ranked in **one combined league table**. Positions
  1–2 auto-advance to the semi-finals, while positions 3–6 contest one-off
  playoffs: 3v6 and 4v5.
- SF1 = seed 1 v winner of 4v5 and SF2 = seed 2 v winner of 3v6. Every
  playoff, semi-final, and final tie is a **single decisive neutral match**;
  winners meet in the final.
- Level knockout matches go to extra time, then penalties.
- Knockout slots auto-fill once the league phase completes
  (`advanceLeaguePhaseCup` runs inside every simulate call); per-leg,
  per-tie, whole-knockout, and whole-phase simulation are all supported.

## Determinism

Every match score derives only from `(tournament seed, match id)` via a
hash-based PRNG (`createRng`). No `Math.random()` or wall-clock inside
`packages/simulation`. Re-running with the same seed reproduces the entire
tournament bit-for-bit — a load-bearing invariant covered by tests.

## Scope

- In scope: engine, sixteen playable formats, landing UI, data pipeline,
  docs, CI.
- Out of scope: real fixtures, real-world results, multi-user, server
  persistence (state lives in the browser only).
