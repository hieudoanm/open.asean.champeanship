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
import type {
  AseanTeam,
  ConferenceLayout,
  ConferenceMatch,
  ConferenceStage,
  ConferenceTournament
} from './types.js';

export const CONFERENCE_CHAMPIONSHIP_TEAM_COUNT = 47;

type ConferenceId = 'east' | 'west' | 'south' | 'central';
type Slot = 'first' | 'second';

interface ConferenceDefinition {
  id: ConferenceId;
  label: string;
  teamCodes: readonly string[];
}

interface Advancement {
  target: string;
  slot: Slot;
}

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
const SAFF_WESTERN = ['BHU', 'IND', 'MDV', 'NEP', 'PAK', 'SRI'] as const;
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

/** The two-conference split keeps the western half as WAFF + CAFA + the six
 * western/northern SAFF associations. The eastern half is EAFF + AFF +
 * Bangladesh. The resulting 23-team East conference has one bye per round. */
export const EAST_WEST_CONFERENCES: readonly ConferenceDefinition[] = [
  {
    id: 'east',
    label: 'East',
    teamCodes: [...EAFF, ...AFF, 'BAN']
  },
  {
    id: 'west',
    label: 'West',
    teamCodes: [...WAFF, ...CAFA, ...SAFF_WESTERN]
  }
] as const;

/** The four-conference split preserves WAFF, CAFA, EAFF, and AFF. Bangladesh
 * joins the 11-team eastern conference even though it belongs to the South
 * Conference subregion — it is the easternmost SAFF member. The Philippines
 * returns to the 12-team Southeast conference. */
export const FOUR_CONFERENCES: readonly ConferenceDefinition[] = [
  {
    id: 'east',
    label: 'East',
    teamCodes: [...EAFF, 'BAN']
  },
  {
    id: 'west',
    label: 'West',
    teamCodes: WAFF
  },
  {
    id: 'south',
    label: 'Southeast',
    teamCodes: [...AFF]
  },
  {
    id: 'central',
    label: 'Central South',
    teamCodes: [...CAFA, ...SAFF_WESTERN]
  }
] as const;

export const CONFERENCE_STAGE_LABELS: Record<ConferenceStage, string> = {
  PLAYOFF: 'Playoffs',
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  CONFERENCE_FINAL: 'Conference final',
  CHAMPIONSHIP_SEMI_FINAL: 'Championship semi-finals',
  FINAL: 'Final'
};

export const CONFERENCE_STAGE_SEQUENCE: Record<
  ConferenceLayout,
  readonly ConferenceStage[]
> = {
  EAST_WEST: [
    'PLAYOFF',
    'ROUND_OF_16',
    'QUARTER_FINALS',
    'SEMI_FINALS',
    'CONFERENCE_FINAL',
    'FINAL'
  ],
  EAST_WEST_SOUTH_CENTRAL: [
    'PLAYOFF',
    'QUARTER_FINALS',
    'SEMI_FINALS',
    'CONFERENCE_FINAL',
    'CHAMPIONSHIP_SEMI_FINAL',
    'FINAL'
  ]
} as const;

const definitionsFor = (
  layout: ConferenceLayout
): readonly ConferenceDefinition[] =>
  layout === 'EAST_WEST' ? EAST_WEST_CONFERENCES : FOUR_CONFERENCES;

const layoutPrefix = (layout: ConferenceLayout): string =>
  layout === 'EAST_WEST' ? 'ew' : 'ewsc';

const ordered = (teams: readonly AseanTeam[]): AseanTeam[] =>
  [...teams].sort((a, b) => a.fifaRank - b.fifaRank);

