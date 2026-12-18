import { DEFAULT_MATCH_VARIANCE, simulateMatch } from './match.js';
import { hashString } from './random.js';
import {
  createRoundRobinLeague,
  leagueInfo,
  leagueStandings,
  simulateLeagueMatch,
  simulateLeagueRound,
  simulateWholeLeague
} from './league.js';
import {
  CONFERENCE_TEAMS,
  RANKING_SNAPSHOT_DATE
} from './conference-rankings.js';
import { FOUR_CONFERENCES } from './conferences.js';
import type {
  AseanTeam,
  ConferenceMatch,
  ConferenceStage,
  DivisionalTournament,
  DivisionId,
  DivisionLeague,
  LeagueQualifier
} from './types.js';

const WAFF = [
  'BHR',
  'IRQ',
  'JOR',
  'KUW',
  'LBN',
  'OMA',
  'PLE',
  'QAT',
  'KSA',
  'SYR',
  'UAE',
  'YEM'
] as const;
const CAFA = ['AFG', 'IRN', 'KGZ', 'TJK', 'TKM', 'UZB'] as const;
const SAFF_EAST = ['BAN', 'BHU'] as const;
const SAFF_WEST = ['IND', 'MDV', 'NEP', 'PAK', 'SRI'] as const;
const EAFF = [
  'CHN',
  'TPE',
  'PRK',
  'GUM',
  'HKG',
  'JPN',
  'KOR',
  'MAC',
  'MNG',
  'NMI'
] as const;
const AFF = [
  'AUS',
  'BRU',
  'CAM',
  'IDN',
  'LAO',
  'MAS',
  'MYA',
  'PHI',
  'SGP',
  'THA',
  'TLS',
  'VIE'
] as const;

const CONFERENCE_DEFINITIONS = [
  {
    id: 'east' as const,
    label: 'East',
    teamCodes: [...EAFF, ...AFF, ...SAFF_EAST]
  },
  {
    id: 'west' as const,
    label: 'West',
    teamCodes: [...WAFF, ...CAFA, ...SAFF_WEST]
  }
];

const DIVISION_IDS: readonly DivisionId[] = ['A', 'B', 'C'];

export const DIVISIONAL_STAGE_LABELS: Record<ConferenceStage, string> = {
  PLAYOFF: 'Playoffs',
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  CONFERENCE_FINAL: 'Conference final',
  CHAMPIONSHIP_SEMI_FINAL: 'Championship semi-finals',
  FINAL: 'Final'
};

const createMatch = (
  id: string,
  stage: ConferenceStage,
  matchNumber: number,
  label: string,
  conferenceId: string | undefined,
  patch: Partial<ConferenceMatch> = {}
): ConferenceMatch => ({
  id,
  conferenceId,
  stage,
  matchNumber,
  label,
  status: 'SCHEDULED',
  ...patch
});

const divisionKnockoutMatches = (
  conferenceId: 'east' | 'west'
): ConferenceMatch[] => [
  createMatch(
    `ewd-${conferenceId}-sf-1`,
    'SEMI_FINALS',
    1,
    'Semi-final 1',
    conferenceId,
    { firstSource: 'A league #1', secondSource: 'A league #4' }
  ),
  createMatch(
    `ewd-${conferenceId}-sf-2`,
    'SEMI_FINALS',
    2,
    'Semi-final 2',
    conferenceId,
    { firstSource: 'A league #2', secondSource: 'A league #3' }
  ),
  createMatch(
    `ewd-${conferenceId}-cf-1`,
    'CONFERENCE_FINAL',
    1,
    'Conference final',
    conferenceId,
    { firstSource: 'Winner semi-final 1', secondSource: 'Winner semi-final 2' }
  )
];

const advancement: Record<
  string,
  { target: string; slot: 'first' | 'second' }
> = {
  'ewd-east-sf-1': { target: 'ewd-east-cf-1', slot: 'first' },
  'ewd-east-sf-2': { target: 'ewd-east-cf-1', slot: 'second' },
  'ewd-west-sf-1': { target: 'ewd-west-cf-1', slot: 'first' },
  'ewd-west-sf-2': { target: 'ewd-west-cf-1', slot: 'second' },
  'ewd-east-cf-1': { target: 'ewd-f-1', slot: 'first' },
  'ewd-west-cf-1': { target: 'ewd-f-1', slot: 'second' }
};

