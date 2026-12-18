import type { Metadata } from "next";
import TopEightApp from "@/components/simulation/TopEightApp";
import SimulationHeader from "@/components/simulation/SimulationHeader";

export const metadata: Metadata = {
  title: "Top Eight Simulator",
  description:
    "Simulate the ASEAN top-eight format: ranks 1–7 auto-qualify while ranks 8–11 play a playoff round robin for the eighth spot.",
};

export default function Page() {
  return (
    <>
      <SimulationHeader
        title="Top 8"
        description="Ranks 1–7 auto-qualify; ranks 8–11 play a qualifying round robin for the eighth berth, then the top eight play a single round robin final."
        backHref="/simulation/league"
        backLabel="League formats"
      />
      <TopEightApp />
    </>
  );
}
