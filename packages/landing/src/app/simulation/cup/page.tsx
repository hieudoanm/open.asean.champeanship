import type { Metadata } from 'next';
import Link from 'next/link';
import {
  PiArrowRight,
  PiGitBranch,
  PiLightning,
  PiTable
} from 'react-icons/pi';

export const metadata: Metadata = {
  title: 'Cup Formats',
  description:
    'Choose between elimination cups and the league-phase ASEAN championship cup.'
};

const formats = [
  {
    href: '/simulation/cup/single',
    icon: PiLightning,
    name: 'Single elimination',
    tagline: '11 teams · 4 rounds · 10 matches',
    description:
      'The original seeded knockout: one loss eliminates a team, with the top five ASEAN seeds receiving quarter-final byes.'
  },
  {
    href: '/simulation/cup/double',
    icon: PiGitBranch,
    name: 'Double elimination',
    tagline: '11 teams · 17–18 matches · two losses to eliminate',
    description:
      'A full winners-and-losers bracket from the quarter-finals. The preliminary round is single-elimination — losers are out immediately — and the grand final can require a bracket reset.'
  },
  {
    href: '/simulation/cup/league',
    icon: PiTable,
    name: 'League phase',
    tagline: '12 teams · two groups of 6 · 30 league matches',
    description:
      '11 ASEAN teams plus invited Australia are split by odd/even seeds into two groups of six. Teams play only group opponents, one combined table ranks everyone — positions 1–2 auto-advance, 3–6 contest playoffs, then one-off semis and a neutral final.'
  }
];

export default function CupFormatsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <p className="text-sm font-semibold tracking-[0.25em] uppercase">Cup</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
        Choose a cup type
      </h1>
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {formats.map((format) => (
          <Link
            key={format.href}
            href={format.href}
            className="group border-base-300 bg-base-100 hover:shadow-md rounded-3xl border p-6 transition"
          >
            <format.icon className="h-9 w-9" aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-black">{format.name}</h2>
            <p className="mt-1 text-sm font-semibold">{format.tagline}</p>
            <p className="mt-4">{format.description}</p>
            <span className="mt-6 inline-flex items-center gap-2 font-semibold">
              Open cup{' '}
              <PiArrowRight
                className="transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
