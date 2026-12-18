import type { Metadata } from 'next';
import TopEightApp from '@/components/simulation/TopEightApp';

export const metadata: Metadata = {
  title: 'Top Eight Simulator',
  description:
    'Simulate the ASEAN top-eight format: ranks 1–7 auto-qualify while ranks 8–11 play a playoff round robin for the eighth spot.'
};

export default function TopEightPage() {
  return <TopEightApp />;
}
