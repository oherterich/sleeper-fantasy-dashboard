'use client';

import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { StandingsRow } from '@/lib/sleeper/types';
import { formatPoints, formatWinPercentage, madePlayoffs } from '@/lib/utils';
import { LEAGUE_CONFIG } from '@/config/league';

interface StandingsTableProps {
  standings: StandingsRow[];
}

export function StandingsTable({ standings }: StandingsTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[60px]">Rank</TableHead>
            <TableHead>Team</TableHead>
            <TableHead className="text-center">W</TableHead>
            <TableHead className="text-center">L</TableHead>
            <TableHead className="text-right">PF</TableHead>
            <TableHead className="text-right">PA</TableHead>
            <TableHead className="text-right">Win %</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((row) => (
            <TableRow key={row.roster.roster_id}>
              <TableCell className="font-medium">
                {row.rank}
                {madePlayoffs(row.rank, LEAGUE_CONFIG.playoffTeams) && (
                  <Badge
                    variant="secondary"
                    className="ml-2 text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    title="Playoff Position"
                  >
                    P
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <Link
                  href={`/teams/${row.user.user_id}`}
                  className="hover:underline font-medium"
                >
                  {row.teamName}
                </Link>
              </TableCell>
              <TableCell className="text-center font-semibold text-green-600">
                {row.wins}
              </TableCell>
              <TableCell className="text-center font-semibold text-red-600">
                {row.losses}
              </TableCell>
              <TableCell className="text-right">
                {formatPoints(row.pointsFor)}
              </TableCell>
              <TableCell className="text-right">
                {formatPoints(row.pointsAgainst)}
              </TableCell>
              <TableCell className="text-right">
                {formatWinPercentage(row.winPercentage)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
