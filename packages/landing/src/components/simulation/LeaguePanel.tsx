'use client';

import {
  leagueInfo,
  leagueStandings,
  type LeagueTournament
} from '@open.asean.championship/simulation';
import { useState } from 'react';
import { flagEmoji } from '@/lib/flags';

type LeaguePanelTab = 'standings' | 'fixtures' | 'teams';

interface LeaguePanelProps {
  league: LeagueTournament;
  onSimulateMatch: (roundIndex: number, matchIndex: number) => void;
  showStats?: boolean;
  showTabs?: boolean;
  showRoundSelector?: boolean;
  teamsAsList?: boolean;
  teamBadges?: Record<string, string>;
  teamGroups?: { id: string; label: string; teamIds: string[] }[];
  standingsPreviewCount?: number;
  tab?: LeaguePanelTab;
  onTabChange?: (tab: LeaguePanelTab) => void;
  roundIndex?: number;
  onRoundIndexChange?: (roundIndex: number) => void;
}

export default function LeaguePanel({
  league,
  onSimulateMatch,
  showStats = true,
  showTabs = true,
  showRoundSelector = true,
  teamsAsList = false,
  teamBadges,
  teamGroups,
  standingsPreviewCount,
  tab: controlledTab,
  onTabChange,
  roundIndex: controlledRoundIndex,
  onRoundIndexChange
}: LeaguePanelProps) {
  const [internalRoundIndex, setInternalRoundIndex] = useState(0);
  const [internalTab, setInternalTab] = useState<LeaguePanelTab>('standings');
  const [showFullStandings, setShowFullStandings] = useState(false);
  const tab = controlledTab ?? internalTab;
  const roundIndex = controlledRoundIndex ?? internalRoundIndex;
  const selectTab = (nextTab: LeaguePanelTab): void => {
    if (onTabChange) onTabChange(nextTab);
    else setInternalTab(nextTab);
  };
  const selectRound = (nextRoundIndex: number): void => {
    if (onRoundIndexChange) onRoundIndexChange(nextRoundIndex);
    else setInternalRoundIndex(nextRoundIndex);
  };

  const info = leagueInfo(league);
  const standings = leagueStandings(league);
  const visibleStandings =
    standingsPreviewCount && !showFullStandings
      ? standings.slice(0, standingsPreviewCount)
      : standings;
  const teamsById = new Map(league.teams.map((team) => [team.id, team]));
  const selectedRound =
    league.rounds[Math.min(roundIndex, league.rounds.length - 1)];
  const champion = info.championTeamId
    ? teamsById.get(info.championTeamId)?.name
    : null;

  const renderFixtureCard = (
    match: LeagueTournament['rounds'][number]['matches'][number],
    matchIndex: number
  ) => {
    const first = teamsById.get(match.firstTeamId);
    const second = teamsById.get(match.secondTeamId);
    const played = match.firstGoals !== null;
    return (
      <article
        key={match.id}
        className="border-base-300 bg-base-100 rounded-2xl border p-4"
      >
        {teamBadges?.[match.firstTeamId] && !teamGroups && (
          <div className="mb-2 text-xs font-semibold">
            Group {teamBadges[match.firstTeamId]}
          </div>
        )}
        <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto]">
          <div className="sm:text-right">
            <strong>
              {flagEmoji(first?.countryCode)} {first?.name}
            </strong>
          </div>
          <div className="bg-primary text-primary-content min-w-20 rounded-xl px-4 py-2 text-center text-xl font-black">
            {played ? `${match.firstGoals}–${match.secondGoals}` : 'vs'}
          </div>
          <div>
            <strong>
              {flagEmoji(second?.countryCode)} {second?.name}
            </strong>
          </div>
          {!played ? (
            <button
              type="button"
              className="btn btn-xs"
              onClick={() =>
                onSimulateMatch(selectedRound.number - 1, matchIndex)
              }
            >
              Simulate
            </button>
          ) : (
            <span className="text-xs">
              xG {match.expectedGoalsFirst?.toFixed(2)}–
              {match.expectedGoalsSecond?.toFixed(2)}
            </span>
          )}
        </div>
      </article>
    );
  };

  const renderTeamCard = (
    team: (typeof league.teams)[number],
    index: number
  ) => (
    <article
      key={team.id}
      className="border-base-300 bg-base-100 rounded-2xl border p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <span>
              {flagEmoji(team.countryCode)} {team.name}
            </span>
            {teamBadges?.[team.id] && (
              <span className="badge badge-ghost badge-xs">
                Group {teamBadges[team.id]}
              </span>
            )}
          </h3>
          <p className="text-sm">
            Seed {index + 1} · {team.countryCode}
          </p>
        </div>
        <span className="badge badge-primary">FIFA #{team.fifaRank}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="bg-base-100 border border-base-300 rounded-xl p-3">
          <span>Points</span>
          <strong className="block">{team.totalPoints.toFixed(1)}</strong>
        </div>
        <div className="bg-base-100 border border-base-300 rounded-xl p-3">
          <span>Rated matches</span>
          <strong className="block">{team.ratedMatches}</strong>
        </div>
      </div>
    </article>
  );

  const selectedFixtures = selectedRound.matches.map((match, matchIndex) => ({
    match,
    matchIndex
  }));
  const groupedFixtures = teamGroups?.map((group) => ({
    ...group,
    fixtures: selectedFixtures.filter(({ match }) =>
      group.teamIds.includes(match.firstTeamId)
    )
  }));

  return (
    <>
      {showStats && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
            <span className="text-xs">Matches</span>
            <strong className="block text-2xl">
              {info.matchesPlayed}/{info.matchesTotal}
            </strong>
          </div>
          <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
            <span className="text-xs">Rounds</span>
            <strong className="block text-2xl">{info.roundsTotal}</strong>
          </div>
          <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
            <span className="text-xs">Format</span>
            <strong className="block text-2xl">Round robin</strong>
          </div>
          <div className="bg-primary text-primary-content rounded-2xl p-4">
            <span className="text-xs">Champion</span>
            <strong className="block truncate text-2xl">
              {champion ?? 'Undecided'}
            </strong>
          </div>
        </div>
      )}

      {showTabs && (
        <div className="tabs tabs-boxed border-base-300 bg-base-100 mt-6 w-fit rounded-full border p-1">
          {(['standings', 'fixtures', 'teams'] as const).map((name) => (
            <button
              key={name}
              type="button"
              className={`tab rounded-full ${tab === name ? 'tab-active' : ''}`}
              onClick={() => selectTab(name)}
            >
              {name[0].toUpperCase() + name.slice(1)}
            </button>
          ))}
        </div>
      )}

      {tab === 'standings' && (
        <section className="border-base-300 mt-4 overflow-x-auto rounded-2xl border">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>#</th>
                <th>Team</th>
                <th>P</th>
                <th>W/D/L</th>
                <th>GF</th>
                <th>GA</th>
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              {visibleStandings.map((row) => (
                <tr
                  key={row.teamId}
                  className={row.rank === 1 && info.complete ? 'font-bold' : ''}
                >
                  <td>{row.rank}</td>
                  <td>
                    <div className="flex items-center gap-2 font-semibold">
                      <span>
                        {flagEmoji(row.countryCode)} {row.teamName}
                      </span>
                      {teamBadges?.[row.teamId] && (
                        <span className="badge badge-ghost badge-xs">
                          Group {teamBadges[row.teamId]}
                        </span>
                      )}
                    </div>
                    <div className="text-xs">FIFA #{row.fifaRank}</div>
                  </td>
                  <td>{row.played}</td>
                  <td>
                    {row.wins}/{row.draws}/{row.losses}
                  </td>
                  <td>{row.goalsFor}</td>
                  <td>{row.goalsAgainst}</td>
                  <td>{row.goalDifference}</td>
                  <td className="font-black">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {standingsPreviewCount &&
            standings.length > standingsPreviewCount && (
              <div className="border-base-300 flex justify-center border-t p-2">
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => setShowFullStandings((current) => !current)}
                >
                  {showFullStandings
                    ? `Hide full table — top ${standingsPreviewCount} only`
                    : 'Show full table'}
                </button>
              </div>
            )}
        </section>
      )}

      {tab === 'fixtures' && (
        <section
          className={`mt-4 grid gap-4 ${showRoundSelector ? 'lg:grid-cols-[220px_1fr]' : ''}`}
        >
          {showRoundSelector && (
            <aside className="border-base-300 h-fit rounded-2xl border p-3">
              <div className="grid grid-cols-1 gap-2">
                {league.rounds.map((round, index) => (
                  <button
                    key={round.number}
                    type="button"
                    className={`btn btn-sm ${index === roundIndex ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => selectRound(index)}
                  >
                    R{round.number}
                  </button>
                ))}
              </div>
            </aside>
          )}
          <div className="grid gap-3">
            <div className="border-base-300 bg-base-100 rounded-2xl border p-4 text-sm">
              Round {selectedRound.number} bye:{' '}
              <strong>
                {selectedRound.byeTeamId
                  ? teamsById.get(selectedRound.byeTeamId)?.name
                  : 'None'}
              </strong>
            </div>
            {groupedFixtures?.length ? (
              <div className="grid items-start gap-4 xl:grid-cols-2">
                {groupedFixtures.map((group) => (
                  <section key={group.id}>
                    <h3 className="text-lg font-black">{group.label}</h3>
                    <div className="mt-3 grid gap-3">
                      {group.fixtures.map(({ match, matchIndex }) =>
                        renderFixtureCard(match, matchIndex)
                      )}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              selectedFixtures.map(({ match, matchIndex }) =>
                renderFixtureCard(match, matchIndex)
              )
            )}
          </div>
        </section>
      )}

      {tab === 'teams' &&
        (teamGroups ? (
          <div className="mt-4 grid items-start gap-6 xl:grid-cols-2">
            {teamGroups.map((group) => {
              const teams = group.teamIds
                .map((teamId) => teamsById.get(teamId))
                .filter((team): team is NonNullable<typeof team> =>
                  Boolean(team)
                );
              return (
                <section key={group.id}>
                  <h3 className="text-xl font-black">{group.label}</h3>
                  <p className="mt-1 text-sm">{teams.length} teams</p>
                  <div className="mt-3 grid gap-3">
                    {teams.map((team) =>
                      renderTeamCard(
                        team,
                        league.teams.findIndex((entry) => entry.id === team.id)
                      )
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <section
            className={`mt-4 grid gap-3 ${teamsAsList ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'}`}
          >
            {league.teams.map((team, index) => renderTeamCard(team, index))}
          </section>
        ))}
    </>
  );
}
