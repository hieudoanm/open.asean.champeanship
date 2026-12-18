import Link from 'next/link';
import { ASEAN_TEAMS } from '@open.asean.championship/simulation';
import { flagEmoji } from '@/lib/flags';
import {
  PiArrowRight,
  PiBracketsCurly,
  PiDivide,
  PiGitBranch,
  PiLightning,
  PiRanking,
  PiRepeat,
  PiSoccerBall,
  PiTable,
  PiTrophy,
  PiUsersThree
} from 'react-icons/pi';

const topSeed = ASEAN_TEAMS[0];

const features = [
  {
    icon: PiRanking,
    title: 'Official ranking foundation',
    text: 'The 11 ASEAN associations are extracted from the frozen FIFA men’s world-ranking snapshot used by open.fifa.world.cup.'
  },
  {
    icon: PiRepeat,
    title: 'Three league formats',
    text: 'Choose the complete 11-team round robin, a two-tier double round robin, or the top-eight format with an auto-qualify plus playoff structure — plus 20-team East Asia variants.'
  },
  {
    icon: PiTrophy,
    title: 'Three cup formats',
    text: 'Choose single or double elimination, or a grouped league phase with Australia as the invited guest — every league-phase cup tie is decisive. A 20-team qualifying cup covers East Asia too.'
  },
  {
    icon: PiBracketsCurly,
    title: 'Deterministic engine',
    text: 'Every score is generated from the tournament seed and match id, so a shared seed reproduces the entire championship exactly.'
  }
];

