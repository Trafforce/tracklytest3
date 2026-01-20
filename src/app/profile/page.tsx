'use client';

import { useMemo } from 'react';
import { useTelegram } from '@/components/TelegramProvider';
import { useApp } from '@/components/AppProvider';
import { BottomNav } from '@/components/BottomNav';
import { ReportModal } from '@/components/ReportModal';
import { calculateStreak, calculateLongestStreak } from '@/lib/utils';
import { useState } from 'react';

export default function ProfilePage() {
  const { user: telegramUser } = useTelegram();
  const { reports, isLoading } = useApp();
  const [showReportModal, setShowReportModal] = useState(false);

  const stats = useMemo(() => {
    const reportsWithHabits = reports.map((r) => ({
      ...r,
      habits: r.report_habits?.map((rh) => rh.habits).filter(Boolean) || [],
    }));

    return {
      currentStreak: calculateStreak(reportsWithHabits),
      longestStreak: calculateLongestStreak(reportsWithHabits),
      totalReports: reports.length,
    };
  }, [reports]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen pb-24">
      {/* Header */}
      <header className="p-4">
        <h1 className="text-2xl font-bold mb-6">Profile</h1>

        {/* User info */}
        <div className="flex items-center gap-4 mb-8">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center overflow-hidden">
            {telegramUser?.photo_url ? (
              <img
                src={telegramUser.photo_url}
                alt={telegramUser.first_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-text-secondary">
                {telegramUser?.first_name?.charAt(0) || '?'}
              </span>
            )}
          </div>

          {/* Name */}
          <div>
            <h2 className="text-xl font-semibold">
              {telegramUser?.first_name} {telegramUser?.last_name || ''}
            </h2>
            {telegramUser?.username && (
              <p className="text-text-secondary">@{telegramUser.username}</p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard
            title="Current Streak"
            value={stats.currentStreak}
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2c.4 1.53.87 3.14 2 4.5 1.5 1.8 3 3.5 3 6 0 3.31-2.69 6-6 6s-6-2.69-6-6c0-2.22 1.21-3.82 2.5-5.33.63-.73 1.28-1.48 1.72-2.36.24-.47.48-1 .78-1.81z" />
              </svg>
            }
          />
          <StatCard
            title="Best Streak"
            value={stats.longestStreak}
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            }
          />
          <StatCard
            title="Total Reports"
            value={stats.totalReports}
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            }
          />
        </div>
      </header>

      {/* Bottom Navigation */}
      <BottomNav onAddClick={() => setShowReportModal(true)} />

      {/* Report Modal */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />
    </main>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
}

function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-surface rounded-2xl p-4 text-center">
      <div className="text-text-secondary mb-2 flex justify-center">{icon}</div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-text-secondary text-xs">{title}</div>
    </div>
  );
}
