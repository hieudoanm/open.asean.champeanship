import type { Metadata } from 'next';
import LeaguePhaseCupApp from '@/components/simulation/LeaguePhaseCupApp';

export const metadata: Metadata = {
  title: 'League-Phase Cup Simulator',
  description:
    'Simulate the ASEAN league-phase cup: two odd/even-seeded groups of six feed one combined table — top two auto-advance, ranks 3–6 play playoffs, then one-off semis and a neutral final.'
};

export default function LeaguePhaseCupPage() {
  return <LeaguePhaseCupApp />;
}
