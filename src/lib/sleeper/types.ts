// Sleeper API TypeScript types

export interface League {
  league_id: string;
  name: string;
  season: string;
  status: string;
  sport: string;
  settings: LeagueSettings;
  scoring_settings: Record<string, number>;
  roster_positions: string[];
  previous_league_id: string | null;
  bracket_id: number | null;
  loser_bracket_id: number | null;
  total_rosters: number;
  avatar?: string;
}

export interface LeagueSettings {
  playoff_week_start?: number;
  num_teams: number;
  playoff_teams?: number;
  playoff_seed_type?: number;
  [key: string]: any;
}

export interface Roster {
  roster_id: number;
  owner_id: string;
  league_id: string;
  players: string[];
  starters: string[];
  settings: RosterSettings;
  metadata?: {
    streak?: string;
    record?: string;
  };
}

export interface RosterSettings {
  wins: number;
  losses: number;
  ties: number;
  fpts: number; // Fantasy points total
  fpts_decimal?: number;
  fpts_against: number;
  fpts_against_decimal?: number;
  ppts?: number;
  ppts_decimal?: number;
  [key: string]: any;
}

export interface User {
  user_id: string;
  username: string;
  display_name: string;
  avatar: string | null;
  metadata: {
    team_name?: string;
    [key: string]: any;
  };
}

export interface Matchup {
  matchup_id: number;
  roster_id: number;
  points: number;
  players: string[];
  starters: string[];
  custom_points: number | null;
  players_points?: Record<string, number>;
  starters_points?: number[];
}

export interface TeamData {
  roster: Roster;
  user: User;
  seasonYear: string;
}

export interface SeasonData {
  league: League;
  rosters: Roster[];
  users: User[];
  teams: TeamData[];
}

export interface AllTimeRecord {
  userId: string;
  username: string;
  teamName?: string;
  avatar: string | null;
  totalWins: number;
  totalLosses: number;
  totalTies: number;
  totalPointsFor: number;
  totalPointsAgainst: number;
  winPercentage: number;
  seasonsParticipated: string[];
  totalSeasons: number;
}

export interface SeasonParticipation {
  userId: string;
  seasons: string[];
  totalSeasons: number;
  isFullTimeVember: boolean;
}

export interface StandingsRow {
  rank: number;
  roster: Roster;
  user: User;
  teamName: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
  winPercentage: number;
}

export interface WeeklyMatchupResult {
  week: number;
  matchupId: number;
  team1: {
    rosterId: number;
    teamName: string;
    points: number;
  };
  team2: {
    rosterId: number;
    teamName: string;
    points: number;
  };
  winner: number | null; // roster_id of winner, null if tie
}
