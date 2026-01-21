import { Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StandingsTable } from '@/components/standings-table';
import { AllTimeRecords } from '@/components/all-time-records';
import { getSeasonData, getAllSeasons, getAllTimeRecords, getPlayoffResults } from '@/lib/sleeper/api';
import { StandingsRow } from '@/lib/sleeper/types';
import { getTeamDisplayName, formatSeasonYear } from '@/lib/utils';
import { LEAGUE_CONFIG } from '@/config/league';

async function getHomePageData() {
  // Fetch current season data
  const currentSeasonData = await getSeasonData(LEAGUE_CONFIG.leagueId);

  // Fetch all historical seasons
  const allSeasons = await getAllSeasons(LEAGUE_CONFIG.leagueId);

  // Get all-time records
  const allTimeRecords = await getAllTimeRecords(allSeasons);

  // Calculate current standings
  const standings: StandingsRow[] = currentSeasonData.teams
    .map((team) => ({
      roster: team.roster,
      user: team.user,
      teamName: getTeamDisplayName(team.user.username, team.user.metadata.team_name),
      wins: team.roster.settings.wins,
      losses: team.roster.settings.losses,
      ties: team.roster.settings.ties || 0,
      pointsFor: team.roster.settings.fpts || 0,
      pointsAgainst: team.roster.settings.fpts_against || 0,
      winPercentage:
        team.roster.settings.wins / (team.roster.settings.wins + team.roster.settings.losses) ||
        0,
      rank: 0, // Will be set after sorting
    }))
    .sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.pointsFor - a.pointsFor;
    })
    .map((team, index) => ({ ...team, rank: index + 1 }));

  // Get playoff results
  const playoffResults = await getPlayoffResults(LEAGUE_CONFIG.leagueId);

  // Find playoff finishers from playoff bracket
  const playoffWinner = playoffResults.winner
    ? standings.find(s => s.roster.roster_id === playoffResults.winner) || standings[0]
    : standings[0];

  const playoffRunnerUp = playoffResults.runnerUp
    ? standings.find(s => s.roster.roster_id === playoffResults.runnerUp) || standings[1]
    : standings[1];

  const playoffThirdPlace = playoffResults.thirdPlace
    ? standings.find(s => s.roster.roster_id === playoffResults.thirdPlace)
    : null;

  const playoffFourthPlace = playoffResults.fourthPlace
    ? standings.find(s => s.roster.roster_id === playoffResults.fourthPlace)
    : null;

  // Calculate current season stats
  const totalSeasons = allSeasons.length;
  const highestScoringTeam = [...standings].sort((a, b) => b.pointsFor - a.pointsFor)[0];
  const highestPointsAgainst = [...standings].sort((a, b) => b.pointsAgainst - a.pointsAgainst)[0];

  // Calculate all-time stats
  const allTimeWinner = [...allTimeRecords].sort((a, b) => b.totalWins - a.totalWins)[0];
  const allTimeLoser = [...allTimeRecords].sort((a, b) => a.totalWins - b.totalWins)[0];
  const allTimeHighestScoring = [...allTimeRecords].sort((a, b) => b.totalPointsFor - a.totalPointsFor)[0];
  const allTimeHighestAgainst = [...allTimeRecords].sort((a, b) => b.totalPointsAgainst - a.totalPointsAgainst)[0];

  return {
    league: currentSeasonData.league,
    standings,
    allTimeRecords,
    totalSeasons,
    // Current season stats
    playoffWinner,
    playoffRunnerUp,
    highestScoringTeam,
    highestPointsAgainst,
    // All-time stats
    allTimeWinner,
    allTimeLoser,
    allTimeHighestScoring,
    allTimeHighestAgainst,
  };
}

export default async function Home() {
  const data = await getHomePageData();

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto py-8 px-4 space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            {data.league.name}
          </h1>
          <p className="text-muted-foreground text-lg">
            {formatSeasonYear(data.league.season)} Season
          </p>
        </div>

        {/* Current Season Stats */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Current Season Stats</h2>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-white dark:from-green-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-green-700 dark:text-green-400 font-semibold">🏆 Champion</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.playoffWinner.teamName}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.playoffWinner.wins}-{data.playoffWinner.losses}
                </p>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-slate-500 bg-gradient-to-br from-slate-50 to-white dark:from-slate-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-slate-700 dark:text-slate-400 font-semibold">🥈 Runner-Up</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.playoffRunnerUp.teamName}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.playoffRunnerUp.wins}-{data.playoffRunnerUp.losses}
                </p>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-blue-700 dark:text-blue-400 font-semibold">⚡ Highest Scorer</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.highestScoringTeam.teamName}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.highestScoringTeam.pointsFor.toFixed(2)} pts
                </p>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-white dark:from-orange-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-orange-700 dark:text-orange-400 font-semibold">🎯 Unluckiest</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.highestPointsAgainst.teamName}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.highestPointsAgainst.pointsAgainst.toFixed(2)} PA
                </p>
              </CardHeader>
            </Card>
          </div>
        </div>

        {/* Current Season Standings */}
        <Card className="border-t-4 border-t-primary">
          <CardHeader>
            <CardTitle>Current Season Standings</CardTitle>
            <CardDescription>
              {formatSeasonYear(data.league.season)} Regular Season
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StandingsTable standings={data.standings} />
          </CardContent>
        </Card>

        {/* All-Time Stats */}
        <div>
          <h2 className="text-2xl font-bold mb-4">All-Time Stats ({data.totalSeasons} Seasons)</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-white dark:from-purple-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-purple-700 dark:text-purple-400 font-semibold">👑 Most Wins</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.allTimeWinner.username}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.allTimeWinner.totalWins} wins
                </p>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-gray-500 bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-gray-700 dark:text-gray-400 font-semibold">😢 Fewest Wins</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.allTimeLoser.username}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.allTimeLoser.totalWins} wins
                </p>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-cyan-500 bg-gradient-to-br from-cyan-50 to-white dark:from-cyan-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-cyan-700 dark:text-cyan-400 font-semibold">🔥 Most Points For</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.allTimeHighestScoring.username}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.allTimeHighestScoring.totalPointsFor.toFixed(0)} pts
                </p>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-amber-500 bg-gradient-to-br from-amber-50 to-white dark:from-amber-950 dark:to-background">
              <CardHeader className="pb-3">
                <CardDescription className="text-amber-700 dark:text-amber-400 font-semibold">🛡️ Most Points Against</CardDescription>
                <CardTitle className="text-2xl truncate">
                  {data.allTimeHighestAgainst.username}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {data.allTimeHighestAgainst.totalPointsAgainst.toFixed(0)} pts
                </p>
              </CardHeader>
            </Card>
          </div>

          {/* All-Time Records Table */}
          <Card className="border-t-4 border-t-purple-500">
            <CardHeader>
              <CardTitle>All-Time Records</CardTitle>
              <CardDescription>
                Career statistics across all {data.totalSeasons} seasons
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AllTimeRecords
                records={data.allTimeRecords}
                totalSeasons={data.totalSeasons}
              />
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-8 pb-4">
          Data powered by{' '}
          <a
            href="https://sleeper.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline font-medium"
          >
            Sleeper
          </a>
        </div>
      </main>
    </div>
  );
}

export const revalidate = 3600; // Revalidate every hour
