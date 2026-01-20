import { format, subDays, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isAfter, isBefore, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Report, HeatmapDay, ImpactLevel } from '@/types';

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMMM d, yyyy', { locale: ru });
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d, yyyy');
}

export function formatDateISO(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function getImpactColor(impact: ImpactLevel | null): string {
  if (impact === null) return 'bg-surface';
  const colors: Record<ImpactLevel, string> = {
    1: 'bg-impact-1',
    2: 'bg-impact-2',
    3: 'bg-impact-3',
    4: 'bg-impact-4',
    5: 'bg-impact-5',
  };
  return colors[impact];
}

export function getImpactColorHex(impact: ImpactLevel | null): string {
  if (impact === null) return '#2c2c2e';
  const colors: Record<ImpactLevel, string> = {
    1: '#3a3a3c',
    2: '#6b6b6d',
    3: '#9a9a9c',
    4: '#cbcbcd',
    5: '#ffffff',
  };
  return colors[impact];
}

// Generate heatmap data for a date range
export function generateHeatmapData(
  startDate: Date,
  endDate: Date,
  reports: Report[],
  selectedHabitId?: string | null
): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  const reportMap = new Map<string, Report>();

  reports.forEach((report) => {
    reportMap.set(report.report_date, report);
  });

  const interval = eachDayOfInterval({ start: startDate, end: endDate });

  interval.forEach((date) => {
    const dateStr = formatDateISO(date);
    const report = reportMap.get(dateStr);

    let hasHabit = true;
    if (selectedHabitId && report) {
      hasHabit = report.habits?.some((h) => h.id === selectedHabitId) ?? false;
    }

    days.push({
      date: dateStr,
      impact: report ? (report.impact as ImpactLevel) : null,
      reportId: report?.id || null,
      hasHabit: selectedHabitId ? hasHabit : true,
    });
  });

  return days;
}

// Calculate date range for heatmap (119 days = 17 weeks)
export function getHeatmapDateRange(offset: number = 0): { startDate: Date; endDate: Date } {
  const today = new Date();
  const weeksToShow = 17;
  const daysToShow = weeksToShow * 7;

  // End date is the end of current week + offset weeks
  const endDate = endOfWeek(addDays(today, offset * 7 * weeksToShow), { weekStartsOn: 1 });
  const startDate = subDays(endDate, daysToShow - 1);

  return { startDate, endDate };
}

// Calculate current streak
export function calculateStreak(reports: Report[], selectedHabitId?: string | null): number {
  if (reports.length === 0) return 0;

  // Filter by habit if selected
  let filteredReports = reports;
  if (selectedHabitId) {
    filteredReports = reports.filter((r) =>
      r.habits?.some((h) => h.id === selectedHabitId)
    );
  }

  if (filteredReports.length === 0) return 0;

  // Sort by date descending
  const sortedReports = [...filteredReports].sort(
    (a, b) => new Date(b.report_date).getTime() - new Date(a.report_date).getTime()
  );

  const today = new Date();
  const todayStr = formatDateISO(today);
  const yesterdayStr = formatDateISO(subDays(today, 1));

  // Check if streak is active (report today or yesterday)
  const latestDate = sortedReports[0].report_date;
  if (latestDate !== todayStr && latestDate !== yesterdayStr) {
    return 0;
  }

  let streak = 1;
  let currentDate = parseISO(latestDate);

  for (let i = 1; i < sortedReports.length; i++) {
    const expectedDate = formatDateISO(subDays(currentDate, 1));
    if (sortedReports[i].report_date === expectedDate) {
      streak++;
      currentDate = parseISO(sortedReports[i].report_date);
    } else {
      break;
    }
  }

  return streak;
}

// Calculate longest streak
export function calculateLongestStreak(reports: Report[]): number {
  if (reports.length === 0) return 0;

  const sortedReports = [...reports].sort(
    (a, b) => new Date(a.report_date).getTime() - new Date(b.report_date).getTime()
  );

  let longestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sortedReports.length; i++) {
    const prevDate = parseISO(sortedReports[i - 1].report_date);
    const currDate = parseISO(sortedReports[i].report_date);
    const expectedDate = addDays(prevDate, 1);

    if (isSameDay(currDate, expectedDate)) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  return longestStreak;
}

// Check if date is in the future
export function isFutureDate(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isAfter(date, today);
}

// Truncate text with ellipsis
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
