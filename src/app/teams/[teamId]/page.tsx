import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getAllSeasons, getPlayoffResults } from '@/lib/sleeper/api';
import { SeasonData } from '@/lib/sleeper/types';
import {
  getTeamDisplayName,
  formatSeasonYear,
  formatRecord,
  formatPoints,
  getSleeperAvatarUrl,
} from '@/lib/utils';
import { LEAGUE_CONFIG } from '@/config/league';

interface PageProps {
  params: Promise<{ teamId: string }>;
}

interface SeasonPerformance {
  season: string;
  leagueId: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
  regularSeasonRank: number;
  playoffRank: number | null;
  madePlayoffs: boolean;
}

async function getTeamPageData(teamId: string) {
  const allSeasons = await getAllSeasons(LEAGUE_CONFIG.leagueId);

  // Find all seasons where this team participated
  const teamSeasons: SeasonPerformance[] = [];
  let teamName = '';
  let displayName = '';
  let avatar: string | null = null;

  for (const season of allSeasons) {
    const team = season.teams.find(t => t.user.user_id === teamId);

    if (team) {
      // Get team info from most recent season
      if (!teamName) {
        teamName = getTeamDisplayName(team.user.username, team.user.metadata.team_name);
        displayName = team.user.username;
        avatar = team.user.avatar;
      }

      // Calculate regular season rank
      const seasonStandings = season.teams
        .sort((a, b) => {
          if (b.roster.settings.wins !== a.roster.settings.wins) {
            return b.roster.settings.wins - a.roster.settings.wins;
          }
          return (b.roster.settings.fpts || 0) - (a.roster.settings.fpts || 0);
        });

      const regularSeasonRank = seasonStandings.findIndex(t => t.user.user_id === teamId) + 1;

      // Get playoff rank
      const playoffResults = await getPlayoffResults(season.league.league_id);
      let playoffRank: number | null = null;
      if (playoffResults.winner === team.roster.roster_id) {
        playoffRank = 1;
      } else if (playoffResults.runnerUp === team.roster.roster_id) {
        playoffRank = 2;
      } else if (playoffResults.thirdPlace === team.roster.roster_id) {
        playoffRank = 3;
      } else if (playoffResults.fourthPlace === team.roster.roster_id) {
        playoffRank = 4;
      }

      teamSeasons.push({
        season: season.league.season,
        leagueId: season.league.league_id,
        wins: team.roster.settings.wins,
        losses: team.roster.settings.losses,
        ties: team.roster.settings.ties || 0,
        pointsFor: team.roster.settings.fpts || 0,
        pointsAgainst: team.roster.settings.fpts_against || 0,
        regularSeasonRank,
        playoffRank,
        madePlayoffs: regularSeasonRank <= LEAGUE_CONFIG.playoffTeams,
      });
    }
  }

  if (teamSeasons.length === 0) {
    return null;
  }

  // Calculate career statistics
  const totalWins = teamSeasons.reduce((sum, s) => sum + s.wins, 0);
  const totalLosses = teamSeasons.reduce((sum, s) => sum + s.losses, 0);
  const totalTies = teamSeasons.reduce((sum, s) => sum + s.ties, 0);
  const totalGames = totalWins + totalLosses + totalTies;
  const winPercentage = totalGames > 0 ? totalWins / totalGames : 0;
  const totalPointsFor = teamSeasons.reduce((sum, s) => sum + s.pointsFor, 0);
  const totalPointsAgainst = teamSeasons.reduce((sum, s) => sum + s.pointsAgainst, 0);
  // Each week awards 2 wins/losses (H2H + median), so actual games = total records / 2
  const actualGamesPlayed = totalGames / 2;
  const avgPointsPerGame = actualGamesPlayed > 0 ? totalPointsFor / actualGamesPlayed : 0;
  const championships = teamSeasons.filter(s => s.playoffRank === 1).length;
  const playoffAppearances = teamSeasons.filter(s => s.madePlayoffs).length;

  // Find best and worst seasons
  const bestSeason = [...teamSeasons].sort((a, b) => b.wins - a.wins)[0];
  const worstSeason = [...teamSeasons].sort((a, b) => a.wins - b.wins)[0];

  // Sort seasons reverse chronologically (most recent first)
  teamSeasons.sort((a, b) => parseInt(b.season) - parseInt(a.season));

  return {
    teamId,
    teamName,
    displayName,
    avatar,
    teamSeasons,
    totalSeasons: allSeasons.length,
    seasonsParticipated: teamSeasons.length,
    totalWins,
    totalLosses,
    totalTies,
    winPercentage,
    totalPointsFor,
    totalPointsAgainst,
    avgPointsPerGame,
    championships,
    playoffAppearances,
    bestSeason,
    worstSeason,
  };
}

export async function generateStaticParams() {
  const allSeasons = await getAllSeasons(LEAGUE_CONFIG.leagueId);

  // Get unique user IDs from all seasons
  const uniqueUserIds = new Set<string>();
  allSeasons.forEach(season => {
    season.users.forEach(user => {
      uniqueUserIds.add(user.user_id);
    });
  });

  return Array.from(uniqueUserIds).map((userId) => ({
    teamId: userId,
  }));
}