const divisionComplete = (
  tournament: DivisionalTournament,
  conferenceId: string,
  divisionId: DivisionId
): boolean => {
  const division = tournament.conferences
    .find((conference) => conference.id === conferenceId)
    ?.divisions.find((entry) => entry.id === divisionId);
  return division ? leagueInfo(division.league).complete : false;
};

const conferenceComplete = (
  tournament: DivisionalTournament,
  conferenceId: string
): boolean =>
  DIVISION_IDS.every((divisionId) =>
    divisionComplete(tournament, conferenceId, divisionId)
  );

const STAGE_ORDER: readonly ConferenceStage[] = [
  'PLAYOFF',
  'ROUND_OF_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'CONFERENCE_FINAL',
  'CHAMPIONSHIP_SEMI_FINAL',
  'FINAL'
];

/** Knockout stages actually present in a divisional tournament, in
 * chronological order. */
export const divisionalStageSequence = (
  tournament: DivisionalTournament
): ConferenceStage[] =>
  [...new Set(tournament.matches.map((match) => match.stage))].sort(
    (a, b) => STAGE_ORDER.indexOf(a) - STAGE_ORDER.indexOf(b)
  );

const qualifier = (
  conferenceId: string,
  divisionId: DivisionId,
  position: number
): LeagueQualifier => ({ conferenceId, divisionId, position });

const propagateStructured = (tournament: DivisionalTournament): void => {
  for (const match of tournament.matches) {
    for (const side of ['first', 'second'] as const) {
      const ref =
        side === 'first' ? match.firstQualifier : match.secondQualifier;
      const slot = side === 'first' ? 'firstTeamId' : 'secondTeamId';
      if (!ref || match[slot]) continue;
      const conference = tournament.conferences.find(
        (entry) => entry.id === ref.conferenceId
      );
      const division = conference?.divisions.find(
        (entry) => entry.id === ref.divisionId
      );
      if (!division || !leagueInfo(division.league).complete) continue;
      const row = leagueStandings(division.league)[ref.position - 1];
      if (row) match[slot] = row.teamId;
    }
  }

  for (const match of tournament.matches) {
    if (
      match.status !== 'COMPLETED' ||
      !match.winnerTeamId ||
      !match.winnerTarget
    )
      continue;
    const target = tournament.matches.find(
      (entry) => entry.id === match.winnerTarget?.matchId
    );
    if (!target) continue;
    if (match.winnerTarget.slot === 'first')
      target.firstTeamId ??= match.winnerTeamId;
    else target.secondTeamId ??= match.winnerTeamId;
  }
};

/** Quarter-final seed slots for the ew2 cross-conference bracket: seeds are
 * resolved dynamically by `seedEw2Bracket`; these map seed indexes to match
 * slots. SF1 takes seeds 1/8 and 4/5 winners, SF2 takes 3/6 and 2/7 winners,
 * so the semi-finals can pair 1v4 and 2v3 and the final 1v2. */
const EW2_QF_SEED_SLOTS = [
  {
    matchId: 'ew2-qf-1',
    first: 0,
    second: 7,
    sfId: 'ew2-sf-1',
    sfSlot: 'first'
  },
  {
    matchId: 'ew2-qf-2',
    first: 3,
    second: 4,
    sfId: 'ew2-sf-1',
    sfSlot: 'second'
  },
  {
    matchId: 'ew2-qf-3',
    first: 2,
    second: 5,
    sfId: 'ew2-sf-2',
    sfSlot: 'first'
  },
  {
    matchId: 'ew2-qf-4',
    first: 1,
    second: 6,
    sfId: 'ew2-sf-2',
    sfSlot: 'second'
  }
] as const;

/** Resolve the ew2 quarter-final seeds once all four cross-conference
 * playoffs are complete: the higher-FIFA-ranked conference #1 takes seed 1
 * (its #2 becomes seed 3), the other conference's #1/#2 take seeds 2/4, and
 * the four playoff winners fill seeds 5–8 by FIFA rank. */
