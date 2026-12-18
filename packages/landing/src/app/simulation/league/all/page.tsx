import type { Metadata } from "next";
import LeagueApp from "@/components/simulation/LeagueApp";
import SimulationHeader from "@/components/simulation/SimulationHeader";

export const metadata: Metadata = {
  title: "All-League Simulator",
  description: "Simulate the complete 11-team ASEAN round-robin league.",
};

export default function Page() {
  return (
    <>
      <SimulationHeader
        title="All league"
        description="The complete 11-team ASEAN round robin — every side meets every other once across 11 rounds, one bye per round."
        backHref="/simulation/league"
        backLabel="League formats"
      />
      <LeagueApp />
    </>
  );
}
