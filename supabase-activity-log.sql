-- Activity Log Table for Water Monitoring System
-- Run this in Supabase SQL Editor AFTER the main schema

-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'APPROVE', 'REJECT')),
  table_name VARCHAR(100) NOT NULL,
  record_id VARCHAR(255),
  user_id UUID,
  user_name VARCHAR(255),
  user_role VARCHAR(50),
  details JSONB,
  ip_address VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_table_name ON activity_logs(table_name);

-- Enable RLS
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Allow SELECT (read) and INSERT from client
-- Inserts can be done via database triggers AND from the application
CREATE POLICY "Allow read activity_logs" ON activity_logs FOR SELECT USING (true);
CREATE POLICY "Allow insert activity_logs" ON activity_logs FOR INSERT WITH CHECK (true);

-- Create function to log activities
CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_logs (action, table_name, record_id, details)
    VALUES ('CREATE', TG_TABLE_NAME, NEW.id::text, to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO activity_logs (action, table_name, record_id, details)
    VALUES ('UPDATE', TG_TABLE_NAME, NEW.id::text, jsonb_build_object('old', to_jsonb(OLD), 'new', to_jsonb(NEW)));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO activity_logs (action, table_name, record_id, details)
    VALUES ('DELETE', TG_TABLE_NAME, OLD.id::text, to_jsonb(OLD));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for all tables
DROP TRIGGER IF EXISTS users_activity_trigger ON users;
CREATE TRIGGER users_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON users
FOR EACH ROW EXECUTE FUNCTION log_activity();

DROP TRIGGER IF EXISTS sites_activity_trigger ON sites;
CREATE TRIGGER sites_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON sites
FOR EACH ROW EXECUTE FUNCTION log_activity();

DROP TRIGGER IF EXISTS readings_activity_trigger ON readings;
CREATE TRIGGER readings_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON readings
FOR EACH ROW EXECUTE FUNCTION log_activity();

DROP TRIGGER IF EXISTS submissions_activity_trigger ON submissions;
CREATE TRIGGER submissions_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON submissions
FOR EACH ROW EXECUTE FUNCTION log_activity();

DROP TRIGGER IF EXISTS allocations_activity_trigger ON allocations;
CREATE TRIGGER allocations_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON allocations
FOR EACH ROW EXECUTE FUNCTION log_activity();

DROP TRIGGER IF EXISTS alerts_activity_trigger ON alerts;
CREATE TRIGGER alerts_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON alerts
FOR EACH ROW EXECUTE FUNCTION log_activity();

-- Insert some sample log entries
INSERT INTO activity_logs (action, table_name, record_id, user_name, user_role, details) VALUES
  ('LOGIN', 'users', NULL, 'Admin', 'admin', '{"message": "User logged in successfully"}'),
  ('CREATE', 'sites', 'DEL-001', 'Admin', 'admin', '{"site_name": "Delhi Railway Bridge", "river": "Yamuna"}'),
  ('UPDATE', 'submissions', 'SUB-001', 'Supervisor', 'supervisor', '{"status_change": "pending to approved"}'),
  ('CREATE', 'allocations', 'A-001', 'Supervisor', 'supervisor', '{"person": "Rajesh Kumar", "site": "DEL-001"}');
