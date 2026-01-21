import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import { getAllSeasons } from "@/lib/sleeper/api";
import { LEAGUE_CONFIG } from "@/config/league";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fantasy Football League Dashboard",
  description: "View fantasy football league standings, statistics, and history",
};

async function getNavigationData() {
  const allSeasons = await getAllSeasons(LEAGUE_CONFIG.leagueId);

  // Get league name from most recent season
  const leagueName = allSeasons[allSeasons.length - 1]?.league.name || "Fantasy League";

  // Get all unique teams
  const uniqueTeams = new Map();
  allSeasons.forEach(season => {
    season.users.forEach(user => {
      if (!uniqueTeams.has(user.user_id)) {
        uniqueTeams.set(user.user_id, {
          userId: user.user_id,
          username: user.username,
          teamName: user.metadata.team_name,
        });
      }
    });
  });

  const teams = Array.from(uniqueTeams.values()).sort((a, b) => {
    const aName = a.username || '';
    const bName = b.username || '';
    return aName.localeCompare(bName);
  });

  const seasons = allSeasons
    .map(s => ({
      season: s.league.season,
      leagueId: s.league.league_id,
    }))
    .reverse(); // Most recent first

  return { leagueName, seasons, teams };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const navData = await getNavigationData();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Navigation
          leagueName={navData.leagueName}
          seasons={navData.seasons}
          teams={navData.teams}
        />
        {children}
      </body>
    </html>
  );
}
