'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useTelegram } from './TelegramProvider';
import type { User, Habit, Report, ReportWithHabits } from '@/types';

interface AppContextType {
  user: User | null;
  habits: Habit[];
  reports: ReportWithHabits[];
  isLoading: boolean;
  selectedHabitId: string | null;
  setSelectedHabitId: (id: string | null) => void;
  refreshData: () => Promise<void>;
  createReport: (data: { date: string; content: string; impact: number; habitIds: string[] }) => Promise<Report | null>;
  updateReport: (id: string, data: { content: string; impact: number; habitIds: string[] }) => Promise<boolean>;
  deleteReport: (id: string) => Promise<boolean>;
  createHabit: (name: string) => Promise<Habit | null>;
  updateHabit: (id: string, name: string) => Promise<boolean>;
  deleteHabit: (id: string) => Promise<boolean>;
  reorderHabits: (habits: Habit[]) => Promise<boolean>;
}

const AppContext = createContext<AppContextType>({
  user: null,
  habits: [],
  reports: [],
  isLoading: true,
  selectedHabitId: null,
  setSelectedHabitId: () => {},
  refreshData: async () => {},
  createReport: async () => null,
  updateReport: async () => false,
  deleteReport: async () => false,
  createHabit: async () => null,
  updateHabit: async () => false,
  deleteHabit: async () => false,
  reorderHabits: async () => false,
});

