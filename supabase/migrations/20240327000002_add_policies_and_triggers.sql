-- Create policies
CREATE POLICY "Users can view own sleep entries" ON public.sleep_entries
  FOR SELECT USING (auth.uid() = user_id::uuid);

CREATE POLICY "Users can insert own sleep entries" ON public.sleep_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id::uuid);

CREATE POLICY "Users can update own sleep entries" ON public.sleep_entries
  FOR UPDATE USING (auth.uid() = user_id::uuid);

CREATE POLICY "Users can delete own sleep entries" ON public.sleep_entries
  FOR DELETE USING (auth.uid() = user_id::uuid);

CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = user_id::uuid);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id::uuid);

CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = user_id::uuid);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_sleep_entries_updated_at'
  ) THEN
    CREATE TRIGGER update_sleep_entries_updated_at BEFORE UPDATE
      ON public.sleep_entries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_user_profiles_updated_at'
  ) THEN
    CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE
      ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
