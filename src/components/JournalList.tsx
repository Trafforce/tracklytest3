'use client';

import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { useApp } from './AppProvider';
import { truncateText } from '@/lib/utils';

interface JournalListProps {
  limit?: number;
  showBackLink?: boolean;
}

export function JournalList({ limit = 7, showBackLink = false }: JournalListProps) {
  const { reports } = useApp();

  const displayedReports = reports.slice(0, limit);

  if (displayedReports.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">There is no report for this day</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {displayedReports.map((report) => (
        <Link
          key={report.id}
          href={`/report/${report.id}`}
          className="block py-4 border-b border-surface-light last:border-b-0 hover:bg-surface/50 transition-colors -mx-4 px-4"
        >
          <h3 className="font-semibold mb-1">
            {format(parseISO(report.report_date), 'MMMM d, yyyy')}
          </h3>
          <p className="text-text-secondary text-sm">
            {truncateText(report.content, 80)}
          </p>
        </Link>
      ))}

      {reports.length > limit && (
        <p className="text-text-secondary text-sm pt-4">
          The last {limit} entries are shown
        </p>
      )}
    </div>
  );
}
