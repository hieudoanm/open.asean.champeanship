import type { Metadata } from 'next';
import CupApp from '@/components/simulation/CupApp';

export const metadata: Metadata = {
  title: 'Single-Elimination Cup Simulator',
  description:
    'Simulate the 11-team ASEAN single-elimination championship cup with preliminary round and top-five byes.'
};

export default function SingleEliminationCupPage() {
  return <CupApp />;
}
