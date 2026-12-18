# 03 — User Stories

## Spectator / fan

- **US-1** As a fan, I want to pick a championship format (league or cup)
  so I can replay the tournament my way — league or cup, single or double.
- **US-2** As a fan, I want to simulate a whole tournament with one click
  so I can see a complete champion instantly.
- **US-3** As a fan, I want to step round by round (or match by match) so I
  can follow the drama gradually.
- **US-4** As a fan, I want a standings table with W/D/L, GF/GA, GD and
  points — plus flag emoji next to team names — so I can follow the race.
- **US-5** As a fan, I want to browse fixtures by round and see which team
  has the bye, so I understand the schedule.
- **US-6** As a fan, I want a bracket/tie view for the cup so I can see
  who advances where — including decisive one-off knockout ties.
- **US-7** As a fan, I want to see each team's FIFA rank and rating points
  so I understand why favorites win.

## Analyst / tinkerer

- **US-8** As an analyst, I want to set a custom seed (or randomize) so I
  can explore alternative histories.
- **US-9** As an analyst, I want identical seeds to reproduce identical
  tournaments so I can share and verify runs.
- **US-10** As an analyst, I want to export the tournament JSON so I can
  inspect or archive it, and import it back later.
- **US-11** As an analyst, I want my tournament to survive a page refresh
  (localStorage) so I don't lose progress.

## Contributor / maintainer

- **US-12** As a contributor, I want the rankings refreshable from the
  upstream FIFA snapshot with one command (`pnpm rankings:sync`).
- **US-13** As a contributor, I want engine invariants enforced by tests
  (pairings, byes, bracket propagation) so refactors
  stay safe.
- **US-14** As a contributor, I want CI to run typecheck/lint/test/build
  and deploy the static site automatically.
