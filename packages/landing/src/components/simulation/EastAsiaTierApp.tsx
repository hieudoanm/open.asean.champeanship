"use client";

import {
  createEastAsiaTieredLeague,
  type TieredLeagueTournament,
} from "@open.asian.championship/simulation";
import TierLeagueApp from "./TierLeagueApp";

export default function EastAsiaTierApp() {
  return (
    <TierLeagueApp
      createTournament={(seed): TieredLeagueTournament =>
        createEastAsiaTieredLeague(seed)
      }
      storageKey="east-asia-tiered-league-v1"
      defaultSeed="east-asia-tiered-league-2026"
      seedPrefix="east-asia"
      filePrefix="east-asia-tiered-league"
    />
  );
}
