"use client";

import {
  createEastAsiaLeague,
  type LeagueTournament,
} from "@open.asian.championship/simulation";
import LeagueApp from "./LeagueApp";

export default function EastAsiaLeagueApp() {
  return (
    <LeagueApp
      createTournament={(seed): LeagueTournament => createEastAsiaLeague(seed)}
      storageKey="east-asia-league-v1"
      defaultSeed="east-asia-league-2026"
      seedPrefix="east-asia"
      filePrefix="east-asia-league"
    />
  );
}