export default async function TeamPage({ params }: PageProps) {
  const { teamId } = await params;
  const data = await getTeamPageData(teamId);

  if (!data) {
    notFound();
  }

  const avatarUrl = getSleeperAvatarUrl(data.avatar);
  const isPartialParticipation = data.seasonsParticipated < data.totalSeasons;

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto py-8 px-4 space-y-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          {' / '}
          <span>Teams</span>
          {' / '}
          <span className="text-foreground font-medium">{data.teamName}</span>
        </div>

        {/* Team Header */}
        <div className="flex items-center gap-4">
          {avatarUrl && (
            <Image
              src={avatarUrl}
              alt={data.teamName}
              width={80}
              height={80}
              className="rounded-full"
            />
          )}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">{data.teamName}</h1>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {formatRecord(data.totalWins, data.totalLosses, data.totalTies)} Overall
              </Badge>
              {data.championships > 0 && (
                <Badge className="bg-yellow-500">
                  🏆 {data.championships} {data.championships === 1 ? 'Championship' : 'Championships'}
                </Badge>
              )}
              {isPartialParticipation && (
                <Badge
                  variant="outline"
                  title={`Participated in ${data.seasonsParticipated} of ${data.totalSeasons} seasons`}
                >
                  ⚠️ {data.seasonsParticipated}/{data.totalSeasons} Seasons
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Career Statistics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Win Percentage</CardDescription>
              <CardTitle className="text-3xl">
                {(data.winPercentage * 100).toFixed(1)}%
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Points</CardDescription>
              <CardTitle className="text-3xl">
                {formatPoints(data.totalPointsFor, 0)}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Avg Points/Game</CardDescription>
              <CardTitle className="text-3xl">
                {formatPoints(data.avgPointsPerGame)}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Playoff Appearances</CardDescription>
              <CardTitle className="text-3xl">{data.playoffAppearances}</CardTitle>
              <p className="text-sm text-muted-foreground">
                of {data.seasonsParticipated} seasons
              </p>
            </CardHeader>
          </Card>
        </div>

        {/* Best & Worst Seasons */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200">
            <CardHeader>
              <CardTitle className="text-xl">Best Season</CardTitle>
              <CardDescription className="text-lg mt-2">
                {formatSeasonYear(data.bestSeason.season)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="text-2xl font-bold">
                  {formatRecord(data.bestSeason.wins, data.bestSeason.losses, data.bestSeason.ties)}
                </p>
                <p className="text-muted-foreground">
                  Regular Season: #{data.bestSeason.regularSeasonRank} | Playoff: {data.bestSeason.playoffRank ? `#${data.bestSeason.playoffRank}` : 'N/A'}
                </p>
                <p className="text-muted-foreground">
                  {formatPoints(data.bestSeason.pointsFor)} points
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 border-red-200">
            <CardHeader>
              <CardTitle className="text-xl">Worst Season</CardTitle>
              <CardDescription className="text-lg mt-2">
                {formatSeasonYear(data.worstSeason.season)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="text-2xl font-bold">
                  {formatRecord(data.worstSeason.wins, data.worstSeason.losses, data.worstSeason.ties)}
                </p>
                <p className="text-muted-foreground">
                  Regular Season: #{data.worstSeason.regularSeasonRank} | Playoff: {data.worstSeason.playoffRank ? `#${data.worstSeason.playoffRank}` : 'N/A'}
                </p>
                <p className="text-muted-foreground">
                  {formatPoints(data.worstSeason.pointsFor)} points
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Season-by-Season Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Season-by-Season Performance</CardTitle>
            <CardDescription>
              Complete history across all {data.seasonsParticipated} seasons
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Season</TableHead>
                    <TableHead className="text-center">W</TableHead>
                    <TableHead className="text-center">L</TableHead>
                    <TableHead className="text-right">PF</TableHead>
                    <TableHead className="text-right">PA</TableHead>
                    <TableHead className="text-center">Regular Season Rank</TableHead>
                    <TableHead className="text-center">Playoff Rank</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.teamSeasons.map((season) => (
                    <TableRow key={season.season}>
                      <TableCell>
                        <Link
                          href={`/seasons/${season.season}`}
                          className="hover:underline font-medium"
                        >
                          {formatSeasonYear(season.season)}
                        </Link>
                      </TableCell>
                      <TableCell className="text-center font-semibold text-green-600">
                        {season.wins}
                      </TableCell>
                      <TableCell className="text-center font-semibold text-red-600">
                        {season.losses}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPoints(season.pointsFor)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPoints(season.pointsAgainst)}
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        #{season.regularSeasonRank}
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        {season.playoffRank ? `#${season.playoffRank}` : '-'}
                        {season.playoffRank === 1 && ' 🏆'}
                      </TableCell>
                      <TableCell className="text-center">
                        {season.madePlayoffs ? (
                          <Badge variant="secondary">Playoffs</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export const revalidate = 3600; // Revalidate every hour