const seedEw2Bracket = (tournament: DivisionalTournament): void => {
  if (!tournament.id.startsWith('ew2-')) return;
  const playoffs = tournament.matches.filter(
    (match) => match.stage === 'PLAYOFF'
  );
  if (
    playoffs.length !== 4 ||
    !playoffs.every(
      (match) => match.status === 'COMPLETED' && match.winnerTeamId
    )
  )
    return;
  const rankOf = (teamId: string) =>
    tournament.teams.find((team) => team.id === teamId)?.fifaRank ??
    Number.MAX_SAFE_INTEGER;
  const eliteStandings = (conferenceId: 'east' | 'west') => {
    const conference = tournament.conferences.find(
      (entry) => entry.id === conferenceId
    );
    const elite = conference?.divisions.find((division) => division.id === 'A');
    return elite ? leagueStandings(elite.league) : [];
  };
  const east = eliteStandings('east');
  const west = eliteStandings('west');
  if (east.length < 2 || west.length < 2) return;
  const eastFirst = rankOf(east[0].teamId) < rankOf(west[0].teamId);
  const seeds = eastFirst
    ? [east[0].teamId, west[0].teamId, east[1].teamId, west[1].teamId]
    : [west[0].teamId, east[0].teamId, west[1].teamId, east[1].teamId];
  const playoffWinners = playoffs
    .map((match) => match.winnerTeamId as string)
    .sort((a, b) => rankOf(a) - rankOf(b));
  seeds.push(...playoffWinners);
  for (const slot of EW2_QF_SEED_SLOTS) {
    const match = tournament.matches.find((entry) => entry.id === slot.matchId);
    if (!match) continue;
    match.firstTeamId ??= seeds[slot.first];
    match.secondTeamId ??= seeds[slot.second];
    match.winnerTarget = { matchId: slot.sfId, slot: slot.sfSlot };
  }
};

const propagateDivisional = (
  tournament: DivisionalTournament
): DivisionalTournament => {
  propagateStructured(tournament);
  seedEw2Bracket(tournament);
  for (const conference of tournament.conferences) {
    if (!conferenceComplete(tournament, conference.id)) continue;
    const divisionA = conference.divisions.find(
      (division) => division.id === 'A'
    );
    if (!divisionA) continue;
    const standings = leagueStandings(divisionA.league);
    for (const match of tournament.matches) {
      if (match.conferenceId !== conference.id) continue;
      const firstPosition = /^A league #(\d+)$/.exec(match.firstSource ?? '');
      const secondPosition = /^A league #(\d+)$/.exec(match.secondSource ?? '');
      if (firstPosition) {
        match.firstTeamId ??= standings[Number(firstPosition[1]) - 1]?.teamId;
      }
      if (secondPosition) {
        match.secondTeamId ??= standings[Number(secondPosition[1]) - 1]?.teamId;
      }
    }
  }

  for (const match of tournament.matches) {
    if (match.status !== 'COMPLETED' || !match.winnerTeamId) continue;
    const target = advancement[match.id];
    if (!target) continue;
    const targetMatch = tournament.matches.find(
      (entry) => entry.id === target.target
    );
    if (!targetMatch) continue;
    if (target.slot === 'first') targetMatch.firstTeamId ??= match.winnerTeamId;
    else targetMatch.secondTeamId ??= match.winnerTeamId;
  }

  tournament.championTeamId = tournament.matches.find(
    (match) => match.stage === 'FINAL'
  )?.winnerTeamId;
  const anyLeaguePlayed = tournament.conferences.some((conference) =>
    conference.divisions.some((division) =>
      division.league.rounds.some((round) =>
        round.matches.some((match) => match.firstGoals !== null)
      )
    )
  );
  const anyKnockoutPlayed = tournament.matches.some(
    (match) => match.status === 'COMPLETED'
  );
  tournament.status = tournament.championTeamId
    ? 'COMPLETED'
    : anyLeaguePlayed || anyKnockoutPlayed
      ? 'IN_PROGRESS'
      : 'SCHEDULED';
  return tournament;
};

/** Create the one-season divisional East/West championship. Divisions are
 * seeded by FIFA rank inside each conference: strongest eight in A, next
 * eight in B, remainder in C. Promotions are season outcomes only. */
