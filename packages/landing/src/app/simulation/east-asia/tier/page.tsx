import type { Metadata } from 'next';
import EastAsiaTierApp from '@/components/simulation/EastAsiaTierApp';

export const metadata: Metadata = {
  title: 'East Asia Tiered League Simulator',
  description:
    'Simulate the 20-team East Asia + ASEAN league split into Elite (top ten) and Challengers (bottom ten) single round robins.'
};

export default function EastAsiaTierPage() {
  return <EastAsiaTierApp />;
}
