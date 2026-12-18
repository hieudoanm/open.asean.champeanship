# 07 — UI/UX Design

## Routes

| Route                                                            | Page                                        | Content                                             |
| ---------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `/`                                                              | Marketing                                   | Hero, features, format accordion (16 formats), CTA  |
| `/simulation`                                                    | Hub                                         | Five group sections, 14 format cards                |
| `/simulation/league`                                             | Hub                                         | All / Tier / Top 8 chooser cards                    |
| `/simulation/league/all`                                         | `LeagueApp`                                 | 11-team round robin                                 |
| `/simulation/league/tier`                                        | `TierLeagueApp`                             | Elite + Challenger side-by-side panels (double RR)  |
| `/simulation/league/top8`                                        | `TopEightApp`                               | Qualifying RR + top-8 final RR panels               |
| `/simulation/cup`                                                | Hub                                         | Single / Double / League-phase chooser cards        |
| `/simulation/cup/single`                                         | `CupApp`                                    | Preliminary → QF → SF → F bracket                   |
| `/simulation/cup/double`                                         | `DoubleEliminationCupApp`                   | Winners + losers brackets, 4 sections               |
| `/simulation/cup/league`                                         | `LeaguePhaseCupApp`                         | Grouped league table + knockout tie cards           |
| `/simulation/east-asia`                                          | Hub                                         | All / Tier / Cup chooser cards                      |
| `/simulation/east-asia/{league,tier}`                            | `LeagueApp`/`TierLeagueApp`                 | 20-team variants                                    |
| `/simulation/east-asia/cup`                                      | `EastAsiaCupApp`                            | Qualifying round row + R16 → F bracket              |
| `/simulation/conferences`                                        | Hub                                         | East–West / four-conference chooser cards           |
| `/simulation/conferences/east-west`                              | Hub                                         | 1 / 2 / 3 / 4 division chooser cards                |
| `/simulation/conferences/east-west/{1,2,3,4}-division`           | `ConferenceApp` / `DivisionalConferenceApp` | Conference RR or seeded divisions + knockout        |
| `/simulation/conferences/east-west-south-central`                | Hub                                         | 1 / 2 division / cup chooser cards                  |
| `/simulation/conferences/east-west-south-central/{1,2}-division` | `ConferenceApp` / `DivisionalConferenceApp` | Four-conference RR or Elite/Challenger              |
| `/simulation/conferences/east-west-south-central/cup`            | `FourConferenceCupApp`                      | Qualifying row + one row per knockout round → final |

All simulator routes are client components; data loads from
`localStorage` after mount (skeleton shown meanwhile).

## Shared patterns

- **SimulationHeader** (leaf pages): ghost "Back to {parent}" button,
  bold title, muted description — aligned to the app's `max-w-7xl`
  container.
- **Control card** (top of every app): Variance select, Seed input +
  Random on the left; Export / Import (ghost) on the right. Bottom row:
  New league/cup/tournament (`btn-primary`, left) and the simulate group —
  "Simulate league/cup" end-to-end is `btn-primary`, per-round is
  `btn-sm` (right).
- **Stat tiles**: bordered `bg-base-100` cards for Matches
  `played/total`, Rounds, Format/Tiers; dark `bg-primary` card for
  Champion(s). Monochrome only — no gray fills.
- **Tabs**: `tabs tabs-boxed` pill switcher with primary-colored active
  tab — LeaguePanel uses Standings / Fixtures / Teams (with optional
  `teamBadges` group chips, `teamGroups` team-card grouping, and
  `standingsPreviewCount` for a top-N table with a "Show full table"
  toggle); TierLeagueApp shares one tab + round selector across all tier
  panels; DivisionalConferenceApp adds an Elite/Challenger tier tab for
  the two-division variant; LeaguePhaseCupApp renders the league panel
  followed by knockout tie cards inline.
- **Flags**: team names render with flag emoji via `src/lib/flags.ts`
  (FIFA `countryCode` → ISO alpha-2 → regional indicators) in standings,
  fixtures, team cards, and cup tie cards.
- **TeamLabel**: inside cards, team names render on two lines — flag +
  FIFA code on line 1, full name in muted text on line 2 (name overrides
  supported, e.g. Bangladesh `*`).
- **Standings colors**: W/D/L cells are green/neutral/red; the champion
  row gets a light-green tint; qualification zones (auto-advance vs
  playoff) get light-green/light-yellow row tints where applicable.
- **Theme**: monochrome DaisyUI (`light`/`dark` via `ThemeToggle` in the
  shared navbar); red (`text-error`) only for real errors; borders and
  dividers carry the gray.

## LeaguePanel (shared by league + tiered)

- **Standings** — full table: `#`, Team (+ flag emoji, FIFA rank
  subtext, optional group badge), P, W/D/L (colored), GF, GA, GD, Pts.
  Champion row highlighted when complete.
- **Fixtures** — left rail of round buttons `R1..Rn`; selected round
  shows bye banner (`Round n bye: <team>` or `None`) and match cards:
  first side, `TeamLabel`, score box (`vs` until played, ET sub-line when
  applicable), second side, and either a per-match **Simulate** button
  (unplayed) or xG line (played).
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

- `localStorage`: per-format keys (`asean-*`, `east-asia-*`,
  `afc-*`) — JSON-serialized tournament state, restored on load, written
  on every state change (guarded try/catch).
- Export downloads `<prefix>-<seed>.json`; Import accepts the same JSON
  via file picker with parse-error messaging.