export const createEastWestDivisionChampionship = (
  seed = 'afc-east-west-divisions-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): DivisionalTournament => {
  if (teams.length !== 47) {
    throw new Error(`Expected 47 conference teams, received ${teams.length}`);
  }
  const teamsByCode = new Map(teams.map((team) => [team.countryCode, team]));
  const allocated = new Set<string>();
  const name = 'AFC East–West Divisional Championship';
  const conferences = CONFERENCE_DEFINITIONS.map((definition) => {
    const conferenceTeams = definition.teamCodes
      .map((code) => {
        const team = teamsByCode.get(code);
        if (!team) throw new Error(`Missing divisional team ${code}`);
        if (allocated.has(code))
          throw new Error(`Duplicate divisional allocation ${code}`);
        allocated.add(code);
        return team;
      })
      .sort((a, b) => a.fifaRank - b.fifaRank);
    return {
      id: definition.id,
      label: definition.label,
      divisions: DIVISION_IDS.map((divisionId, divisionIndex) => {
        const divisionTeams = conferenceTeams.slice(
          divisionIndex * 8,
          divisionIndex === 2 ? undefined : (divisionIndex + 1) * 8
        );
        return {
          id: divisionId,
          label: `Division ${divisionId}`,
          league: createRoundRobinLeague(
            `${seed}:${definition.id}:${divisionId}`,
            divisionTeams,
            `${name} — ${definition.label} Division ${divisionId}`,
            `ewd-${definition.id}-${divisionId}-league`,
            `ewd-${definition.id}-${divisionId}`
          )
        };
      })
    };
  });
  if (allocated.size !== teams.length) {
    throw new Error(
      'Divisional conference allocation does not cover all teams'
    );
  }

  return propagateDivisional({
    format: 'DIVISIONAL_CONFERENCE_TOURNAMENT',
    id: `ewd-championship-${hashString(seed).toString(36)}`,
    name,
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: [...teams].sort((a, b) => a.fifaRank - b.fifaRank),
    conferences,
    matches: [
      ...divisionKnockoutMatches('east'),
      ...divisionKnockoutMatches('west'),
      createMatch('ewd-f-1', 'FINAL', 1, 'Championship final', undefined, {
        firstSource: 'East champion',
        secondSource: 'West champion'
      })
    ],
    status: 'SCHEDULED'
  });
};

const buildDivisionLeagues = (
  seed: string,
  name: string,
  prefix: string,
  conferenceId: string,
  conferenceLabel: string,
  teams: readonly AseanTeam[],
  splits: readonly { id: DivisionId; label: string; size: number }[]
): DivisionLeague[] => {
  let offset = 0;
  return splits.map((split) => {
    const divisionTeams = teams.slice(offset, offset + split.size);
    offset += split.size;
    return {
      id: split.id,
      label: split.label,
      league: createRoundRobinLeague(
        `${seed}:${conferenceId}:${split.id}`,
        divisionTeams,
        `${name} — ${conferenceLabel} ${split.label}`,
        `${prefix}-${conferenceId}-${split.id}-league`,
        `${prefix}-${conferenceId}-${split.id}`
      )
    };
  });
};

const expectConferenceTeams = (
  teams: readonly AseanTeam[],
  expected: number
): void => {
  if (teams.length !== expected) {
    throw new Error(
      `Expected ${expected} conference teams, received ${teams.length}`
    );
  }
};

/** Four-division East/West championship: each conference is split into four
 * seeded divisions A–D. The top two of each lower division are promoted and
 * the bottom two of each upper division are relegated as season outcomes. The
 * top two of each Division A meet in cross-conference championship
 * semi-finals. */
