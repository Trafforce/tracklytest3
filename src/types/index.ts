export interface User {
  id: string;
  telegram_id: number;
  username: string | null;
  first_name: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  order_index: number;
}

export interface Report {
  id: string;
  user_id: string;
  report_date: string;
  content: string;
  impact: number;
  created_at: string;
  habits?: Habit[];
}

export interface ReportHabit {
  report_id: string;
  habit_id: string;
}

export interface ReportWithHabits extends Report {
  report_habits: { habit_id: string; habits: Habit }[];
}

export type ImpactLevel = 1 | 2 | 3 | 4 | 5;

export interface HeatmapDay {
  date: string;
  impact: ImpactLevel | null;
  reportId: string | null;
  hasHabit?: boolean;
}

export interface Stats {
  currentStreak: number;
  longestStreak: number;
  totalReports: number;
}