const formatGroups = [
  {
    title: 'League',
    formats: [
      {
        href: '/simulation/league/all',
        icon: PiUsersThree,
        name: 'All',
        tagline: '11 teams · 11 rounds · 55 matches',
        description:
          'The complete single round robin: every ASEAN side meets every other once across 11 rounds with one bye per round. Classic 3/1/0 scoring, all matches neutral.',
        gamesPerTeam: '10 matches + 1 bye each'
      },
      {
        href: '/simulation/league/tier',
        icon: PiDivide,
        name: 'Tier',
        tagline: '6 + 5 teams · 10 rounds · 50 matches',
        description:
          'The top six FIFA-ranked teams form the Elite tier and the bottom five form the Challenger tier. Each plays a double round robin — every pair meets twice — with both advancing in lockstep rounds.',
        gamesPerTeam: 'Elite: 10 each · Challenger: 8 each + 2 byes'
      },
      {
        href: '/simulation/league/top8',
        icon: PiRanking,
        name: 'Top 8',
        tagline: '34 matches · qualifying + final',
        description:
          'Ranks 1–7 auto-qualify. Ranks 8–11 play a three-round qualifying round robin (6 matches) for the eighth berth, then the resulting top eight play a seven-round single round robin final (28 matches) to crown the champion.',
        gamesPerTeam: 'Auto-qualified: 7 each · Playoff teams: 3–10'
      }
    ]
  },
  {
    title: 'Cup',
    formats: [
      {
        href: '/simulation/cup/single',
        icon: PiLightning,
        name: 'Single elimination',
        tagline: '11 teams · 10 matches · one loss ends it',
        description:
          'The seeded knockout: top five teams receive byes, seeds 6–11 contest three preliminary ties (6v11, 7v10, 8v9), then quarter-finals, semi-finals and a final — one leg each, extra time and penalties when level.',
        gamesPerTeam: '1–4 (prelim losers 1, champion 4)'
      },
      {
        href: '/simulation/cup/double',
        icon: PiGitBranch,
        name: 'Double elimination',
        tagline: '11 teams · 17–18 matches · two losses to eliminate',
        description:
          'Same seeding, but from the quarter-finals a full winners-and-losers bracket gives every team a second chance. The preliminary round stays single-elimination, and the grand final can require a bracket reset.',
        gamesPerTeam: '1–6 (prelim losers 1, deep bracket runs up to 6)'
      },
      {
        href: '/simulation/cup/league',
        icon: PiTable,
        name: 'League phase',
        tagline: '12 teams · 30 league matches + knockout',
        description:
          '11 ASEAN teams plus invited Australia are split by odd/even seeds into two groups of six and play only inside their group — 5 rounds, 30 matches. One combined table decides: positions 1–2 auto-advance to one-off semi-finals, positions 3–6 play playoffs (3v6, 4v5), then a neutral final.',
        gamesPerTeam: '5–8 (5 league matches + 0–3 knockout)'
      }
    ]
  },
  {
    title: 'East Asia',
    formats: [
      {
        href: '/simulation/east-asia/league',
        icon: PiUsersThree,
        name: 'All',
        tagline: '20 teams · 19 rounds · 190 matches',
        description:
          'The complete single round robin across the combined 20-team field — 11 ASEAN plus Japan, South Korea, China, Hong Kong, North Korea, Chinese Taipei, Macau, Mongolia and Guam.',
        gamesPerTeam: '19 matches each'
      },
      {
        href: '/simulation/east-asia/tier',
        icon: PiDivide,
        name: 'Tier',
        tagline: '10 + 10 teams · 9 rounds · 45 matches each',
        description:
          'Elite (top ten seeds) and Challengers (bottom ten) each play a single round robin across the combined field.',
        gamesPerTeam: '9 matches each'
      },
      {
        href: '/simulation/east-asia/cup',
        icon: PiGitBranch,
        name: 'Cup',
        tagline: '20 teams · 19 matches · qualifying + knockout',
        description:
          'Seeds 1–12 advance directly to the round of 16; seeds 13–20 contest four qualifying ties (13v20, 14v19, 15v18, 16v17), then quarter-finals, semi-finals and a neutral final — every tie decisive.',
        gamesPerTeam: '1–4 (qualifying losers 1, champion 4)'
      }
    ]
  }
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold tracking-[0.25em] uppercase">
            20 nations · 9 formats · 1 seed
          </p>
          <h1 className="max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Simulate an ASEAN championship from first whistle to trophy.
          </h1>
          <p className="mt-6 max-w-2xl text-lg">
            Run an all-in, tiered, or top-eight league, a single- or
            double-elimination cup, or a grouped league-phase cup with an
            invited guest — plus expanded 20-team variants covering East Asia.
            FIFA-ranked national teams, a deterministic engine, entirely in your
            browser.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/simulation" className="btn btn-primary">
              Browse formats <PiArrowRight aria-hidden="true" />
            </Link>
            <Link href="/simulation/cup" className="btn btn-outline">
              Start cup <PiTrophy aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="border-base-300 bg-base-100 rounded-3xl border p-5 shadow-sm">
          <div className="bg-base-100 border border-base-300 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm">Top ASEAN seed</p>
                <p className="mt-1 text-3xl font-black">
                  {flagEmoji(topSeed?.countryCode)} {topSeed?.name}
                </p>
              </div>
              <PiSoccerBall className="h-14 w-14" aria-hidden="true" />
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center text-sm">
              <div className="border-base-300 rounded-xl border p-3">
                <strong className="block text-2xl">{topSeed?.fifaRank}</strong>
                FIFA rank
              </div>
              <div className="border-base-300 rounded-xl border p-3">
                <strong className="block text-2xl">11</strong>teams
              </div>
              <div className="border-base-300 rounded-xl border p-3">
                <strong className="block text-2xl">9</strong>tournament formats
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-2 text-sm">
            {ASEAN_TEAMS.slice(1, 6).map((team, index) => (
              <div
                key={team.id}
                className="bg-base-100 border-base-300 flex items-center justify-between rounded-xl border px-4 py-3"
              >
                <span>
                  {index + 2}. {flagEmoji(team.countryCode)} {team.name}
                </span>
                <span>direct cup bye</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-base-300 bg-base-100 border-y">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="bg-base-100 border-base-300 rounded-2xl border p-5"
            >
              <feature.icon className="h-7 w-7" aria-hidden="true" />
              <h2 className="mt-4 font-bold">{feature.title}</h2>
              <p className="mt-2 text-sm">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-4 py-14">
        <h2 className="text-3xl font-black tracking-tight">All nine formats</h2>
        <p className="mt-3">
          The ASEAN formats run on the same 11 teams (plus one invited guest in
          the league-phase cup); the East Asia variants expand the field to 20
          teams — 11 ASEAN plus nine East Asian associations. Everything is
          seeded by FIFA ranking and fully deterministic.
        </p>
        <div className="mt-8 flex flex-col gap-10">
          {formatGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-xl font-black tracking-tight">
                {group.title}
              </h3>
              <div className="mt-4 flex flex-col gap-3">
                {group.formats.map((format) => (
                  <div
                    key={format.href}
                    className="collapse collapse-arrow border-base-300 bg-base-100 rounded-2xl border"
                  >
                    <input type="checkbox" />
                    <div className="collapse-title flex items-center gap-3 text-lg font-bold">
                      <format.icon
                        className="h-6 w-6 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {format.name}
                        <span className="ml-2 text-sm font-semibold">
                          {format.tagline}
                        </span>
                      </span>
                    </div>
                    <div className="collapse-content">
                      <p>{format.description}</p>
                      <p className="mt-2 text-sm font-semibold">
                        Games per team: {format.gamesPerTeam}
                      </p>
                      <Link
                        href={format.href}
                        className="mt-3 inline-flex items-center gap-2 font-semibold"
                      >
                        Open simulator <PiArrowRight aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