export const createEastWestFourDivisionChampionship = (
  seed = 'afc-east-west-four-divisions-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): DivisionalTournament => {
  expectConferenceTeams(teams, 47);
  const teamsByCode = new Map(teams.map((team) => [team.countryCode, team]));
  const allocated = new Set<string>();
  const name = 'AFC East–West Four-Division Championship';
  const conferences = CONFERENCE_DEFINITIONS.map((definition) => {
    const conferenceTeams = definition.teamCodes
      .map((code) => {
        const team = teamsByCode.get(code);
        if (!team) throw new Error(`Missing divisional team ${code}`);
        if (allocated.has(code))
          throw new Error(`Duplicate divisional allocation ${code}`);
        allocated.add(code);
        return team;
      })
      .sort((a, b) => a.fifaRank - b.fifaRank);
    const quarter = Math.floor(conferenceTeams.length / 4);
    const remainder = conferenceTeams.length % 4;
    const sizes = [0, 1, 2, 3].map(
      (index) => quarter + (index < remainder ? 1 : 0)
    );
    return {
      id: definition.id,
      label: definition.label,
      divisions: buildDivisionLeagues(
        seed,
        name,
        'ew4',
        definition.id,
        definition.label,
        conferenceTeams,
        (['A', 'B', 'C', 'D'] as const).map((id, index) => ({
          id,
          label: `Division ${id}`,
          size: sizes[index]
        }))
      )
    };
  });
  if (allocated.size !== teams.length) {
    throw new Error(
      'Divisional conference allocation does not cover all teams'
    );
  }

  const knockout: ConferenceMatch[] = [
    createMatch(
      'ew4-csf-1',
      'CHAMPIONSHIP_SEMI_FINAL',
      1,
      'Championship semi-final 1',
      undefined,
      {
        firstSource: 'East Division A #1',
        secondSource: 'West Division A #2',
        firstQualifier: qualifier('east', 'A', 1),
        secondQualifier: qualifier('west', 'A', 2),
        winnerTarget: { matchId: 'ew4-f-1', slot: 'first' }
      }
    ),
    createMatch(
      'ew4-csf-2',
      'CHAMPIONSHIP_SEMI_FINAL',
      2,
      'Championship semi-final 2',
      undefined,
      {
        firstSource: 'West Division A #1',
        secondSource: 'East Division A #2',
        firstQualifier: qualifier('west', 'A', 1),
        secondQualifier: qualifier('east', 'A', 2),
        winnerTarget: { matchId: 'ew4-f-1', slot: 'second' }
      }
    ),
    createMatch('ew4-f-1', 'FINAL', 1, 'Championship final', undefined, {
      firstSource: 'Winner championship semi-final 1',
      secondSource: 'Winner championship semi-final 2'
    })
  ];

  return propagateDivisional({
    format: 'DIVISIONAL_CONFERENCE_TOURNAMENT',
    id: `ew4-championship-${hashString(seed).toString(36)}`,
    name,
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: [...teams].sort((a, b) => a.fifaRank - b.fifaRank),
    conferences,
    matches: knockout,
    status: 'SCHEDULED'
  });
};

/** East–West two-division championship: each conference is split into an
 * Elite division and a Challenger division seeded by FIFA rank. The top two
 * of each Challenger are promoted to Elite and the bottom two of each Elite
 * are demoted. In each conference the Elite top two advance directly to the
 * semi-finals while positions 3–6 play playoffs (3v6 and 4v5) for the
 * remaining semi-final places, then a conference final decides each
 * conference champion before the cross-conference final. */
