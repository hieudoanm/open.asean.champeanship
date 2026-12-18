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
    'Nine deterministic formats: six ASEAN championship formats plus three expanded East Asia + ASEAN variants.'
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
          'The complete single round robin — every ASEAN side meets every other once in one table, with one bye per round.'
      },
      {
        href: '/simulation/league/tier',
        icon: PiDivide,
        name: 'Tier',
        tagline: 'Two tiers · 10 rounds · 50 matches',
        description:
          'Elite (ranks 1–6) and Challenger (ranks 7–11) each play a double round robin in lockstep rounds.'
      },
      {
        href: '/simulation/league/top8',
        icon: PiRanking,
        name: 'Top 8',
        tagline: '7 auto + playoff · 6 matches',
        description:
          'Ranks 1–7 auto-qualify; ranks 8–11 play a round robin, with the winner taking the eighth berth.'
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
          'A seeded knockout where the top five receive byes, seeds 6–11 contest three preliminary ties, and every tie is decisive.'
      },
      {
        href: '/simulation/cup/double',
        icon: PiGitBranch,
        name: 'Double elimination',
        tagline: '11 teams · 17–18 matches · two losses to eliminate',
        description:
          'A winners-and-losers bracket from the quarter-finals. Preliminary losers are out immediately; the grand final can require a reset.'
      },
      {
        href: '/simulation/cup/league',
        icon: PiTrophy,
        name: 'League phase',
        tagline: '12 teams · two groups of 6 · 30 league matches',
        description:
          'Twelve teams in two groups of six. One combined table sends positions 1–2 to the semi-finals and positions 3–6 to playoffs.'
      }
    ]
  },
  {
    title: 'East Asia',
    description:
      'The same three formats expanded to 20 teams — 11 ASEAN plus nine East Asian associations.',
    formats: [
      {
        href: '/simulation/east-asia/league',
        icon: PiRepeat,
        name: 'All',
        tagline: '20 teams · 19 rounds · 190 matches',
        description:
          'The complete single round robin across the combined region — every team meets every other once in one table.'
      },
      {
        href: '/simulation/east-asia/tier',
        icon: PiDivide,
        name: 'Tier',
        tagline: '10 + 10 teams · 9 rounds · 45 matches each',
        description:
          'Elite (top ten seeds) and Challengers (bottom ten) each play a single round robin in parallel.'
      },
      {
        href: '/simulation/east-asia/cup',
        icon: PiGitBranch,
        name: 'Cup',
        tagline: '20 teams · 19 matches · qualifying + knockout',
        description:
          'Seeds 1–12 enter the round of 16; seeds 13–20 contest four qualifying ties before a decisive knockout.'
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
        Six deterministic formats over the 11 ASEAN teams, plus three expanded
        variants over a combined 20-team East Asia field — all seeded by FIFA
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
                  <p className="mt-3 line-clamp-3 text-sm">
                    {format.description}
                  </p>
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
