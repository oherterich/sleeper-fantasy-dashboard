// League Configuration

export const LEAGUE_CONFIG = {
  // Your Sleeper league ID
  leagueId: '1257070057935085568',

  // League name (optional - will be fetched from API)
  leagueName: 'My Fantasy Football League',

  // Regular season length (typical is 14-17 weeks)
  regularSeasonLength: 14,

  // Number of playoff teams
  playoffTeams: 4,

  // Start week of playoffs
  playoffWeekStart: 15,
} as const;

export default LEAGUE_CONFIG;