export const createEastWestTwoDivisionChampionship = (
  seed = 'afc-east-west-two-divisions-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): DivisionalTournament => {
  expectConferenceTeams(teams, 47);
  const teamsByCode = new Map(teams.map((team) => [team.countryCode, team]));
  const allocated = new Set<string>();
  const name = 'AFC East–West Two-Division Championship';
  const conferences = CONFERENCE_DEFINITIONS.map((definition) => {
    const conferenceTeams = definition.teamCodes
      .map((code) => {
        const team = teamsByCode.get(code);
        if (!team) throw new Error(`Missing divisional team ${code}`);
        if (allocated.has(code))
          throw new Error(`Duplicate divisional allocation ${code}`);
        allocated.add(code);
        return team;
      })
      .sort((a, b) => a.fifaRank - b.fifaRank);
    const eliteSize = Math.ceil(conferenceTeams.length / 2);
    return {
      id: definition.id,
      label: definition.label,
      divisions: buildDivisionLeagues(
        seed,
        name,
        'ew2',
        definition.id,
        definition.label,
        conferenceTeams,
        [
          { id: 'A' as const, label: 'Elite', size: eliteSize },
          {
            id: 'B' as const,
            label: 'Challenger',
            size: conferenceTeams.length - eliteSize
          }
        ]
      )
    };
  });
  if (allocated.size !== teams.length) {
    throw new Error(
      'Divisional conference allocation does not cover all teams'
    );
  }

  const conferenceLabel = (id: 'east' | 'west') =>
    id === 'east' ? 'East' : 'West';
  const source = (id: 'east' | 'west', position: number) =>
    `${conferenceLabel(id)} Elite #${position}`;

  // Cross-conference playoffs: Elite ranks 3–6 of each conference, paired
  // East v West. Winners become seeds 5–8 of the quarter-final bracket.
  const playoffPairs: readonly (readonly [
    'east' | 'west',
    number,
    'east' | 'west',
    number
  ])[] = [
    ['east', 3, 'west', 6],
    ['east', 4, 'west', 5],
    ['west', 3, 'east', 6],
    ['west', 4, 'east', 5]
  ];
  const knockout: ConferenceMatch[] = playoffPairs.map(
    ([firstConf, firstPos, secondConf, secondPos], index) =>
      createMatch(
        `ew2-p-${index + 1}`,
        'PLAYOFF',
        index + 1,
        `Playoff ${index + 1}`,
        undefined,
        {
          firstSource: source(firstConf, firstPos),
          secondSource: source(secondConf, secondPos),
          firstQualifier: qualifier(firstConf, 'A', firstPos),
          secondQualifier: qualifier(secondConf, 'A', secondPos)
        }
      )
  );

  // Quarter-finals are seeded once the playoffs finish (see seedEw2Bracket):
  // seeds 1–4 are the conference #1/#2 pairs ordered by FIFA rank, seeds 5–8
  // are the playoff winners. Standard 1v8 / 4v5 / 3v6 / 2v7 pairings feed
  // semi-finals that can pair 1v4 and 2v3, with 1v2 possible in the final.
  EW2_QF_SEED_SLOTS.forEach((slot, index) => {
    knockout.push(
      createMatch(
        slot.matchId,
        'QUARTER_FINALS',
        index + 1,
        `Quarter-final ${index + 1}`,
        undefined,
        {
          firstSource: `Seed ${slot.first + 1}`,
          secondSource: `Seed ${slot.second + 1}`
        }
      )
    );
  });

  knockout.push(
    createMatch('ew2-sf-1', 'SEMI_FINALS', 1, 'Semi-final 1', undefined, {
      firstSource: 'Winner quarter-final 1',
      secondSource: 'Winner quarter-final 2',
      winnerTarget: { matchId: 'ew2-f-1', slot: 'first' }
    }),
    createMatch('ew2-sf-2', 'SEMI_FINALS', 2, 'Semi-final 2', undefined, {
      firstSource: 'Winner quarter-final 3',
      secondSource: 'Winner quarter-final 4',
      winnerTarget: { matchId: 'ew2-f-1', slot: 'second' }
    }),
    createMatch('ew2-f-1', 'FINAL', 1, 'Championship final', undefined, {
      firstSource: 'Winner semi-final 1',
      secondSource: 'Winner semi-final 2'
    })
  );

  return propagateDivisional({
    format: 'DIVISIONAL_CONFERENCE_TOURNAMENT',
    id: `ew2-championship-${hashString(seed).toString(36)}`,
    name,
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: [...teams].sort((a, b) => a.fifaRank - b.fifaRank),
    conferences,
    matches: knockout,
    status: 'SCHEDULED'
  });
};

const SC2_QUARTER_FINALS: readonly (readonly [
  string,
  string,
  string,
  number
])[] = [
  ['east', 'south', 'sc2-qf-1', 1],
  ['south', 'east', 'sc2-qf-2', 2],
  ['west', 'central', 'sc2-qf-3', 3],
  ['central', 'west', 'sc2-qf-4', 4]
];

/** Four-conference two-division championship: each of the East, Southeast,
 * West and Central South conferences is split into an Elite division and a
 * Challenger division. The top two of each Challenger are promoted to Elite
 * and the bottom two of each Elite are demoted. The top two of every Elite
 * division join a cross-conference knockout: quarter-finals pair a
 * conference's number one against another conference's number two, then
 * semi-finals and a final. */
