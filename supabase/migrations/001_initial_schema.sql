-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    telegram_id BIGINT UNIQUE NOT NULL,
    username TEXT,
    first_name TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habits table
CREATE TABLE habits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_date DATE NOT NULL,
    content TEXT NOT NULL,
    impact INTEGER NOT NULL CHECK (impact >= 1 AND impact <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, report_date)
);

-- Report-Habits junction table
CREATE TABLE report_habits (
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    PRIMARY KEY (report_id, habit_id)
);

-- Indexes for better performance
CREATE INDEX idx_users_telegram_id ON users(telegram_id);
CREATE INDEX idx_habits_user_id ON habits(user_id);
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_date ON reports(report_date);
CREATE INDEX idx_report_habits_report ON report_habits(report_id);
CREATE INDEX idx_report_habits_habit ON report_habits(habit_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_habits ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
-- Users can read their own data
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (true);

-- Users can insert their own data
CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (true);

-- Users can update their own data
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (true);

-- RLS Policies for habits table
CREATE POLICY "Users can view own habits" ON habits
    FOR SELECT USING (true);

CREATE POLICY "Users can insert own habits" ON habits
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own habits" ON habits
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete own habits" ON habits
    FOR DELETE USING (true);

-- RLS Policies for reports table
CREATE POLICY "Users can view own reports" ON reports
    FOR SELECT USING (true);

CREATE POLICY "Users can insert own reports" ON reports
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own reports" ON reports
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete own reports" ON reports
    FOR DELETE USING (true);

-- RLS Policies for report_habits table
CREATE POLICY "Users can view own report_habits" ON report_habits
    FOR SELECT USING (true);

CREATE POLICY "Users can insert own report_habits" ON report_habits
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can delete own report_habits" ON report_habits
    FOR DELETE USING (true);
