# 07 — UI/UX Design

## Routes

| Route                     | Page                      | Content                                         |
| ------------------------- | ------------------------- | ----------------------------------------------- |
| `/`                       | Marketing                 | Hero, features, FAQ-style format accordion, CTA |
| `/simulation`             | Hub                       | League / Cup chooser cards (3 formats each)     |
| `/simulation/league`      | Hub                       | All / Tier / Top 8 chooser cards                |
| `/simulation/league/all`  | `LeagueApp`               | 11-team round robin                             |
| `/simulation/league/tier` | `TierLeagueApp`           | Tier 1 + Tier 2 side-by-side panels (double RR) |
| `/simulation/league/top8` | `TopEightApp`             | Qualifying RR + top-8 final RR panels           |
| `/simulation/cup`         | Hub                       | Single / Double / League-phase chooser cards    |
| `/simulation/cup/single`  | `CupApp`                  | Preliminary → QF → SF → F bracket               |
| `/simulation/cup/double`  | `DoubleEliminationCupApp` | Winners + losers brackets, 4 sections           |
| `/simulation/cup/league`  | `LeaguePhaseCupApp`       | Grouped league table + knockout tie cards       |

All simulator routes are client components; data loads from
`localStorage` after mount (skeleton shown meanwhile).

## Shared patterns

- **Control card** (top of every app): Variance select, Seed input +
  Random on the left; Export (primary) / Import on the right. Bottom row:
  New tournament (ghost, left) and the simulate group — "Simulate league/
  cup" end-to-end is `btn-primary`, per-round is `btn-sm` (right).
- **Stat tiles**: bordered `bg-base-100` cards for Matches
  `played/total`, Rounds, Format/Tiers; dark `bg-primary` card for
  Champion(s). Monochrome only — no gray fills.
- **Tabs**: `tabs tabs-boxed` pill switcher — LeaguePanel uses
  Standings / Fixtures / Teams (with optional `teamBadges` group chips,
  `teamGroups` team-card grouping, and `standingsPreviewCount` for a
  top-N table with a "Show full table" toggle); TierLeagueApp shares one
  tab + round selector across all tier panels; LeaguePhaseCupApp renders
  the league panel followed by knockout tie cards inline.
- **Flags**: team names render with flag emoji via `src/lib/flags.ts`
  (FIFA `countryCode` → ISO alpha-2 → regional indicators) in standings,
  fixtures, team cards, and cup tie cards.
- **Theme**: monochrome DaisyUI (`light`/`dark` via `ThemeToggle` in the
  shared navbar); red (`text-error`) only for real errors; borders and
  dividers carry the gray.

## LeaguePanel (shared by league + tiered)

- **Standings** — full table: `#`, Team (+ flag emoji, FIFA rank
  subtext, optional group badge), P, W/D/L, GF, GA, GD, Pts. Champion row
  highlighted when complete.
- **Fixtures** — left rail of round buttons `R1..Rn`; selected round
  shows bye banner (`Round n bye: <team>` or `None`) and match cards:
  first side, score box (`vs` until played), second side, and either a
  per-match **Simulate** button (unplayed) or xG line (played).
- **Teams** — card grid: name, `ASEAN seed i · CC`, `FIFA #rank` badge,
  rating points + rated matches tiles.

## CupApp

- Bracket columns per round (Preliminary / Quarter-finals / Semi-finals /
  Final); each tie card shows both teams (or `firstSource`/`secondSource`
  labels like "Winner preliminary 3" while slots are empty), score incl.
  ET/pens, winner emphasis, per-match Simulate gated by `cupMatchReady`,
  and round-level "Simulate <round label>" buttons.
- Status line shows `Complete` + champion when done.

## Persistence & files

- `localStorage`: `asean-league-v2`, `asean-tiered-league-v3`,
  `asean-top-eight-v2`, `asean-league-phase-cup-v4`, `asean-cup-v2`,
  `asean-double-elimination-cup-v2` — JSON-serialized tournament state,
  restored on load, written on every state change (guarded try/catch).
- Export downloads `asean-<format>-<seed>.json`; Import accepts the same
  JSON via file picker with parse-error messaging.
