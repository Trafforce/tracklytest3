'use client';

import { useState } from 'react';
import { useApp } from './AppProvider';
import type { Habit } from '@/types';

interface HabitSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HabitSettingsModal({ isOpen, onClose }: HabitSettingsModalProps) {
  const { habits, createHabit, updateHabit, deleteHabit, reorderHabits } = useApp();
  const [newHabitName, setNewHabitName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    await createHabit(newHabitName.trim());
    setNewHabitName('');
  };

  const handleStartEdit = (habit: Habit) => {
    setEditingId(habit.id);
    setEditingName(habit.name);
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editingName.trim()) return;
    await updateHabit(editingId, editingName.trim());
    setEditingId(null);
    setEditingName('');
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this habit? It will be removed from all reports.')) {
      await deleteHabit(id);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newHabits = [...habits];
    const [draggedItem] = newHabits.splice(draggedIndex, 1);
    newHabits.splice(index, 0, draggedItem);
    
    reorderHabits(newHabits);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="modal-backdrop absolute inset-0" onClick={onClose} />
      
      <div className="relative bg-surface rounded-t-3xl w-full max-w-lg max-h-[80vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-surface-light">
          <h2 className="text-lg font-semibold">Manage Habits</h2>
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
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {/* Add new habit */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="New habit name"
              className="input-dark flex-1"
              onKeyDown={(e) => e.key === 'Enter' && handleAddHabit()}
            />
            <button
              onClick={handleAddHabit}
              disabled={!newHabitName.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>

          {/* Habits list */}
          <div className="space-y-2">
            {habits.map((habit, index) => (
              <div
                key={habit.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`flex items-center gap-3 p-3 bg-surface-light rounded-xl transition-opacity ${
                  draggedIndex === index ? 'opacity-50' : ''
                }`}
              >
                {/* Drag handle */}
                <div className="cursor-grab active:cursor-grabbing text-text-secondary">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <circle cx="9" cy="6" r="1.5" />
                    <circle cx="15" cy="6" r="1.5" />
                    <circle cx="9" cy="12" r="1.5" />
                    <circle cx="15" cy="12" r="1.5" />
                    <circle cx="9" cy="18" r="1.5" />
                    <circle cx="15" cy="18" r="1.5" />
                  </svg>
                </div>

                {editingId === habit.id ? (
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="input-dark flex-1 py-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    onBlur={handleSaveEdit}
                  />
                ) : (
                  <span className="flex-1">{habit.name}</span>
                )}

                {/* Actions */}
                <div className="flex gap-1">
                  {editingId === habit.id ? (
                    <button
                      onClick={handleSaveEdit}
                      className="p-2 text-green-500 hover:bg-surface rounded-full transition-colors"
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
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartEdit(habit)}
                      className="p-2 text-text-secondary hover:text-white hover:bg-surface rounded-full transition-colors"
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
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(habit.id)}
                    className="p-2 text-text-secondary hover:text-red-500 hover:bg-surface rounded-full transition-colors"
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
                  </button>
                </div>
              </div>
            ))}

            {habits.length === 0 && (
              <p className="text-text-secondary text-center py-8">
                No habits yet. Add your first habit above!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
