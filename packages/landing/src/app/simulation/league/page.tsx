import type { Metadata } from 'next';
import Link from 'next/link';
import { PiArrowRight, PiRanking, PiRows, PiUsersThree } from 'react-icons/pi';

export const metadata: Metadata = {
  title: 'League Formats',
  description:
    'Choose between the all-in ASEAN round robin, the two-tier double round robin, and the top-eight playoff format.'
};

const formats = [
  {
    href: '/simulation/league/all',
    icon: PiUsersThree,
    name: 'All',
    tagline: '11 teams · 11 rounds · 55 matches',
    description:
      'The original complete round robin: every ASEAN country meets every other country once in one table.'
  },
  {
    href: '/simulation/league/tier',
    icon: PiRows,
    name: 'Tier',
    tagline: '6 + 5 teams · 10 rounds · 50 matches',
    description:
      'The top six FIFA-ranked teams form the Elite tier and the bottom five form the Challenger tier, each playing a double round robin.'
  },
  {
    href: '/simulation/league/top8',
    icon: PiRanking,
    name: 'Top 8',
    tagline: '7 auto-qualify + 4-team playoff · 6 matches',
    description:
      'The top seven FIFA-ranked teams advance automatically; ranks 8–11 play a single round robin and the winner takes the eighth spot.'
  }
];

export default function LeagueFormatsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <p className="text-sm font-semibold tracking-[0.25em] uppercase">
        League
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
        Choose a league type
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
              Open league{' '}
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