export const createSouthCentralTwoDivisionChampionship = (
  seed = 'afc-four-conferences-two-divisions-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): DivisionalTournament => {
  expectConferenceTeams(teams, 47);
  const teamsByCode = new Map(teams.map((team) => [team.countryCode, team]));
  const allocated = new Set<string>();
  const name = 'AFC Four-Conference Two-Division Championship';
  const conferences = FOUR_CONFERENCES.map((definition) => {
    const conferenceTeams = definition.teamCodes
      .map((code) => {
        const team = teamsByCode.get(code);
        if (!team) throw new Error(`Missing divisional team ${code}`);
        if (allocated.has(code))
          throw new Error(`Duplicate divisional allocation ${code}`);
        allocated.add(code);
        return team;
      })
      .sort((a, b) => a.fifaRank - b.fifaRank);
    const eliteSize = Math.ceil(conferenceTeams.length / 2);
    return {
      id: definition.id,
      label: definition.label,
      divisions: buildDivisionLeagues(
        seed,
        name,
        'sc2',
        definition.id,
        definition.label,
        conferenceTeams,
        [
          { id: 'A' as const, label: 'Elite', size: eliteSize },
          {
            id: 'B' as const,
            label: 'Challenger',
            size: conferenceTeams.length - eliteSize
          }
        ]
      )
    };
  });
  if (allocated.size !== teams.length) {
    throw new Error(
      'Divisional conference allocation does not cover all teams'
    );
  }

  const conferenceName = (conferenceId: string): string =>
    FOUR_CONFERENCES.find((conference) => conference.id === conferenceId)
      ?.label ?? conferenceId;
  const quarterFinals: ConferenceMatch[] = SC2_QUARTER_FINALS.map(
    ([firstConference, secondConference, id, number]) =>
      createMatch(
        id,
        'QUARTER_FINALS',
        number,
        `Quarter-final ${number}`,
        undefined,
        {
          firstSource: `${conferenceName(firstConference)} Elite #1`,
          secondSource: `${conferenceName(secondConference)} Elite #2`,
          firstQualifier: qualifier(firstConference, 'A', 1),
          secondQualifier: qualifier(secondConference, 'A', 2)
        }
      )
  );

  const knockout: ConferenceMatch[] = [
    ...quarterFinals,
    createMatch('sc2-sf-1', 'SEMI_FINALS', 1, 'Semi-final 1', undefined, {
      firstSource: 'Winner quarter-final 1',
      secondSource: 'Winner quarter-final 3',
      winnerTarget: { matchId: 'sc2-f-1', slot: 'first' }
    }),
    createMatch('sc2-sf-2', 'SEMI_FINALS', 2, 'Semi-final 2', undefined, {
      firstSource: 'Winner quarter-final 2',
      secondSource: 'Winner quarter-final 4',
      winnerTarget: { matchId: 'sc2-f-1', slot: 'second' }
    }),
    createMatch('sc2-f-1', 'FINAL', 1, 'Championship final', undefined, {
      firstSource: 'Winner semi-final 1',
      secondSource: 'Winner semi-final 2'
    })
  ];

  // Wire quarter-final advancement into the semi-finals.
  const byId = new Map(knockout.map((match) => [match.id, match]));
  byId.get('sc2-qf-1')!.winnerTarget = { matchId: 'sc2-sf-1', slot: 'first' };
  byId.get('sc2-qf-3')!.winnerTarget = { matchId: 'sc2-sf-1', slot: 'second' };
  byId.get('sc2-qf-2')!.winnerTarget = { matchId: 'sc2-sf-2', slot: 'first' };
  byId.get('sc2-qf-4')!.winnerTarget = { matchId: 'sc2-sf-2', slot: 'second' };

  return propagateDivisional({
    format: 'DIVISIONAL_CONFERENCE_TOURNAMENT',
    id: `sc2-championship-${hashString(seed).toString(36)}`,
    name,
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: [...teams].sort((a, b) => a.fifaRank - b.fifaRank),
    conferences,
    matches: knockout,
    status: 'SCHEDULED'
  });
};

