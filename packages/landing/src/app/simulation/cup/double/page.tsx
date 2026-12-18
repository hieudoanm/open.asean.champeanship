import type { Metadata } from 'next';
import DoubleEliminationCupApp from '@/components/simulation/DoubleEliminationCupApp';

export const metadata: Metadata = {
  title: 'Double-Elimination Cup Simulator',
  description:
    'Simulate the true 11-team ASEAN double-elimination championship cup with winners and losers brackets.'
};

export default function DoubleEliminationCupPage() {
  return <DoubleEliminationCupApp />;
}
