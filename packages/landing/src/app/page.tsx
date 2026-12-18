import Link from "next/link";
import { CONFERENCE_TEAMS } from "@open.asian.championship/simulation";
import { flagEmoji } from "@/lib/flags";
import {
  PiArrowRight,
  PiBracketsCurly,
  PiDivide,
  PiGitBranch,
  PiGlobeHemisphereEast,
  PiLightning,
  PiMapTrifold,
  PiRanking,
  PiRepeat,
  PiRows,
  PiSoccerBall,
  PiTable,
  PiTrophy,
  PiUsersThree,
} from "react-icons/pi";

const asianTopEight = CONFERENCE_TEAMS.slice(0, 8);
const topSeed = asianTopEight[0];

const features = [
  {
    icon: PiRanking,
    title: "Official ranking foundation",
    text: "The 11 ASEAN associations are extracted from the frozen FIFA men’s world-ranking snapshot used by open.fifa.world.cup.",
  },
  {
    icon: PiRepeat,
    title: "League formats",
    text: "Choose the complete 11-team round robin, an Elite/Challenger double round robin, or the top-eight format with an auto-qualify plus playoff structure — plus 20-team East Asia variants.",
  },
  {
    icon: PiTrophy,
    title: "Cup formats",
    text: "Choose single or double elimination, or a grouped league phase with Australia as the invited guest — every league-phase cup tie is decisive. A 20-team qualifying cup covers East Asia too.",
  },
  {
    icon: PiBracketsCurly,
    title: "Deterministic engine",
    text: "Every score is generated from the tournament seed and match id, so a shared seed reproduces the entire championship exactly.",
  },
];

