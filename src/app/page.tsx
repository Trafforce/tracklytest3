'use client';

import { useState } from 'react';
import { HeatmapGrid } from '@/components/HeatmapGrid';
import { HabitTabs } from '@/components/HabitTabs';
import { JournalList } from '@/components/JournalList';
import { ReportModal } from '@/components/ReportModal';
import { BottomNav } from '@/components/BottomNav';
import { StreakCounter } from '@/components/StreakCounter';
import { useApp } from '@/components/AppProvider';

export default function HomePage() {
  const { isLoading } = useApp();
  const [showReportModal, setShowReportModal] = useState(false);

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
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Your activity</h1>
          <StreakCounter />
        </div>

        {/* Habit Tabs */}
        <HabitTabs />
      </header>

      {/* Heatmap */}
      <section className="px-4 mb-6">
        <HeatmapGrid />
      </section>

      {/* Journal */}
      <section className="px-4">
        <h2 className="text-2xl font-bold mb-4">Journal</h2>
        <JournalList limit={7} />
      </section>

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
