import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StandingsTable } from '@/components/standings-table';
import { getAllSeasons, getSeasonData, getAllMatchupsForSeason, getPlayoffResults } from '@/lib/sleeper/api';
import { StandingsRow } from '@/lib/sleeper/types';
import { getTeamDisplayName, formatSeasonYear } from '@/lib/utils';
import { LEAGUE_CONFIG } from '@/config/league';

interface PageProps {
  params: Promise<{ year: string }>;
}

async function getSeasonPageData(year: string) {
  // Fetch all seasons to find the league ID for the requested year
  const allSeasons = await getAllSeasons(LEAGUE_CONFIG.leagueId);
  const seasonData = allSeasons.find(s => s.league.season === year);

  if (!seasonData) {
    return null;
  }

  // Calculate standings for this season
  const standings: StandingsRow[] = seasonData.teams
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
      rank: 0,
    }))
    .sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.pointsFor - a.pointsFor;
    })
    .map((team, index) => ({ ...team, rank: index + 1 }));

  // Get weekly matchups
  const weeklyMatchups = await getAllMatchupsForSeason(
    seasonData.league.league_id,
    LEAGUE_CONFIG.regularSeasonLength
  );

  // Calculate season stats
  // Flatten all matchups to calculate average points per matchup
  const allMatchups = weeklyMatchups.flatMap((week, weekIndex) =>
    week.map(matchup => ({
      week: weekIndex + 1,
      roster_id: matchup.roster_id,
      points: matchup.points,
    }))
  );

  // Calculate average points per matchup (sum of all scores / number of matchups)
  const totalPointsScored = allMatchups.reduce((sum, matchup) => sum + matchup.points, 0);
  const averagePointsPerMatchup = allMatchups.length > 0 ? totalPointsScored / allMatchups.length : 0;

  const highestScoringWeek = [...allMatchups].sort((a, b) => b.points - a.points)[0];
  const lowestScoringWeek = [...allMatchups].sort((a, b) => a.points - b.points)[0];

  // Find team names for highest/lowest scoring weeks
  const highestScoringTeam = standings.find(
    s => s.roster.roster_id === highestScoringWeek.roster_id
  );
  const lowestScoringTeam = standings.find(
    s => s.roster.roster_id === lowestScoringWeek.roster_id
  );

  // Get playoff results for all playoff positions
  const playoffResults = await getPlayoffResults(seasonData.league.league_id);
  const champion = playoffResults.winner
    ? standings.find(s => s.roster.roster_id === playoffResults.winner) || standings[0]
    : standings[0];
  const runnerUp = playoffResults.runnerUp
    ? standings.find(s => s.roster.roster_id === playoffResults.runnerUp) || standings[1]
    : standings[1];
  const thirdPlace = playoffResults.thirdPlace
    ? standings.find(s => s.roster.roster_id === playoffResults.thirdPlace)
    : null;
  const fourthPlace = playoffResults.fourthPlace
    ? standings.find(s => s.roster.roster_id === playoffResults.fourthPlace)
    : null;

  return {
    seasonData,
    standings,
    weeklyMatchups,
    averagePointsPerMatchup,
    highestScoringWeek: {
      ...highestScoringWeek,
      teamName: highestScoringTeam?.teamName || 'Unknown',
    },
    lowestScoringWeek: {
      ...lowestScoringWeek,
      teamName: lowestScoringTeam?.teamName || 'Unknown',
    },
    champion,
    runnerUp,
    thirdPlace,
    fourthPlace,
    allSeasons,
  };
}

export async function generateStaticParams() {
  const allSeasons = await getAllSeasons(LEAGUE_CONFIG.leagueId);
  return allSeasons.map((season) => ({
    year: season.league.season,
  }));
}

