'use client';

import { useApp } from './AppProvider';
import { calculateStreak } from '@/lib/utils';

export function StreakCounter() {
  const { reports, selectedHabitId } = useApp();

  // Calculate streak based on selected habit filter
  const streak = calculateStreak(
    reports.map((r) => ({
      ...r,
      habits: r.report_habits?.map((rh) => rh.habits).filter(Boolean) || [],
    })),
    selectedHabitId
  );

  return (
    <div className="flex items-center gap-2 bg-surface px-3 py-1.5 rounded-full">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white"
      >
        <path d="M12 2c.4 1.53.87 3.14 2 4.5 1.5 1.8 3 3.5 3 6 0 3.31-2.69 6-6 6s-6-2.69-6-6c0-2.22 1.21-3.82 2.5-5.33.63-.73 1.28-1.48 1.72-2.36.24-.47.48-1 .78-1.81z" />
        <path d="M12 12c-.67 0-1.2.6-1.2 1.33 0 .56.33 1.03.8 1.27v2.07c0 .22.18.4.4.4s.4-.18.4-.4v-2.07c.47-.24.8-.71.8-1.27 0-.73-.53-1.33-1.2-1.33z" />
      </svg>
      <span className="text-white font-medium text-sm">{streak}</span>
    </div>
  );
}
