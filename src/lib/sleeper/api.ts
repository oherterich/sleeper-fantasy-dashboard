import {
  League,
  Roster,
  User,
  Matchup,
  SeasonData,
  AllTimeRecord,
  SeasonParticipation,
  TeamData,
} from './types';

const SLEEPER_API_BASE = 'https://api.sleeper.app/v1';

/**
 * Fetch league information
 */
export async function getLeague(leagueId: string): Promise<League> {
  const response = await fetch(`${SLEEPER_API_BASE}/league/${leagueId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch league: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch all rosters in a league
 */
export async function getRosters(leagueId: string): Promise<Roster[]> {
  const response = await fetch(`${SLEEPER_API_BASE}/league/${leagueId}/rosters`);
  if (!response.ok) {
    throw new Error(`Failed to fetch rosters: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch all users in a league
 */
export async function getUsers(leagueId: string): Promise<User[]> {
  const response = await fetch(`${SLEEPER_API_BASE}/league/${leagueId}/users`);
  if (!response.ok) {
    throw new Error(`Failed to fetch users: ${response.statusText}`);
  }
  const leagueUsers = await response.json();

  // Fetch each user individually to get username field
  const usersWithUsername = await Promise.all(
    leagueUsers.map(async (user: any) => {
      try {
        const userResponse = await fetch(`${SLEEPER_API_BASE}/user/${user.user_id}`);
        if (userResponse.ok) {
          const fullUser = await userResponse.json();
          return { ...user, username: fullUser.username || user.display_name };
        }
      } catch (error) {
        console.error(`Failed to fetch user ${user.user_id}:`, error);
      }
      // Fallback to display_name if individual user fetch fails
      return { ...user, username: user.display_name };
    })
  );

  return usersWithUsername;
}

/**
 * Fetch matchups for a specific week
 */
export async function getMatchups(leagueId: string, week: number): Promise<Matchup[]> {
  const response = await fetch(`${SLEEPER_API_BASE}/league/${leagueId}/matchups/${week}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch matchups for week ${week}: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Recursively fetch all historical seasons
 */
export async function getAllSeasons(startLeagueId: string): Promise<SeasonData[]> {
  const seasons: SeasonData[] = [];
  let currentLeagueId: string | null = startLeagueId;

  while (currentLeagueId) {
    try {
      const league = await getLeague(currentLeagueId);
      const rosters = await getRosters(currentLeagueId);
      const users = await getUsers(currentLeagueId);

      // Combine rosters with users to create team data
      const teams: TeamData[] = rosters.map(roster => {
        const user = users.find(u => u.user_id === roster.owner_id);
        return {
          roster,
          user: user || {
            user_id: roster.owner_id,
            username: 'Unknown',
            display_name: 'Unknown Owner',
            avatar: null,
            metadata: {},
          },
          seasonYear: league.season,
        };
      });

      seasons.push({
        league,
        rosters,
        users,
        teams,
      });

      // Move to previous season
      currentLeagueId = league.previous_league_id;
    } catch (error) {
      console.error(`Error fetching season for league ${currentLeagueId}:`, error);
      break;
    }
  }

  return seasons.reverse(); // Return in chronological order (oldest first)
}

/**
 * Get season participation for a specific user
 */
export async function getTeamSeasonParticipation(
  userId: string,
  allSeasons: SeasonData[]
): Promise<SeasonParticipation> {
  const participatedSeasons = allSeasons
    .filter(season => season.users.some(user => user.user_id === userId))
    .map(season => season.league.season);

  return {
    userId,
    seasons: participatedSeasons,
    totalSeasons: participatedSeasons.length,
    isFullTimeVember: participatedSeasons.length === allSeasons.length,
  };
}

/**
 * Calculate all-time records for all teams
 */
export async function getAllTimeRecords(
  allSeasons: SeasonData[]
): Promise<AllTimeRecord[]> {
  const userStats = new Map<string, AllTimeRecord>();

  // Aggregate stats across all seasons
  for (const season of allSeasons) {
    for (const team of season.teams) {
      const userId = team.user.user_id;

      if (!userStats.has(userId)) {
        userStats.set(userId, {
          userId,
          username: team.user.username,
          teamName: team.user.metadata.team_name,
          avatar: team.user.avatar,
          totalWins: 0,
          totalLosses: 0,
          totalTies: 0,
          totalPointsFor: 0,
          totalPointsAgainst: 0,
          winPercentage: 0,
          seasonsParticipated: [],
          totalSeasons: 0,
        });
      }

      const stats = userStats.get(userId)!;
      stats.totalWins += team.roster.settings.wins;
      stats.totalLosses += team.roster.settings.losses;
      stats.totalTies += team.roster.settings.ties || 0;
      stats.totalPointsFor += team.roster.settings.fpts || 0;
      stats.totalPointsAgainst += team.roster.settings.fpts_against || 0;

      if (!stats.seasonsParticipated.includes(season.league.season)) {
        stats.seasonsParticipated.push(season.league.season);
      }
    }
  }

  // Calculate win percentages and total seasons
  const records = Array.from(userStats.values()).map(record => {
    const totalGames = record.totalWins + record.totalLosses + record.totalTies;
    record.winPercentage = totalGames > 0 ? record.totalWins / totalGames : 0;
    record.totalSeasons = record.seasonsParticipated.length;
    return record;
  });

  // Sort by win percentage descending
  return records.sort((a, b) => b.winPercentage - a.winPercentage);
}

/**
 * Get complete season data including teams
 */
export async function getSeasonData(leagueId: string): Promise<SeasonData> {
  const league = await getLeague(leagueId);
  const rosters = await getRosters(leagueId);
  const users = await getUsers(leagueId);

  const teams: TeamData[] = rosters.map(roster => {
    const user = users.find(u => u.user_id === roster.owner_id);
    return {
      roster,
      user: user || {
        user_id: roster.owner_id,
        username: 'Unknown',
        display_name: 'Unknown Owner',
        avatar: null,
        metadata: {},
      },
      seasonYear: league.season,
    };
  });

  return {
    league,
    rosters,
    users,
    teams,
  };
}

/**
 * Get all matchups for an entire season
 */
export async function getAllMatchupsForSeason(
  leagueId: string,
  regularSeasonLength: number = 14
): Promise<Matchup[][]> {
  const allMatchups: Matchup[][] = [];

  for (let week = 1; week <= regularSeasonLength; week++) {
    try {
      const matchups = await getMatchups(leagueId, week);
      allMatchups.push(matchups);
    } catch (error) {
      console.error(`Error fetching matchups for week ${week}:`, error);
      break;
    }
  }

  return allMatchups;
}

/**
 * Helper to get playoff bracket data (if needed)
 */
export async function getPlayoffBracket(leagueId: string): Promise<any> {
  const response = await fetch(`${SLEEPER_API_BASE}/league/${leagueId}/winners_bracket`);
  if (!response.ok) {
    return null;
  }
  return response.json();
}

export async function getLosersBracket(leagueId: string): Promise<any> {
  const response = await fetch(`${SLEEPER_API_BASE}/league/${leagueId}/losers_bracket`);
  if (!response.ok) {
    return null;
  }
  return response.json();
}

/**
 * Get the playoff results from bracket data
 * Returns roster IDs for all playoff positions
 */
export async function getPlayoffResults(leagueId: string): Promise<{
  winner: number | null;
  runnerUp: number | null;
  thirdPlace: number | null;
  fourthPlace: number | null;
}> {
  try {
    const bracket = await getPlayoffBracket(leagueId);
    if (!bracket || bracket.length === 0) {
      return { winner: null, runnerUp: null, thirdPlace: null, fourthPlace: null };
    }

    // Find the championship match (p: 1 means playing for 1st place)
    const championshipMatch = bracket.find((m: any) => m.p === 1);

    // Find the 3rd place match (p: 3 means playing for 3rd place)
    const thirdPlaceMatch = bracket.find((m: any) => m.p === 3);

    let winner = null;
    let runnerUp = null;
    let thirdPlace = null;
    let fourthPlace = null;

    if (championshipMatch) {
      winner = championshipMatch.w || null;
      runnerUp = championshipMatch.l || null;
    } else {
      // Fallback: if no p:1 match, find the match in the highest round
      const championshipRound = Math.max(...bracket.map((m: any) => m.r));
      const fallbackMatch = bracket.find((m: any) => m.r === championshipRound);
      if (fallbackMatch) {
        winner = fallbackMatch.w || null;
        runnerUp = fallbackMatch.l || null;
      }
    }

    if (thirdPlaceMatch) {
      thirdPlace = thirdPlaceMatch.w || null;
      fourthPlace = thirdPlaceMatch.l || null;
    }

    return { winner, runnerUp, thirdPlace, fourthPlace };
  } catch (error) {
    console.error('Error fetching playoff results:', error);
    return { winner: null, runnerUp: null, thirdPlace: null, fourthPlace: null };
  }
}