export function useApp() {
  return useContext(AppContext);
}

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const { user: telegramUser, isReady } = useTelegram();
  const [user, setUser] = useState<User | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [reports, setReports] = useState<ReportWithHabits[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);

  // Initialize or get user from database
  const initUser = useCallback(async () => {
    if (!telegramUser) return null;

    try {
      // Check if user exists
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramUser.id)
        .single();

      if (existingUser) {
        // Update user info if changed
        const { data: updatedUser } = await supabase
          .from('users')
          .update({
            username: telegramUser.username || null,
            first_name: telegramUser.first_name,
            avatar_url: telegramUser.photo_url || null,
          })
          .eq('id', existingUser.id)
          .select()
          .single();

        return updatedUser || existingUser;
      }

      // Create new user
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          telegram_id: telegramUser.id,
          username: telegramUser.username || null,
          first_name: telegramUser.first_name,
          avatar_url: telegramUser.photo_url || null,
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating user:', createError);
        return null;
      }

      return newUser;
    } catch (error) {
      console.error('Error initializing user:', error);
      return null;
    }
  }, [telegramUser]);

  // Fetch habits
  const fetchHabits = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .order('order_index', { ascending: true });

    if (error) {
      console.error('Error fetching habits:', error);
      return [];
    }

    return data || [];
  }, []);

  // Fetch reports with habits
  const fetchReports = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        report_habits (
          habit_id,
          habits (*)
        )
      `)
      .eq('user_id', userId)
      .order('report_date', { ascending: false });

    if (error) {
      console.error('Error fetching reports:', error);
      return [];
    }

    // Transform data to include habits array
    const reportsWithHabits = (data || []).map((report) => ({
      ...report,
      habits: report.report_habits?.map((rh: { habits: Habit }) => rh.habits).filter(Boolean) || [],
    }));

    return reportsWithHabits;
  }, []);

  // Refresh all data
  const refreshData = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    const [habitsData, reportsData] = await Promise.all([
      fetchHabits(user.id),
      fetchReports(user.id),
    ]);

    setHabits(habitsData);
    setReports(reportsData);
    setIsLoading(false);
  }, [user, fetchHabits, fetchReports]);

  // Initialize data on mount
  useEffect(() => {
    const init = async () => {
      if (!isReady || !telegramUser) return;

      setIsLoading(true);
      const userData = await initUser();
      
      if (userData) {
        setUser(userData);
        const [habitsData, reportsData] = await Promise.all([
          fetchHabits(userData.id),
          fetchReports(userData.id),
        ]);
        setHabits(habitsData);
        setReports(reportsData);
      }
      
      setIsLoading(false);
    };

    init();
  }, [isReady, telegramUser, initUser, fetchHabits, fetchReports]);

  // Create report
  const createReport = async (data: { date: string; content: string; impact: number; habitIds: string[] }) => {
    if (!user) return null;

    try {
      // Check if report for this date already exists
      const { data: existingReport } = await supabase
        .from('reports')
        .select('id')
        .eq('user_id', user.id)
        .eq('report_date', data.date)
        .single();

      if (existingReport) {
        // Update existing report instead
        const success = await updateReport(existingReport.id, {
          content: data.content,
          impact: data.impact,
          habitIds: data.habitIds,
        });
        if (success) {
          await refreshData();
          return reports.find(r => r.id === existingReport.id) || null;
        }
        return null;
      }

      // Create new report
      const { data: newReport, error } = await supabase
        .from('reports')
        .insert({
          user_id: user.id,
          report_date: data.date,
          content: data.content,
          impact: data.impact,
        })
        .select()
        .single();

      if (error || !newReport) {
        console.error('Error creating report:', error);
        return null;
      }

      // Add habit associations
      if (data.habitIds.length > 0) {
        await supabase.from('report_habits').insert(
          data.habitIds.map((habitId) => ({
            report_id: newReport.id,
            habit_id: habitId,
          }))
        );
      }

      await refreshData();
      return newReport;
    } catch (error) {
      console.error('Error creating report:', error);
      return null;
    }
  };

  // Update report
  const updateReport = async (id: string, data: { content: string; impact: number; habitIds: string[] }) => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({
          content: data.content,
          impact: data.impact,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating report:', error);
        return false;
      }

      // Update habit associations
      await supabase.from('report_habits').delete().eq('report_id', id);

      if (data.habitIds.length > 0) {
        await supabase.from('report_habits').insert(
          data.habitIds.map((habitId) => ({
            report_id: id,
            habit_id: habitId,
          }))
        );
      }

      await refreshData();
      return true;
    } catch (error) {
      console.error('Error updating report:', error);
      return false;
    }
  };

  // Delete report
  const deleteReport = async (id: string) => {
    try {
      // Delete habit associations first
      await supabase.from('report_habits').delete().eq('report_id', id);

      const { error } = await supabase.from('reports').delete().eq('id', id);

      if (error) {
        console.error('Error deleting report:', error);
        return false;
      }

      await refreshData();
      return true;
    } catch (error) {
      console.error('Error deleting report:', error);
      return false;
    }
  };

  // Create habit
  const createHabit = async (name: string) => {
    if (!user) return null;

    try {
      const maxOrder = habits.length > 0 ? Math.max(...habits.map((h) => h.order_index)) : -1;

      const { data: newHabit, error } = await supabase
        .from('habits')
        .insert({
          user_id: user.id,
          name,
          order_index: maxOrder + 1,
        })
        .select()
        .single();

      if (error || !newHabit) {
        console.error('Error creating habit:', error);
        return null;
      }

      setHabits([...habits, newHabit]);
      return newHabit;
    } catch (error) {
      console.error('Error creating habit:', error);
      return null;
    }
  };

  // Update habit
  const updateHabit = async (id: string, name: string) => {
    try {
      const { error } = await supabase
        .from('habits')
        .update({ name })
        .eq('id', id);

      if (error) {
        console.error('Error updating habit:', error);
        return false;
      }

      setHabits(habits.map((h) => (h.id === id ? { ...h, name } : h)));
      return true;
    } catch (error) {
      console.error('Error updating habit:', error);
      return false;
    }
  };

  // Delete habit
  const deleteHabit = async (id: string) => {
    try {
      // Delete habit associations first
      await supabase.from('report_habits').delete().eq('habit_id', id);

      const { error } = await supabase.from('habits').delete().eq('id', id);

      if (error) {
        console.error('Error deleting habit:', error);
        return false;
      }

      setHabits(habits.filter((h) => h.id !== id));
      if (selectedHabitId === id) {
        setSelectedHabitId(null);
      }
      await refreshData();
      return true;
    } catch (error) {
      console.error('Error deleting habit:', error);
      return false;
    }
  };

  // Reorder habits
  const reorderHabits = async (reorderedHabits: Habit[]) => {
    try {
      const updates = reorderedHabits.map((habit, index) => ({
        id: habit.id,
        user_id: habit.user_id,
        name: habit.name,
        order_index: index,
      }));

      const { error } = await supabase.from('habits').upsert(updates);

      if (error) {
        console.error('Error reordering habits:', error);
        return false;
      }

      setHabits(reorderedHabits.map((h, i) => ({ ...h, order_index: i })));
      return true;
    } catch (error) {
      console.error('Error reordering habits:', error);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        habits,
        reports,
        isLoading,
        selectedHabitId,
        setSelectedHabitId,
        refreshData,
        createReport,
        updateReport,
        deleteReport,
        createHabit,
        updateHabit,
        deleteHabit,
        reorderHabits,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