export const simulateDivisionalLeagueMatch = (
  tournament: DivisionalTournament,
  conferenceId: string,
  divisionId: DivisionId,
  roundIndex: number,
  matchIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament => {
  const conference = tournament.conferences.find(
    (entry) => entry.id === conferenceId
  );
  const division = conference?.divisions.find(
    (entry) => entry.id === divisionId
  );
  if (!conference || !division) {
    throw new Error(`Unknown division ${conferenceId}/${divisionId}`);
  }
  const nextLeague = simulateLeagueMatch(
    division.league,
    roundIndex,
    matchIndex,
    variance
  );
  return propagateDivisional({
    ...tournament,
    conferences: tournament.conferences.map((entry) =>
      entry.id !== conferenceId
        ? entry
        : {
            ...entry,
            divisions: entry.divisions.map((divisionEntry) =>
              divisionEntry.id === divisionId
                ? { ...divisionEntry, league: nextLeague }
                : divisionEntry
            )
          }
    )
  });
};

export const simulateDivisionalLeagueRound = (
  tournament: DivisionalTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament =>
  propagateDivisional({
    ...tournament,
    conferences: tournament.conferences.map((conference) => ({
      ...conference,
      divisions: conference.divisions.map((division) => ({
        ...division,
        league: division.league.rounds[roundIndex]
          ? simulateLeagueRound(division.league, roundIndex, variance)
          : division.league
      }))
    }))
  });

export const simulateWholeDivisionalLeague = (
  tournament: DivisionalTournament,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament =>
  propagateDivisional({
    ...tournament,
    conferences: tournament.conferences.map((conference) => ({
      ...conference,
      divisions: conference.divisions.map((division) => ({
        ...division,
        league: simulateWholeLeague(division.league, variance)
      }))
    }))
  });

export const simulateDivisionalMatch = (
  tournament: DivisionalTournament,
  matchId: string,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament => {
  const source = tournament.matches.find((match) => match.id === matchId);
  if (!source) throw new Error(`Unknown divisional match ${matchId}`);
  if (source.status !== 'SCHEDULED') return tournament;
  if (!source.firstTeamId || !source.secondTeamId) return tournament;
  const first = tournament.teams.find((team) => team.id === source.firstTeamId);
  const second = tournament.teams.find(
    (team) => team.id === source.secondTeamId
  );
  if (!first || !second)
    throw new Error('Divisional match references an unknown team');

  const score = simulateMatch(
    first,
    second,
    `${tournament.seed}:${matchId}`,
    true,
    variance
  );
  const next = structuredClone(tournament);
  const match = next.matches.find((entry) => entry.id === matchId);
  if (!match) return tournament;
  match.status = 'COMPLETED';
  match.firstScore = score.firstGoals;
  match.secondScore = score.secondGoals;
  match.extraTimeFirstScore = score.extraTimeFirstGoals;
  match.extraTimeSecondScore = score.extraTimeSecondGoals;
  match.penaltyFirstScore = score.penaltyFirstGoals;
  match.penaltySecondScore = score.penaltySecondGoals;
  match.expectedGoalsFirst = score.expectedGoalsFirst;
  match.expectedGoalsSecond = score.expectedGoalsSecond;
  match.decidedBy = score.decidedBy;
  match.winnerTeamId =
    score.winnerSide === 'FIRST' ? source.firstTeamId : source.secondTeamId;
  return propagateDivisional(next);
};

export const simulateDivisionalStage = (
  tournament: DivisionalTournament,
  stage: ConferenceStage,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament => {
  let next = tournament;
  for (const match of tournament.matches.filter(
    (entry) => entry.stage === stage
  )) {
    next = simulateDivisionalMatch(next, match.id, variance);
  }
  return next;
};

export const simulateEntireDivisionalKnockout = (
  tournament: DivisionalTournament,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament => {
  let next = tournament;
  for (const stage of divisionalStageSequence(tournament)) {
    next = simulateDivisionalStage(next, stage, variance);
  }
  return next;
};

export const simulateWholeDivisionalChampionship = (
  tournament: DivisionalTournament,
  variance = DEFAULT_MATCH_VARIANCE
): DivisionalTournament =>
  simulateEntireDivisionalKnockout(
    simulateWholeDivisionalLeague(tournament, variance),
    variance
  );

export const divisionalChampionshipInfo = (
  tournament: DivisionalTournament
) => {
  const infos = tournament.conferences.flatMap((conference) =>
    conference.divisions.map((division) => leagueInfo(division.league))
  );
  const roundsTotal = Math.max(...infos.map((info) => info.roundsTotal));
  let currentRoundIndex: number | null = null;
  for (let roundIndex = 0; roundIndex < roundsTotal; roundIndex += 1) {
    const incomplete = tournament.conferences.some((conference) =>
      conference.divisions.some((division) =>
        division.league.rounds[roundIndex]?.matches.some(
          (match) => match.firstGoals === null
        )
      )
    );
    if (incomplete) {
      currentRoundIndex = roundIndex;
      break;
    }
  }
  const leagueComplete = infos.every((info) => info.complete);
  const stages = divisionalStageSequence(tournament);
  const currentStage = stages.find((stage) =>
    tournament.matches.some(
      (match) => match.stage === stage && match.status !== 'COMPLETED'
    )
  );
  return {
    leagueMatchesPlayed: infos.reduce(
      (total, info) => total + info.matchesPlayed,
      0
    ),
    leagueMatchesTotal: infos.reduce(
      (total, info) => total + info.matchesTotal,
      0
    ),
    knockoutMatchesPlayed: tournament.matches.filter(
      (match) => match.status === 'COMPLETED'
    ).length,
    knockoutMatchesTotal: tournament.matches.length,
    roundsTotal,
    currentRoundIndex,
    leagueComplete,
    currentStage,
    currentStageLabel: currentStage
      ? DIVISIONAL_STAGE_LABELS[currentStage]
      : 'Complete',
    complete: Boolean(tournament.championTeamId),
    championTeamId: tournament.championTeamId
  };
};
