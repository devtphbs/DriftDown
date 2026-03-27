-- Create sleep_entries table
CREATE TABLE IF NOT EXISTS public.sleep_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,
  bedtime TEXT NOT NULL,
  wake_time TEXT NOT NULL,
  quality INTEGER NOT NULL CHECK (quality >= 1 AND quality <= 5),
  duration INTEGER,
  journal TEXT,
  gratitude INTEGER[],
  phases JSONB,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  bedtime_reminder TEXT DEFAULT '22:00',
  spotify_connected BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_sleep_entries_user_id ON public.sleep_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_sleep_entries_date ON public.sleep_entries(date);
CREATE INDEX IF NOT EXISTS idx_sleep_entries_user_date ON public.sleep_entries(user_id, date);

-- Enable RLS (Row Level Security)
ALTER TABLE public.sleep_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
