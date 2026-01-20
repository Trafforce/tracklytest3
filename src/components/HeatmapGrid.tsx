'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { format, parseISO, startOfWeek, addDays, isSameDay, isAfter } from 'date-fns';
import { useApp } from './AppProvider';
import { getImpactColor, formatDateISO, getHeatmapDateRange } from '@/lib/utils';
import type { ImpactLevel, HeatmapDay } from '@/types';

interface HeatmapGridProps {
  highlightedDate?: string | null;
  onDayClick?: (date: string, reportId: string | null) => void;
}

export function HeatmapGrid({ highlightedDate, onDayClick }: HeatmapGridProps) {
  const router = useRouter();
  const { reports, selectedHabitId } = useApp();
  const [offset, setOffset] = useState(0);

  const { startDate, endDate } = useMemo(() => getHeatmapDateRange(offset), [offset]);

  // Generate grid data
  const gridData = useMemo(() => {
    const weeks: HeatmapDay[][] = [];
    let currentDate = startOfWeek(startDate, { weekStartsOn: 1 });
    const today = new Date();

    // Create report map for quick lookup
    const reportMap = new Map<string, { impact: ImpactLevel; id: string; habitIds: string[] }>();
    reports.forEach((report) => {
      const habitIds = report.report_habits?.map((rh) => rh.habit_id) || [];
      reportMap.set(report.report_date, {
        impact: report.impact as ImpactLevel,
        id: report.id,
        habitIds,
      });
    });

    // Generate weeks (columns)
    while (currentDate <= endDate) {
      const week: HeatmapDay[] = [];
      
      // Generate days for this week (rows)
      for (let day = 0; day < 7; day++) {
        const dateStr = formatDateISO(currentDate);
        const reportData = reportMap.get(dateStr);
        const isFuture = isAfter(currentDate, today);

        // Check if this day has the selected habit
        let hasHabit = true;
        if (selectedHabitId && reportData) {
          hasHabit = reportData.habitIds.includes(selectedHabitId);
        }

        week.push({
          date: dateStr,
          impact: isFuture ? null : (reportData?.impact || null),
          reportId: reportData?.id || null,
          hasHabit: selectedHabitId ? hasHabit : true,
        });

        currentDate = addDays(currentDate, 1);
      }
      
      weeks.push(week);
    }

    return weeks;
  }, [startDate, endDate, reports, selectedHabitId]);

  const handleDayClick = (day: HeatmapDay) => {
    if (day.reportId) {
      if (onDayClick) {
        onDayClick(day.date, day.reportId);
      } else {
        router.push(`/report/${day.reportId}`);
      }
    }
  };

  const handlePrev = () => setOffset((prev) => prev - 1);
  const handleNext = () => {
    if (offset < 0) setOffset((prev) => prev + 1);
  };

  const formatDateRange = () => {
    return `${format(startDate, 'MMM d, yyyy')} - ${format(endDate, 'MMM d, yyyy')}`;
  };

  return (
    <div className="bg-surface rounded-2xl p-4">
      {/* Grid */}
      <div className="flex gap-[3px] overflow-x-auto hide-scrollbar pb-4">
        {gridData.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-[3px]">
            {week.map((day) => {
              const isHighlighted = highlightedDate === day.date;
              const isDimmed = selectedHabitId && !day.hasHabit && day.impact !== null;
              const isToday = isSameDay(parseISO(day.date), new Date());

              return (
                <button
                  key={day.date}
                  onClick={() => handleDayClick(day)}
                  disabled={!day.reportId}
                  className={`
                    heatmap-cell w-[18px] h-[18px] rounded-[3px] transition-all
                    ${getImpactColor(day.impact)}
                    ${isDimmed ? 'dimmed' : ''}
                    ${isHighlighted ? 'highlighted ring-2 ring-white' : ''}
                    ${isToday && !day.impact ? 'ring-1 ring-white/30' : ''}
                    ${day.reportId ? 'cursor-pointer' : 'cursor-default'}
                  `}
                  title={day.date}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-2">
        <button
          onClick={handlePrev}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-light hover:bg-gray-600 transition-colors"
          aria-label="Previous period"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <span className="text-text-secondary text-sm">{formatDateRange()}</span>

        <button
          onClick={handleNext}
          disabled={offset >= 0}
          className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
            offset >= 0
              ? 'bg-surface-light/50 text-text-secondary cursor-not-allowed'
              : 'bg-surface-light hover:bg-gray-600'
          }`}
          aria-label="Next period"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
