'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface NavigationProps {
  leagueName: string;
  seasons: Array<{ season: string; leagueId: string }>;
  teams: Array<{ userId: string; username: string; teamName?: string }>;
}

export function Navigation({ leagueName, seasons, teams }: NavigationProps) {
  const [seasonsOpen, setSeasonsOpen] = useState(false);
  const [teamsOpen, setTeamsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo/Home Link */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold">🏈</span>
            <span className="hidden md:inline-block font-semibold">
              {leagueName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Home
            </Link>

            {/* Seasons Dropdown */}
            <div className="relative group">
              <button className="text-sm font-medium transition-colors hover:text-primary">
                Seasons
              </button>
              <div className="absolute top-full left-0 mt-2 w-48 rounded-md border bg-popover p-2 shadow-md z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="space-y-1">
                  {seasons.map((season) => (
                    <Link
                      key={season.season}
                      href={`/seasons/${season.season}`}
                      className="block px-3 py-2 text-sm rounded-sm hover:bg-accent"
                    >
                      {parseInt(season.season)}-{(parseInt(season.season) + 1).toString().slice(-2)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Teams Dropdown */}
            <div className="relative group">
              <button className="text-sm font-medium transition-colors hover:text-primary">
                Teams
              </button>
              <div className="absolute top-full left-0 mt-2 w-56 rounded-md border bg-popover p-2 shadow-md max-h-96 overflow-y-auto z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="space-y-1">
                  {teams.map((team) => (
                    <Link
                      key={team.userId}
                      href={`/teams/${team.userId}`}
                      className="block px-3 py-2 text-sm rounded-sm hover:bg-accent"
                    >
                      {team.username}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg
              className="h-6 w-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {mobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-4">
            <Link
              href="/"
              className="block py-2 text-sm font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Seasons</div>
              <div className="pl-4 space-y-1">
                {seasons.map((season) => (
                  <Link
                    key={season.season}
                    href={`/seasons/${season.season}`}
                    className="block py-1 text-sm hover:text-primary"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {parseInt(season.season)}-{(parseInt(season.season) + 1).toString().slice(-2)}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Teams</div>
              <div className="pl-4 space-y-1">
                {teams.map((team) => (
                  <Link
                    key={team.userId}
                    href={`/teams/${team.userId}`}
                    className="block py-1 text-sm hover:text-primary"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {team.username}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
