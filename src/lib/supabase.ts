import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types for Supabase
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          telegram_id: number;
          username: string | null;
          first_name: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          telegram_id: number;
          username?: string | null;
          first_name: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          telegram_id?: number;
          username?: string | null;
          first_name?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          order_index: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          order_index?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          order_index?: number;
        };
      };
      reports: {
        Row: {
          id: string;
          user_id: string;
          report_date: string;
          content: string;
          impact: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          report_date: string;
          content: string;
          impact: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          report_date?: string;
          content?: string;
          impact?: number;
          created_at?: string;
        };
      };
      report_habits: {
        Row: {
          report_id: string;
          habit_id: string;
        };
        Insert: {
          report_id: string;
          habit_id: string;
        };
        Update: {
          report_id?: string;
          habit_id?: string;
        };
      };
    };
  };
};
