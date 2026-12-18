import type { Metadata } from 'next';
import DivisionalConferenceApp from '@/components/simulation/DivisionalConferenceApp';
import SimulationHeader from '@/components/simulation/SimulationHeader';

export const metadata: Metadata = {
  title: 'East–West Two-Division Simulator',
  description:
    'Simulate the 47-team AFC East–West two-division championship with Elite and Challenger divisions, promotion/relegation playoffs, and a conference playoff knockout.'
};

export default function Page() {
  return (
    <>
      <SimulationHeader
        title="AFC East–West Conferences · 2 divisions"
        description="47 AFC teams across Elite and Challenger divisions in the East and West conferences. Challenger top two auto-promote while positions 3–6 contest a promotion playoff; Elite bottom three demote; Elite top two advance to the semi-finals while positions 3–6 play playoffs, then conference champions meet in the final."
        backHref="/simulation/conferences/east-west"
        backLabel="East–West formats"
      />
      <DivisionalConferenceApp variant="ew2" />
    </>
  );
}
