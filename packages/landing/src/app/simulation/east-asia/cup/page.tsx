import type { Metadata } from 'next';
import EastAsiaCupApp from '@/components/simulation/EastAsiaCupApp';

export const metadata: Metadata = {
  title: 'East Asia Cup Simulator',
  description:
    'Simulate the 20-team East Asia + ASEAN single-elimination cup — seeds 13–20 qualify for four round-of-16 places.'
};

export default function EastAsiaCupPage() {
  return <EastAsiaCupApp />;
}