const expectTeams = (teams: readonly AseanTeam[]): void => {
  if (teams.length !== CONFERENCE_CHAMPIONSHIP_TEAM_COUNT) {
    throw new Error(
      `Expected ${CONFERENCE_CHAMPIONSHIP_TEAM_COUNT} conference teams, received ${teams.length}`
    );
  }
  if (new Set(teams.map((team) => team.countryCode)).size !== teams.length) {
    throw new Error('Conference teams contain duplicate country codes');
  }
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

const positionalSource = (value: number | `p${1 | 2 | 3 | 4}`): string =>
  typeof value === 'number'
    ? `League #${value}`
    : `Winner playoff ${value.slice(1)}`;

const createConferenceBracket = (
  prefix: string,
  conferenceId: ConferenceId,
  bracketSize: 8 | 16
): ConferenceMatch[] => {
  const base = `${prefix}-${conferenceId}`;
  const matches: ConferenceMatch[] = [];
  const add = (
    id: string,
    stage: ConferenceStage,
    matchNumber: number,
    label: string,
    patch: Partial<ConferenceMatch> = {}
  ): void => {
    matches.push(
      createMatch(id, stage, matchNumber, label, conferenceId, patch)
    );
  };

  if (bracketSize === 16) {
    const playoffPairs: [number, number][] = [
      [13, 20],
      [14, 19],
      [15, 18],
      [16, 17]
    ];
    playoffPairs.forEach(([first, second], index) => {
      add(
        `${base}-p-${index + 1}`,
        'PLAYOFF',
        index + 1,
        `Playoff ${index + 1}`,
        {
          firstSource: `League #${first}`,
          secondSource: `League #${second}`
        }
      );
    });

    const r16Pairs: [
      number | `p${1 | 2 | 3 | 4}`,
      number | `p${1 | 2 | 3 | 4}`
    ][] = [
      [1, 'p4'],
      [8, 9],
      [5, 12],
      [4, 'p1'],
      [3, 'p2'],
      [6, 11],
      [7, 10],
      [2, 'p3']
    ];
    r16Pairs.forEach(([first, second], index) => {
      add(
        `${base}-r16-${index + 1}`,
        'ROUND_OF_16',
        index + 1,
        `Round of 16 · ${index + 1}`,
        {
          firstSource: positionalSource(first),
          secondSource: positionalSource(second)
        }
      );
    });

    for (let index = 0; index < 4; index += 1) {
      add(
        `${base}-qf-${index + 1}`,
        'QUARTER_FINALS',
        index + 1,
        `Quarter-final ${index + 1}`,
        {
          firstSource: `Winner round of 16 ${index * 2 + 1}`,
          secondSource: `Winner round of 16 ${index * 2 + 2}`
        }
      );
    }
  } else {
    const playoffPairs: [number, number][] = [
      [7, 10],
      [8, 9]
    ];
    playoffPairs.forEach(([first, second], index) => {
      add(
        `${base}-p-${index + 1}`,
        'PLAYOFF',
        index + 1,
        `Playoff ${index + 1}`,
        {
          firstSource: `League #${first}`,
          secondSource: `League #${second}`
        }
      );
    });

    const quarterFinalPairs: [
      number | `p${1 | 2 | 3 | 4}`,
      number | `p${1 | 2 | 3 | 4}`
    ][] = [
      [1, 'p2'],
      [4, 5],
      [3, 6],
      [2, 'p1']
    ];
    quarterFinalPairs.forEach(([first, second], index) => {
      add(
        `${base}-qf-${index + 1}`,
        'QUARTER_FINALS',
        index + 1,
        `Quarter-final ${index + 1}`,
        {
          firstSource: positionalSource(first),
          secondSource: positionalSource(second)
        }
      );
    });
  }

  for (let index = 0; index < 2; index += 1) {
    add(
      `${base}-sf-${index + 1}`,
      'SEMI_FINALS',
      index + 1,
      `Semi-final ${index + 1}`,
      {
        firstSource: `Winner quarter-final ${index * 2 + 1}`,
        secondSource: `Winner quarter-final ${index * 2 + 2}`
      }
    );
  }
  add(`${base}-cf-1`, 'CONFERENCE_FINAL', 1, 'Conference final', {
    firstSource: 'Winner semi-final 1',
    secondSource: 'Winner semi-final 2'
  });
  return matches;
};

const createOverallMatches = (
  layout: ConferenceLayout,
  prefix: string
): ConferenceMatch[] => {
  if (layout === 'EAST_WEST') {
    return [
      createMatch(
        `${prefix}-f-1`,
        'FINAL',
        1,
        'Championship final',
        undefined,
        {
          firstSource: 'East champion',
          secondSource: 'West champion'
        }
      )
    ];
  }
  return [
    createMatch(
      `${prefix}-csf-1`,
      'CHAMPIONSHIP_SEMI_FINAL',
      1,
      'Championship semi-final 1',
      undefined,
      { firstSource: 'East champion', secondSource: 'South champion' }
    ),
    createMatch(
      `${prefix}-csf-2`,
      'CHAMPIONSHIP_SEMI_FINAL',
      2,
      'Championship semi-final 2',
      undefined,
      { firstSource: 'West champion', secondSource: 'Central champion' }
    ),
    createMatch(`${prefix}-f-1`, 'FINAL', 1, 'Championship final', undefined, {
      firstSource: 'Winner championship semi-final 1',
      secondSource: 'Winner championship semi-final 2'
    })
  ];
};

const advancementFor = (
  layout: ConferenceLayout,
  prefix: string
): Record<string, Advancement> => {
  const advancement: Record<string, Advancement> = {};
  const bracketSize = layout === 'EAST_WEST' ? 16 : 8;
  for (const conference of definitionsFor(layout)) {
    const base = `${prefix}-${conference.id}`;
    if (bracketSize === 16) {
      advancement[`${base}-p-1`] = { target: `${base}-r16-4`, slot: 'second' };
      advancement[`${base}-p-2`] = { target: `${base}-r16-5`, slot: 'second' };
      advancement[`${base}-p-3`] = { target: `${base}-r16-8`, slot: 'second' };
      advancement[`${base}-p-4`] = { target: `${base}-r16-1`, slot: 'second' };
      for (let index = 1; index <= 8; index += 1) {
        advancement[`${base}-r16-${index}`] = {
          target: `${base}-qf-${Math.ceil(index / 2)}`,
          slot: index % 2 === 1 ? 'first' : 'second'
        };
      }
    } else {
      advancement[`${base}-p-1`] = { target: `${base}-qf-4`, slot: 'second' };
      advancement[`${base}-p-2`] = { target: `${base}-qf-1`, slot: 'second' };
    }
    for (let index = 1; index <= 4; index += 1) {
      advancement[`${base}-qf-${index}`] = {
        target: `${base}-sf-${Math.ceil(index / 2)}`,
        slot: index % 2 === 1 ? 'first' : 'second'
      };
    }
    for (let index = 1; index <= 2; index += 1) {
      advancement[`${base}-sf-${index}`] = {
        target: `${base}-cf-1`,
        slot: index === 1 ? 'first' : 'second'
      };
    }

    if (layout === 'EAST_WEST') {
      advancement[`${base}-cf-1`] = {
        target: `${prefix}-f-1`,
        slot: conference.id === 'east' ? 'first' : 'second'
      };
    } else {
      const target =
        conference.id === 'east' || conference.id === 'south'
          ? `${prefix}-csf-1`
          : `${prefix}-csf-2`;
      advancement[`${base}-cf-1`] = {
        target,
        slot:
          conference.id === 'east' || conference.id === 'west'
            ? 'first'
            : 'second'
      };
    }
  }
  if (layout === 'EAST_WEST_SOUTH_CENTRAL') {
    advancement[`${prefix}-csf-1`] = { target: `${prefix}-f-1`, slot: 'first' };
    advancement[`${prefix}-csf-2`] = {
      target: `${prefix}-f-1`,
      slot: 'second'
    };
  }
  return advancement;
};

const assignSlot = (
  tournament: ConferenceTournament,
  advancement: Advancement | undefined,
  teamId: string | undefined
): void => {
  if (!advancement || !teamId) return;
  const target = tournament.matches.find(
    (match) => match.id === advancement.target
  );
  if (!target) return;
  if (advancement.slot === 'first') target.firstTeamId ??= teamId;
  else target.secondTeamId ??= teamId;
};

const propagateConference = (
  tournament: ConferenceTournament
): ConferenceTournament => {
  const conferenceById = new Map(
    tournament.conferences.map((conference) => [conference.id, conference])
  );

  for (const conference of tournament.conferences) {
    if (!leagueInfo(conference.league).complete) continue;
    const standings = leagueStandings(conference.league);
    for (const match of tournament.matches) {
      if (match.conferenceId !== conference.id) continue;
      const firstPosition = /^League #(\d+)$/.exec(match.firstSource ?? '');
      const secondPosition = /^League #(\d+)$/.exec(match.secondSource ?? '');
      if (firstPosition) {
        match.firstTeamId ??= standings[Number(firstPosition[1]) - 1]?.teamId;
      }
      if (secondPosition) {
        match.secondTeamId ??= standings[Number(secondPosition[1]) - 1]?.teamId;
      }
    }
  }

  const advancement = advancementFor(
    tournament.layout,
    layoutPrefix(tournament.layout)
  );
  for (const match of tournament.matches) {
    if (match.status !== 'COMPLETED' || !match.winnerTeamId) continue;
    assignSlot(tournament, advancement[match.id], match.winnerTeamId);
  }

  // Guard against malformed imported state that lacks a conference object.
  for (const match of tournament.matches) {
    if (!match.conferenceId) continue;
    if (!conferenceById.has(match.conferenceId as ConferenceId)) {
      match.status = 'SCHEDULED';
    }
  }

  tournament.championTeamId = tournament.matches.find(
    (match) => match.stage === 'FINAL'
  )?.winnerTeamId;
  const anyLeaguePlayed = tournament.conferences.some((conference) =>
    conference.league.rounds.some((round) =>
      round.matches.some((match) => match.firstGoals !== null)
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

const createConferenceTournament = (
  layout: ConferenceLayout,
  seed: string,
  teams: readonly AseanTeam[]
): ConferenceTournament => {
  expectTeams(teams);
  const orderedTeams = ordered(teams);
  const teamsByCode = new Map(
    orderedTeams.map((team) => [team.countryCode, team])
  );
  const definitions = definitionsFor(layout);
  const allocated = new Set<string>();
  const prefix = layoutPrefix(layout);
  const name =
    layout === 'EAST_WEST'
      ? 'AFC East–West Conference Championship'
      : 'AFC East · West · South · Central Championship';

  const conferences = definitions.map((definition) => {
    const conferenceTeams = definition.teamCodes.map((code) => {
      const team = teamsByCode.get(code);
      if (!team) throw new Error(`Missing conference team ${code}`);
      if (allocated.has(code))
        throw new Error(`Duplicate conference allocation ${code}`);
      allocated.add(code);
      return team;
    });
    return {
      id: definition.id,
      label: definition.label,
      league: createRoundRobinLeague(
        `${seed}:${definition.id}`,
        conferenceTeams,
        `${name} — ${definition.label}`,
        `${prefix}-${definition.id}-league`,
        `${prefix}-${definition.id}`
      )
    };
  });
  if (allocated.size !== teams.length) {
    const missing = orderedTeams
      .map((team) => team.countryCode)
      .filter((code) => !allocated.has(code));
    throw new Error(`Unallocated conference teams: ${missing.join(', ')}`);
  }

  const bracketSize = layout === 'EAST_WEST' ? 16 : 8;
  const matches = definitions.flatMap((definition) =>
    createConferenceBracket(prefix, definition.id, bracketSize)
  );
  matches.push(...createOverallMatches(layout, prefix));

  return propagateConference({
    format: 'CONFERENCE_TOURNAMENT',
    layout,
    id: `${prefix}-championship-${hashString(seed).toString(36)}`,
    name,
    seed,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    teams: orderedTeams,
    conferences,
    matches,
    status: 'SCHEDULED'
  });
};

export const createEastWestConferenceChampionship = (
  seed = 'afc-east-west-conferences-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): ConferenceTournament => createConferenceTournament('EAST_WEST', seed, teams);

export const createFourConferenceChampionship = (
  seed = 'afc-four-conferences-2026',
  teams: readonly AseanTeam[] = CONFERENCE_TEAMS
): ConferenceTournament =>
  createConferenceTournament('EAST_WEST_SOUTH_CENTRAL', seed, teams);

export const simulateConferenceLeagueMatch = (
  tournament: ConferenceTournament,
  conferenceId: string,
  roundIndex: number,
  matchIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament => {
  const conference = tournament.conferences.find(
    (entry) => entry.id === conferenceId
  );
  if (!conference) throw new Error(`Unknown conference ${conferenceId}`);
  const nextLeague = simulateLeagueMatch(
    conference.league,
    roundIndex,
    matchIndex,
    variance
  );
  return propagateConference({
    ...tournament,
    conferences: tournament.conferences.map((entry) =>
      entry.id === conferenceId ? { ...entry, league: nextLeague } : entry
    )
  });
};

export const simulateConferenceLeagueRound = (
  tournament: ConferenceTournament,
  roundIndex: number,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament =>
  propagateConference({
    ...tournament,
    conferences: tournament.conferences.map((conference) => ({
      ...conference,
      league: conference.league.rounds[roundIndex]
        ? simulateLeagueRound(conference.league, roundIndex, variance)
        : conference.league
    }))
  });

export const simulateWholeConferenceLeague = (
  tournament: ConferenceTournament,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament =>
  propagateConference({
    ...tournament,
    conferences: tournament.conferences.map((conference) => ({
      ...conference,
      league: simulateWholeLeague(conference.league, variance)
    }))
  });

export const simulateConferenceMatch = (
  tournament: ConferenceTournament,
  matchId: string,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament => {
  const source = tournament.matches.find((match) => match.id === matchId);
  if (!source) throw new Error(`Unknown conference match ${matchId}`);
  if (source.status !== 'SCHEDULED') return tournament;
  if (!source.firstTeamId || !source.secondTeamId) return tournament;
  const first = tournament.teams.find((team) => team.id === source.firstTeamId);
  const second = tournament.teams.find(
    (team) => team.id === source.secondTeamId
  );
  if (!first || !second)
    throw new Error('Conference match references an unknown team');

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
  return propagateConference(next);
};

export const simulateConferenceStage = (
  tournament: ConferenceTournament,
  stage: ConferenceStage,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament => {
  let next = tournament;
  for (const match of tournament.matches.filter(
    (entry) => entry.stage === stage
  )) {
    next = simulateConferenceMatch(next, match.id, variance);
  }
  return next;
};

export const simulateEntireConferenceKnockout = (
  tournament: ConferenceTournament,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament => {
  let next = tournament;
  for (const stage of CONFERENCE_STAGE_SEQUENCE[tournament.layout]) {
    next = simulateConferenceStage(next, stage, variance);
  }
  return next;
};

export const simulateWholeConferenceChampionship = (
  tournament: ConferenceTournament,
  variance = DEFAULT_MATCH_VARIANCE
): ConferenceTournament =>
  simulateEntireConferenceKnockout(
    simulateWholeConferenceLeague(tournament, variance),
    variance
  );

export const conferenceChampionshipInfo = (
  tournament: ConferenceTournament
) => {
  const leagueInfos = tournament.conferences.map((conference) =>
    leagueInfo(conference.league)
  );
  const roundsTotal = Math.max(...leagueInfos.map((info) => info.roundsTotal));
  let currentRoundIndex: number | null = null;
  for (let roundIndex = 0; roundIndex < roundsTotal; roundIndex += 1) {
    const incomplete = tournament.conferences.some((conference) =>
      conference.league.rounds[roundIndex]?.matches.some(
        (match) => match.firstGoals === null
      )
    );
    if (incomplete) {
      currentRoundIndex = roundIndex;
      break;
    }
  }
  const knockoutPlayed = tournament.matches.filter(
    (match) => match.status === 'COMPLETED'
  ).length;
  const leagueComplete = leagueInfos.every((info) => info.complete);
  const currentStage = CONFERENCE_STAGE_SEQUENCE[tournament.layout].find(
    (stage) =>
      tournament.matches.some(
        (match) => match.stage === stage && match.status !== 'COMPLETED'
      )
  );
  return {
    leagueMatchesPlayed: leagueInfos.reduce(
      (total, info) => total + info.matchesPlayed,
      0
    ),
    leagueMatchesTotal: leagueInfos.reduce(
      (total, info) => total + info.matchesTotal,
      0
    ),
    knockoutMatchesPlayed: knockoutPlayed,
    knockoutMatchesTotal: tournament.matches.length,
    roundsTotal,
    currentRoundIndex,
    leagueComplete,
    currentStage,
    currentStageLabel: currentStage
      ? CONFERENCE_STAGE_LABELS[currentStage]
      : 'Complete',
    complete: Boolean(tournament.championTeamId),
    championTeamId: tournament.championTeamId
  };
};
