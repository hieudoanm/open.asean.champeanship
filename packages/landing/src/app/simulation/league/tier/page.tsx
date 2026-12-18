import type { Metadata } from 'next';
import TierLeagueApp from '@/components/simulation/TierLeagueApp';

export const metadata: Metadata = {
  title: 'Tiered League Simulator',
  description:
    'Simulate the ASEAN league split into the Elite tier (top six) and the Challenger tier (bottom five), each playing a double round robin.'
};

export default function TieredLeaguePage() {
  return <TierLeagueApp />;
}