export default async function SeasonPage({ params }: PageProps) {
  const { year } = await params;
  const data = await getSeasonPageData(year);

  if (!data) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto py-8 px-4 space-y-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          {' / '}
          <span>Seasons</span>
          {' / '}
          <span className="text-foreground font-medium">{formatSeasonYear(year)}</span>
        </div>

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            {formatSeasonYear(year)} Season
          </h1>
          <p className="text-muted-foreground text-lg">
            {data.seasonData.league.name}
          </p>
        </div>

        {/* Champion Info */}
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 border-yellow-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">
                  <Badge className="mr-2 bg-yellow-500">🏆 Champion</Badge>
                  {data.champion.teamName}
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Record: {data.champion.wins}-{data.champion.losses} | {data.champion.pointsFor.toFixed(2)} points
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Season Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Average Points Per Match</CardDescription>
              <CardTitle className="text-3xl">
                {data.averagePointsPerMatchup.toFixed(2)}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardDescription>Highest Single Week</CardDescription>
              <CardTitle className="text-2xl truncate">
                {data.highestScoringWeek.teamName}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Week {data.highestScoringWeek.week}: {data.highestScoringWeek.points.toFixed(2)} pts
              </p>
            </CardHeader>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="pb-3">
              <CardDescription>Lowest Single Week</CardDescription>
              <CardTitle className="text-2xl truncate">
                {data.lowestScoringWeek.teamName}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Week {data.lowestScoringWeek.week}: {data.lowestScoringWeek.points.toFixed(2)} pts
              </p>
            </CardHeader>
          </Card>
        </div>

        {/* Final Standings */}
        <Card>
          <CardHeader>
            <CardTitle>Final Standings</CardTitle>
            <CardDescription>
              Regular season results for {formatSeasonYear(year)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StandingsTable standings={data.standings} />
          </CardContent>
        </Card>

        {/* Week-by-Week Results */}
        <Card>
          <CardHeader>
            <CardTitle>Week-by-Week Matchups</CardTitle>
            <CardDescription>
              Weekly scores for all {data.weeklyMatchups.length} weeks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {data.weeklyMatchups.map((week, weekIndex) => {
                // Group matchups by matchup_id
                const matchupGroups = week.reduce((acc, matchup) => {
                  if (!acc[matchup.matchup_id]) {
                    acc[matchup.matchup_id] = [];
                  }
                  acc[matchup.matchup_id].push(matchup);
                  return acc;
                }, {} as Record<number, typeof week>);

                return (
                  <div key={weekIndex} className="space-y-2">
                    <h3 className="font-semibold text-lg">Week {weekIndex + 1}</h3>
                    <div className="grid gap-3 md:grid-cols-2">
                      {Object.values(matchupGroups).map((matchup, matchupIndex) => {
                        if (matchup.length !== 2) return null;

                        const [team1, team2] = matchup;
                        const team1Data = data.standings.find(
                          s => s.roster.roster_id === team1.roster_id
                        );
                        const team2Data = data.standings.find(
                          s => s.roster.roster_id === team2.roster_id
                        );

                        const team1Won = team1.points > team2.points;
                        const team2Won = team2.points > team1.points;

                        return (
                          <div
                            key={matchupIndex}
                            className="border rounded-lg p-4 space-y-2"
                          >
                            <div className="flex justify-between items-center">
                              <Link
                                href={`/teams/${team1Data?.user.user_id}`}
                                className="hover:underline font-medium"
                              >
                                {team1Data?.teamName || 'Unknown'}
                              </Link>
                              <span className={`font-bold ${team1Won ? 'text-green-600' : ''}`}>
                                {team1.points.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <Link
                                href={`/teams/${team2Data?.user.user_id}`}
                                className="hover:underline font-medium"
                              >
                                {team2Data?.teamName || 'Unknown'}
                              </Link>
                              <span className={`font-bold ${team2Won ? 'text-green-600' : ''}`}>
                                {team2.points.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Navigation to other seasons */}
        <Card>
          <CardHeader>
            <CardTitle>Other Seasons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.allSeasons.map((season) => (
                <Link
                  key={season.league.season}
                  href={`/seasons/${season.league.season}`}
                >
                  <Badge
                    variant={season.league.season === year ? 'default' : 'outline'}
                    className="cursor-pointer hover:bg-accent"
                  >
                    {formatSeasonYear(season.league.season)}
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export const revalidate = 3600; // Revalidate every hour
