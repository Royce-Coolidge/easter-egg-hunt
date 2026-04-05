-- Run this once in your Supabase SQL Editor (https://app.supabase.com → SQL Editor)

CREATE TABLE team_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id text NOT NULL UNIQUE,
  team_name text NOT NULL,
  current_stop integer DEFAULT 0,
  stops_completed integer DEFAULT 0,
  started_at timestamptz,
  completed_at timestamptz,
  total_time_seconds integer,
  updated_at timestamptz DEFAULT now()
);

-- Enable realtime for live leaderboard
ALTER PUBLICATION supabase_realtime ADD TABLE team_progress;

-- Allow anonymous read/write (the app uses anon key, no user auth)
ALTER TABLE team_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous read" ON team_progress
  FOR SELECT USING (true);

CREATE POLICY "Allow anonymous insert" ON team_progress
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous update" ON team_progress
  FOR UPDATE USING (true);

CREATE POLICY "Allow anonymous delete" ON team_progress
  FOR DELETE USING (true);

-- Create a storage bucket for team photos
INSERT INTO storage.buckets (id, name, public) VALUES ('photos', 'photos', true);

CREATE POLICY "Allow anonymous photo uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'photos');

CREATE POLICY "Allow anonymous photo reads" ON storage.objects
  FOR SELECT USING (bucket_id = 'photos');
