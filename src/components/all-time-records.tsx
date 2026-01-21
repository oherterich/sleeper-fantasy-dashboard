'use client';

import { useState } from 'react';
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
import { AllTimeRecord } from '@/lib/sleeper/types';
import { formatPoints, formatWinPercentage, formatRecord } from '@/lib/utils';

interface AllTimeRecordsProps {
  records: AllTimeRecord[];
  totalSeasons: number;
}

type SortColumn = 'winPercentage' | 'totalWins' | 'totalLosses' | 'pointsFor' | 'pointsAgainst';

export function AllTimeRecords({ records, totalSeasons }: AllTimeRecordsProps) {
  const [sortColumn, setSortColumn] = useState<SortColumn>('winPercentage');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const sortedRecords = [...records].sort((a, b) => {
    let aValue: number, bValue: number;

    switch (sortColumn) {
      case 'totalWins':
        aValue = a.totalWins;
        bValue = b.totalWins;
        break;
      case 'totalLosses':
        aValue = a.totalLosses;
        bValue = b.totalLosses;
        break;
      case 'pointsFor':
        aValue = a.totalPointsFor;
        bValue = b.totalPointsFor;
        break;
      case 'pointsAgainst':
        aValue = a.totalPointsAgainst;
        bValue = b.totalPointsAgainst;
        break;
      case 'winPercentage':
      default:
        aValue = a.winPercentage;
        bValue = b.winPercentage;
        break;
    }

    return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Team</TableHead>
            <TableHead
              className="text-center cursor-pointer hover:bg-muted"
              onClick={() => handleSort('totalWins')}
            >
              W {sortColumn === 'totalWins' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableHead>
            <TableHead
              className="text-center cursor-pointer hover:bg-muted"
              onClick={() => handleSort('totalLosses')}
            >
              L {sortColumn === 'totalLosses' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableHead>
            <TableHead
              className="text-right cursor-pointer hover:bg-muted"
              onClick={() => handleSort('pointsFor')}
            >
              PF {sortColumn === 'pointsFor' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableHead>
            <TableHead
              className="text-right cursor-pointer hover:bg-muted"
              onClick={() => handleSort('pointsAgainst')}
            >
              PA {sortColumn === 'pointsAgainst' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableHead>
            <TableHead
              className="text-right cursor-pointer hover:bg-muted"
              onClick={() => handleSort('winPercentage')}
            >
              Win % {sortColumn === 'winPercentage' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedRecords.map((record, index) => {
            const isPartialParticipation = record.totalSeasons < totalSeasons;
            const missedSeasons = totalSeasons - record.totalSeasons;

            return (
              <TableRow key={record.userId}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/teams/${record.userId}`}
                      className="hover:underline font-medium"
                    >
                      {record.username}
                    </Link>
                    {isPartialParticipation && (
                      <Badge
                        variant="outline"
                        className="text-xs"
                        title={`Participated in ${record.totalSeasons} of ${totalSeasons} seasons. Missed: ${missedSeasons} season(s)`}
                      >
                        ⚠️ {record.totalSeasons}/{totalSeasons}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-center font-semibold text-green-600">
                  {record.totalWins}
                </TableCell>
                <TableCell className="text-center font-semibold text-red-600">
                  {record.totalLosses}
                </TableCell>
                <TableCell className="text-right">
                  {formatPoints(record.totalPointsFor, 0)}
                </TableCell>
                <TableCell className="text-right">
                  {formatPoints(record.totalPointsAgainst, 0)}
                </TableCell>
                <TableCell className="text-right">
                  {formatWinPercentage(record.winPercentage)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
