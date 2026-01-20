'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useApp } from './AppProvider';
import { DatePicker } from './DatePicker';
import type { Report, ImpactLevel } from '@/types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  editReport?: Report | null;
}

export function ReportModal({ isOpen, onClose, editReport }: ReportModalProps) {
  const { habits, createReport, updateReport, createHabit } = useApp();
  
  const [date, setDate] = useState(new Date());
  const [content, setContent] = useState('');
  const [impact, setImpact] = useState<ImpactLevel>(3);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [showNewHabitInput, setShowNewHabitInput] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when opening/closing
  useEffect(() => {
    if (isOpen) {
      if (editReport) {
        setDate(new Date(editReport.report_date));
        setContent(editReport.content);
        setImpact(editReport.impact as ImpactLevel);
        setSelectedHabits(editReport.habits?.map((h) => h.id) || []);
      } else {
        setDate(new Date());
        setContent('');
        setImpact(3);
        setSelectedHabits([]);
      }
      setNewHabitName('');
      setShowNewHabitInput(false);
    }
  }, [isOpen, editReport]);

  if (!isOpen) return null;

  const handleHabitToggle = (habitId: string) => {
    setSelectedHabits((prev) =>
      prev.includes(habitId)
        ? prev.filter((id) => id !== habitId)
        : [...prev, habitId]
    );
  };

  const handleAddNewHabit = async () => {
    if (!newHabitName.trim()) return;
    
    const newHabit = await createHabit(newHabitName.trim());
    if (newHabit) {
      setSelectedHabits((prev) => [...prev, newHabit.id]);
      setNewHabitName('');
      setShowNewHabitInput(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setIsSubmitting(true);

    const data = {
      date: format(date, 'yyyy-MM-dd'),
      content: content.trim(),
      impact,
      habitIds: selectedHabits,
    };

    let success = false;
    if (editReport) {
      success = await updateReport(editReport.id, {
        content: data.content,
        impact: data.impact,
        habitIds: data.habitIds,
      });
    } else {
      const result = await createReport(data);
      success = !!result;
    }

    setIsSubmitting(false);

    if (success) {
      onClose();
    }
  };

  const impactLabels: Record<ImpactLevel, string> = {
    1: 'Low',
    2: 'Below average',
    3: 'Average',
    4: 'Good',
    5: 'Excellent',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="modal-backdrop absolute inset-0" onClick={onClose} />
      
      <div className="relative bg-surface rounded-t-3xl w-full max-w-lg max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-surface-light">
          <h2 className="text-lg font-semibold">
            {editReport ? 'Edit Report' : 'New Report'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-surface-light rounded-full transition-colors"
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[70vh] space-y-6">
          {/* Date */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">Date</label>
            <DatePicker
              value={date}
              onChange={setDate}
              maxDate={new Date()}
            />
          </div>

          {/* Habits */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">Habits</label>
            <div className="flex flex-wrap gap-2">
              {habits.map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => handleHabitToggle(habit.id)}
                  className={`tab ${
                    selectedHabits.includes(habit.id) ? 'tab-active' : 'tab-inactive'
                  }`}
                >
                  {habit.name}
                </button>
              ))}
              
              {showNewHabitInput ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    placeholder="Habit name"
                    className="input-dark py-2 px-3 text-sm w-32"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddNewHabit();
                      if (e.key === 'Escape') setShowNewHabitInput(false);
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddNewHabit}
                    className="tab tab-active"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowNewHabitInput(true)}
                  className="tab tab-inactive"
                >
                  + New
                </button>
              )}
            </div>
          </div>

          {/* Report text */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">Report</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What did you accomplish today?"
              rows={4}
              className="input-dark resize-none"
            />
          </div>

          {/* Impact */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Day Impact: {impactLabels[impact]}
            </label>
            <div className="flex gap-2">
              {([1, 2, 3, 4, 5] as ImpactLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setImpact(level)}
                  className={`
                    flex-1 h-10 rounded-lg transition-all
                    ${impact === level ? 'ring-2 ring-white scale-105' : ''}
                  `}
                  style={{
                    backgroundColor: level === 1 ? '#3a3a3c' :
                                    level === 2 ? '#6b6b6d' :
                                    level === 3 ? '#9a9a9c' :
                                    level === 4 ? '#cbcbcd' : '#ffffff',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-surface-light">
          <button
            onClick={handleSubmit}
            disabled={!content.trim() || isSubmitting}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving...' : editReport ? 'Save Changes' : 'Create Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
