
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  country_code text NOT NULL DEFAULT '+1',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS compliance_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  system_lockdown boolean NOT NULL DEFAULT false,
  background_persistence boolean NOT NULL DEFAULT false,
  geo_tracking boolean NOT NULL DEFAULT false,
  accepted_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS panic_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  escalation_timer integer NOT NULL DEFAULT 5 CHECK (escalation_timer >= 5 AND escalation_timer <= 10),
  alarm_enabled boolean NOT NULL DEFAULT true,
  primary_contact text NOT NULL DEFAULT '',
  secondary_contact text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS panic_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  latitude double precision,
  longitude double precision,
  triggered_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  notes text
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE panic_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE panic_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_profile" ON user_profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_profile" ON user_profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_profile" ON user_profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_profile" ON user_profiles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "select_own_compliance" ON compliance_settings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_compliance" ON compliance_settings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_compliance" ON compliance_settings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_compliance" ON compliance_settings FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "select_own_panic_config" ON panic_config FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_panic_config" ON panic_config FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_panic_config" ON panic_config FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_panic_config" ON panic_config FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "select_own_panic_events" ON panic_events FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_panic_events" ON panic_events FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_panic_events" ON panic_events FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_panic_events" ON panic_events FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
