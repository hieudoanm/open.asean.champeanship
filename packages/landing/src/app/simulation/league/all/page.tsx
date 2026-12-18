import type { Metadata } from 'next';
import LeagueApp from '@/components/simulation/LeagueApp';

export const metadata: Metadata = {
  title: 'All-League Simulator',
  description: 'Simulate the complete 11-team ASEAN round-robin league.'
};

export default function AllLeaguePage() {
  return <LeagueApp />;
}
