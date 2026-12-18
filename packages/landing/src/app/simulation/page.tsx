import type { Metadata } from 'next';
import Link from 'next/link';
import {
  PiArrowRight,
  PiDivide,
  PiGitBranch,
  PiRanking,
  PiRepeat,
  PiTrophy
} from 'react-icons/pi';

export const metadata: Metadata = {
  title: 'Simulator',
  description:
    'Six ASEAN championship formats grouped into League and Cup sections.'
};

const groups = [
  {
    title: 'League',
    description:
      'Round-robin formats where every result shapes a standings table.',
    formats: [
      {
        href: '/simulation/league/all',
        icon: PiRepeat,
        name: 'All',
        tagline: '11 teams · 11 rounds · 55 matches',
        description:
          'The complete single round robin — every ASEAN side meets every other once, with one bye per round.'
      },
      {
        href: '/simulation/league/tier',
        icon: PiDivide,
        name: 'Tier',
        tagline: 'Two tiers · 10 rounds · 50 matches',
        description:
          'The field splits into Elite (ranks 1–6) and Challenger (ranks 7–11), each playing a double round robin in lockstep rounds.'
      },
      {
        href: '/simulation/league/top8',
        icon: PiRanking,
        name: 'Top 8',
        tagline: '7 auto + playoff · 6 matches',
        description:
          'Ranks 1–7 auto-qualify; ranks 8–11 play a single round robin and the winner takes the eighth berth.'
      }
    ]
  },
  {
    title: 'Cup',
    description:
      'Decisive knockout formats beginning with the same seeded preliminary round.',
    formats: [
      {
        href: '/simulation/cup/single',
        icon: PiTrophy,
        name: 'Single elimination',
        tagline: '11 teams · 10 matches · one loss ends it',
        description:
          'A seeded knockout: the top five teams receive byes, seeds 6–11 contest three preliminary ties, and every tie is decisive.'
      },
      {
        href: '/simulation/cup/double',
        icon: PiGitBranch,
        name: 'Double elimination',
        tagline: '11 teams · 17–18 matches · two losses to eliminate',
        description:
          'A full winners-and-losers bracket from the quarter-finals. The preliminary round is single-elimination, and the grand final can require a bracket reset.'
      },
      {
        href: '/simulation/cup/league',
        icon: PiTrophy,
        name: 'League phase',
        tagline: '12 teams · two groups of 6 · 30 league matches',
        description:
          '11 ASEAN teams plus invited Australia are split by odd/even seeds into two groups of six. Teams play only group opponents, one combined table ranks everyone — positions 1–2 auto-advance, 3–6 contest playoffs, then one-off semis and a neutral final.'
      }
    ]
  }
];

export default function SimulationPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <p className="text-sm font-semibold tracking-[0.25em] uppercase">
        Simulator
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
        Choose a championship format
      </h1>
      <p className="mt-4 max-w-2xl">
        Six deterministic formats over the same 11 ASEAN teams, seeded by FIFA
        ranking. Pick one and simulate round by round or all at once.
      </p>

      <div className="mt-12 grid gap-12">
        {groups.map((group) => (
          <section key={group.title}>
            <div className="border-base-300 border-b pb-4">
              <h2 className="text-3xl font-black tracking-tight">
                {group.title}
              </h2>
              <p className="mt-2 opacity-70">{group.description}</p>
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-3">
              {group.formats.map((format) => (
                <Link
                  key={format.href}
                  href={format.href}
                  className="group border-base-300 bg-base-100 hover:shadow-md rounded-2xl border p-4 transition"
                >
                  <format.icon className="h-8 w-8" aria-hidden="true" />
                  <h3 className="mt-3 text-xl font-black">{format.name}</h3>
                  <p className="mt-1 text-xs font-semibold">{format.tagline}</p>
                  <p className="mt-3 text-sm">{format.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                    Open simulator{' '}
                    <PiArrowRight
                      className="transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
