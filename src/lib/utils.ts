import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format win percentage as a readable string
 */
export function formatWinPercentage(percentage: number): string {
  return `${(percentage * 100).toFixed(1)}%`;
}

/**
 * Format points with decimal precision
 */
export function formatPoints(points: number, decimals: number = 2): string {
  return points.toFixed(decimals);
}

/**
 * Get team display name (always uses username)
 */
export function getTeamDisplayName(
  username: string,
  teamName?: string
): string {
  return username;
}

/**
 * Calculate games back from leader
 */
export function calculateGamesBack(
  leaderWins: number,
  leaderLosses: number,
  teamWins: number,
  teamLosses: number
): number {
  return ((leaderWins - teamWins) + (teamLosses - leaderLosses)) / 2;
}

/**
 * Get season year display string
 */
export function formatSeasonYear(year: string): string {
  const yearNum = parseInt(year);
  return `${yearNum}-${(yearNum + 1).toString().slice(-2)}`;
}

/**
 * Sort teams by standings (wins, then points for)
 */
export function sortByStandings<T extends { wins: number; pointsFor: number }>(
  teams: T[]
): T[] {
  return [...teams].sort((a, b) => {
    if (b.wins !== a.wins) {
      return b.wins - a.wins;
    }
    return b.pointsFor - a.pointsFor;
  });
}

/**
 * Check if a team made playoffs based on rank
 */
export function madePlayoffs(rank: number, playoffTeams: number): boolean {
  return rank <= playoffTeams;
}

/**
 * Generate avatar URL for Sleeper
 */
export function getSleeperAvatarUrl(avatarId: string | null): string | null {
  if (!avatarId) return null;
  return `https://sleepercdn.com/avatars/thumbs/${avatarId}`;
}

/**
 * Calculate record string (e.g., "10-4" or "8-6-0")
 */
export function formatRecord(
  wins: number,
  losses: number,
  ties: number = 0
): string {
  if (ties > 0) {
    return `${wins}-${losses}-${ties}`;
  }
  return `${wins}-${losses}`;
}
