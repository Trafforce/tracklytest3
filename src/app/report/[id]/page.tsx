'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format, parseISO } from 'date-fns';
import { useApp } from '@/components/AppProvider';
import { useTelegram } from '@/components/TelegramProvider';
import { HeatmapGrid } from '@/components/HeatmapGrid';
import { HabitTabs } from '@/components/HabitTabs';
import { BottomNav } from '@/components/BottomNav';
import { ReportModal } from '@/components/ReportModal';
import { StreakCounter } from '@/components/StreakCounter';
import type { ReportWithHabits } from '@/types';

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const { showBackButton, onBackButtonClick } = useTelegram();
  const { reports, deleteReport, isLoading } = useApp();
  const [showReportModal, setShowReportModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const report = reports.find((r) => r.id === params.id) as ReportWithHabits | undefined;

  // Setup back button
  useEffect(() => {
    showBackButton(true);
    onBackButtonClick(() => router.push('/'));

    return () => {
      showBackButton(false);
    };
  }, [showBackButton, onBackButtonClick, router]);

  const handleDelete = async () => {
    if (!report) return;
    
    if (confirm('Are you sure you want to delete this report?')) {
      await deleteReport(report.id);
      router.push('/');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <main className="min-h-screen pb-24 p-4">
        <p className="text-text-secondary text-center mt-20">Report not found</p>
        <BottomNav onAddClick={() => setShowReportModal(true)} />
        <ReportModal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
        />
      </main>
    );
  }

  const habits = report.report_habits?.map((rh) => rh.habits).filter(Boolean) || [];

  return (
    <main className="min-h-screen pb-24">
      {/* Header */}
      <header className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Your activity</h1>
          <StreakCounter />
        </div>

        {/* Habit Tabs */}
        <HabitTabs />
      </header>

      {/* Heatmap with highlighted date */}
      <section className="px-4 mb-6">
        <HeatmapGrid highlightedDate={report.report_date} />
      </section>

      {/* Report content */}
      <section className="px-4">
        {/* Back to journal link */}
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-text-secondary hover:text-white transition-colors mb-4"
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
          <span>Journal</span>
        </button>

        {/* Report header */}
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-2xl font-bold">
            {format(parseISO(report.report_date), 'MMMM d, yyyy')}
          </h2>

          {/* Menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-surface rounded-full transition-colors"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
                <circle cx="5" cy="12" r="1" />
              </svg>
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 bg-surface-light rounded-xl overflow-hidden z-50 min-w-[140px] animate-scale-in">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setShowEditModal(true);
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-surface transition-colors flex items-center gap-3"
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
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      handleDelete();
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-surface transition-colors flex items-center gap-3 text-red-500"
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
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Habits */}
        {habits.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {habits.map((habit) => (
              <span
                key={habit.id}
                className="tab tab-inactive"
              >
                {habit.name}
              </span>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="text-text-primary whitespace-pre-wrap leading-relaxed">
          {report.content}
        </div>
      </section>

      {/* Bottom Navigation */}
      <BottomNav onAddClick={() => setShowReportModal(true)} />

      {/* Report Modal for creating new */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />

      {/* Edit Modal */}
      <ReportModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        editReport={{
          ...report,
          habits,
        }}
      />
    </main>
  );
}