const formatGroups = [
  {
    title: "ASEAN Championship (League)",
    description:
      "Round-robin formats where every result shapes a standings table.",
    formats: [
      {
        href: "/simulation/league/all",
        icon: PiUsersThree,
        name: "All",
        tagline: "11 teams · 11 rounds · 55 matches",
        description:
          "The complete single round robin — every ASEAN side meets every other once in one table, with one bye per round.",
        gamesPerTeam: "10 matches + 1 bye each",
      },
      {
        href: "/simulation/league/tier",
        icon: PiDivide,
        name: "Tier",
        tagline: "Two tiers · 10 rounds · 50 matches",
        description:
          "Elite (ranks 1–6) and Challenger (ranks 7–11) each play a double round robin in lockstep rounds.",
        gamesPerTeam: "Elite: 10 each · Challenger: 8 each + 2 byes",
      },
      {
        href: "/simulation/league/top8",
        icon: PiRanking,
        name: "Top 8",
        tagline: "7 auto + playoff · 6 matches",
        description:
          "Ranks 1–7 auto-qualify; ranks 8–11 play a round robin, with the winner taking the eighth berth.",
        gamesPerTeam: "Auto-qualified: 7 each · Playoff teams: 3–10",
      },
    ],
  },
  {
    title: "ASEAN Championship (Cup)",
    description:
      "Decisive knockout formats beginning with the same seeded preliminary round.",
    formats: [
      {
        href: "/simulation/cup/single",
        icon: PiLightning,
        name: "Single elimination",
        tagline: "11 teams · 10 matches · one loss ends it",
        description:
          "A seeded knockout where the top five receive byes, seeds 6–11 contest three preliminary ties, and every tie is decisive.",
        gamesPerTeam: "1–4 (prelim losers 1, champion 4)",
      },
      {
        href: "/simulation/cup/double",
        icon: PiGitBranch,
        name: "Double elimination",
        tagline: "11 teams · 17–18 matches · two losses to eliminate",
        description:
          "A winners-and-losers bracket from the quarter-finals. Preliminary losers are out immediately; the grand final can require a reset.",
        gamesPerTeam: "1–6 (prelim losers 1, deep bracket runs up to 6)",
      },
      {
        href: "/simulation/cup/league",
        icon: PiTable,
        name: "League phase",
        tagline: "12 teams · two groups of 6 · 30 league matches",
        description:
          "Twelve teams in two groups of six. One combined table sends positions 1–2 to the semi-finals and positions 3–6 to playoffs.",
        gamesPerTeam: "5–8 (5 league matches + 0–3 knockout)",
      },
    ],
  },
  {
    title: "ASEAN + East Asia Championship",
    description:
      "The same three formats expanded to 20 teams — 11 ASEAN plus nine East Asian associations.",
    formats: [
      {
        href: "/simulation/east-asia/league",
        icon: PiUsersThree,
        name: "All",
        tagline: "20 teams · 19 rounds · 190 matches",
        description:
          "The complete single round robin across the combined region — every team meets every other once in one table.",
        gamesPerTeam: "19 matches each",
      },
      {
        href: "/simulation/east-asia/tier",
        icon: PiDivide,
        name: "Tier",
        tagline: "10 + 10 teams · 9 rounds · 45 matches each",
        description:
          "Elite (top ten seeds) and Challengers (bottom ten) each play a single round robin in parallel.",
        gamesPerTeam: "9 matches each",
      },
      {
        href: "/simulation/east-asia/cup",
        icon: PiGitBranch,
        name: "Cup",
        tagline: "20 teams · 19 matches · qualifying + knockout",
        description:
          "Seeds 1–12 enter the round of 16; seeds 13–20 contest four qualifying ties before a decisive knockout.",
        gamesPerTeam: "1–4 (qualifying losers 1, champion 4)",
      },
    ],
  },
  {
    title: "AFC East–West Conferences",
    description:
      "Two-conference AFC formats with conference round robins or seeded divisions.",
    formats: [
      {
        href: "/simulation/conferences/east-west/1-division",
        icon: PiGlobeHemisphereEast,
        name: "1 Division",
        tagline: "47 teams · 2 conferences · 529 league matches",
        description:
          "East and West conference round robins with playoff play-ins and a cross-conference final.",
        gamesPerTeam: "League ~22–23 + playoff/knockout path",
      },
      {
        href: "/simulation/conferences/east-west/2-division",
        icon: PiRows,
        name: "2 Division",
        tagline: "47 teams · Elite/Challenger × 2 · 253 league matches",
        description:
          "East and West each split into Elite and Challenger divisions — Challenger top two auto-promote with positions 3–6 contesting a promotion playoff and Elite bottom three demote; Elite ranks 3–6 play cross-conference playoffs; winners join the Elite top two of each conference in a seeded eight-team bracket decided by quarter-finals, semi-finals and a final.",
        gamesPerTeam: "Varies by division size",
      },
      {
        href: "/simulation/conferences/east-west/3-division",
        icon: PiRows,
        name: "3 Division",
        tagline: "47 teams · 6 divisions · 161 league matches",
        description:
          "East 8/8/8 and West 8/8/7 across Divisions A–C — promotion outcomes marked, Division A top four reach the conference knockout.",
        gamesPerTeam: "Varies by division size",
      },
      {
        href: "/simulation/conferences/east-west/4-division",
        icon: PiRows,
        name: "4 Division",
        tagline: "47 teams · 8 divisions · 115 league matches",
        description:
          "Divisions A–D inside each conference — top two of each lower division promote, bottom two of each upper division relegate; Division A leaders meet in cross-conference semi-finals.",
        gamesPerTeam: "Varies by division size",
      },
    ],
  },
  {
    title: "East · West · Southeast · Central South Conference",
    description: "Four-conference AFC formats preserving the subfederations.",
    formats: [
      {
        href: "/simulation/conferences/east-west-south-central/1-division",
        icon: PiMapTrifold,
        name: "1 Division",
        tagline: "47 teams · 4 conferences",
        description:
          "Four conferences preserving AFC subfederations — single round robins with playoff play-ins and a cross-conference final.",
        gamesPerTeam: "League ~10–11 + playoff/knockout path",
      },
      {
        href: "/simulation/conferences/east-west-south-central/2-division",
        icon: PiMapTrifold,
        name: "2 Division",
        tagline: "47 teams · Elite/Challenger × 4",
        description:
          "Each conference split into Elite and Challenger — promotions, relegations, and an Elite top-two cross-conference knockout.",
        gamesPerTeam: "Varies by division size",
      },
      {
        href: "/simulation/conferences/east-west-south-central/cup",
        icon: PiTrophy,
        name: "Cup",
        tagline: "47 teams · 46 matches",
        description:
          "One seeded single-elimination cup — seeds 1–17 advance to the round of 32; seeds 18–47 play 15 qualifying ties.",
        gamesPerTeam: "1–6 (qualifying losers 1, champion 6)",
      },
    ],
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold tracking-[0.25em] uppercase">
            47 nations · 14 formats · 1 seed
          </p>
          <h1 className="max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Simulate an Asian championship from first whistle to trophy.
          </h1>
          <p className="mt-6 max-w-2xl text-lg">
            Run an all-in, tiered, or top-eight league, a single- or
            double-elimination cup, or a grouped league-phase cup with an
            invited guest — plus 20-team East Asia variants and five AFC-wide
            conference systems across 47 nations. FIFA-ranked teams, a
            deterministic engine, entirely in your browser.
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
          <div className="bg-base-100 border-base-300 rounded-2xl border p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm">Top Asian seed</p>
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
                <strong className="block text-2xl">47</strong>teams
              </div>
              <div className="border-base-300 rounded-xl border p-3">
                <strong className="block text-2xl">16</strong>tournament formats
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-2 text-sm">
            {asianTopEight.slice(1).map((team, index) => (
              <div
                key={team.id}
                className="bg-base-100 border-base-300 flex items-center justify-between rounded-xl border px-4 py-3"
              >
                <span>
                  {index + 2}. {flagEmoji(team.countryCode)} {team.name}
                </span>
                <span>#{team.fifaRank}</span>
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
        <h2 className="text-3xl font-black tracking-tight">All 16 formats</h2>
        <p className="mt-3">
          The ASEAN formats run on the same 11 teams (plus one invited guest in
          the league-phase cup); the East Asia variants expand the field to 20
          teams — 11 ASEAN plus nine East Asian associations; the AFC conference
          formats cover all 47 member associations. Everything is seeded by FIFA
          ranking and fully deterministic.
        </p>
        <div className="mt-8 flex flex-col gap-10">
          {formatGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-xl font-black tracking-tight">
                {group.title}
              </h3>
              <p className="mt-1 text-sm">{group.description}</p>
              <div className="mt-4 flex flex-col gap-3">
                {group.formats.map((format) => (
                  <div
                    key={format.href}
                    className="collapse-arrow border-base-300 bg-base-100 collapse rounded-2xl border"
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
