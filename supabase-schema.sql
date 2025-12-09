-- =============================================
-- PART 1: DROP EXISTING TABLES (Run this first if you have existing tables)
-- =============================================
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS allocations CASCADE;
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS readings CASCADE;
DROP TABLE IF EXISTS sites CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================
-- PART 2: CREATE TABLES
-- =============================================

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'supervisor', 'analyst', 'field_personnel')),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sites table
CREATE TABLE sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  river VARCHAR(255) NOT NULL,
  district VARCHAR(255) NOT NULL,
  state VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 6) NOT NULL,
  lng DECIMAL(10, 6) NOT NULL,
  warning_level DECIMAL(10, 2) NOT NULL,
  danger_level DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Readings table
CREATE TABLE readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id VARCHAR(50) NOT NULL,
  level DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN ('normal', 'warning', 'critical')),
  source VARCHAR(50) NOT NULL CHECK (source IN ('sensor', 'public')),
  submitter_name VARCHAR(255),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Submissions table
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submitter_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  site_id VARCHAR(50),
  detected_level DECIMAL(10, 2) NOT NULL,
  reported_level DECIMAL(10, 2),
  location_match BOOLEAN DEFAULT true,
  distance INTEGER,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  has_photo BOOLEAN DEFAULT false,
  photo_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Allocations table
CREATE TABLE allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  site_id VARCHAR(50) NOT NULL,
  assigned_by UUID,
  assigned_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'overdue')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts table
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id VARCHAR(50),
  type VARCHAR(50) NOT NULL CHECK (type IN ('warning', 'critical', 'info')),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- PART 3: CREATE INDEXES
-- =============================================
CREATE INDEX idx_readings_site_id ON readings(site_id);
CREATE INDEX idx_readings_recorded_at ON readings(recorded_at DESC);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_allocations_status ON allocations(status);
CREATE INDEX idx_alerts_is_read ON alerts(is_read);
CREATE INDEX idx_sites_site_id ON sites(site_id);

-- =============================================
-- PART 4: INSERT DEFAULT DATA
-- =============================================

-- Insert default users
INSERT INTO users (username, password_hash, role, name, email) VALUES
  ('admin@cwc.gov.in', 'Admin@123', 'admin', 'Admin', 'admin@cwc.gov.in'),
  ('supervisor@cwc.gov.in', 'Super@123', 'supervisor', 'Supervisor', 'supervisor@cwc.gov.in'),
  ('analyst@cwc.gov.in', 'Analyst@123', 'analyst', 'Analyst', 'analyst@cwc.gov.in');

-- Insert default sites
INSERT INTO sites (site_id, name, river, district, state, lat, lng, warning_level, danger_level) VALUES
  ('DEL-001', 'Delhi Railway Bridge', 'Yamuna', 'Central Delhi', 'Delhi', 28.6, 77.2, 204.0, 207.0),
  ('VAR-001', 'Varanasi Ghat', 'Ganga', 'Varanasi', 'Uttar Pradesh', 25.3, 83.0, 60.0, 65.0),
  ('GUW-001', 'Guwahati', 'Brahmaputra', 'Kamrup', 'Assam', 26.1, 91.7, 45.0, 50.0),
  ('CUT-001', 'Cuttack Bridge', 'Mahanadi', 'Cuttack', 'Odisha', 20.5, 85.9, 25.0, 28.0),
  ('BHR-001', 'Bharuch Dam', 'Narmada', 'Bharuch', 'Gujarat', 21.7, 72.9, 10.0, 15.0),
  ('TRC-001', 'Trichy Weir', 'Cauvery', 'Tiruchirappalli', 'Tamil Nadu', 10.8, 78.7, 25.0, 30.0),
  ('NAS-001', 'Godavari at Nasik', 'Godavari', 'Nasik', 'Maharashtra', 20.0, 73.8, 30.0, 35.0),
  ('LUD-001', 'Sutlej at Ludhiana', 'Sutlej', 'Ludhiana', 'Punjab', 30.9, 75.8, 20.0, 25.0),
  ('SUR-001', 'Tapi at Surat', 'Tapi', 'Surat', 'Gujarat', 21.2, 72.8, 8.0, 12.0),
  ('VIJ-001', 'Krishna at Vijayawada', 'Krishna', 'Krishna', 'Andhra Pradesh', 16.5, 80.6, 15.0, 20.0);

-- Insert sample readings
INSERT INTO readings (site_id, level, status, source) VALUES
  ('DEL-001', 207.35, 'critical', 'sensor'),
  ('VAR-001', 65.23, 'warning', 'sensor'),
  ('GUW-001', 48.92, 'normal', 'sensor'),
  ('CUT-001', 27.81, 'critical', 'sensor'),
  ('BHR-001', 12.84, 'warning', 'sensor'),
  ('TRC-001', 28.44, 'normal', 'sensor'),
  ('NAS-001', 32.10, 'normal', 'sensor'),
  ('LUD-001', 22.15, 'normal', 'sensor');

-- Insert sample submissions
INSERT INTO submissions (submitter_name, phone, site_id, detected_level, reported_level, location_match, status, has_photo, photo_url) VALUES
  ('Rajesh Kumar', '+91 98765 43210', 'DEL-001', 207.2, 207.35, true, 'pending', true, '/submissions/monitoring-2.svg'),
  ('Priya Sharma', '+91 98765 43211', 'VAR-001', 65.1, 65.23, true, 'pending', true, '/submissions/monitoring-1.svg'),
  ('Amit Patel', '+91 98765 43212', 'GUW-001', 48.5, NULL, false, 'pending', true, '/submissions/monitoring-3.svg'),
  ('Sunita Devi', '+91 98765 43213', 'CUT-001', 27.6, 27.81, true, 'pending', true, '/submissions/monitoring-4.svg'),
  ('Mohammed Ali', '+91 98765 43214', 'BHR-001', 12.7, 12.84, true, 'approved', true, '/submissions/monitoring-5.svg'),
  ('Lakshmi Narayanan', '+91 98765 43215', 'TRC-001', 28.2, NULL, true, 'approved', true, '/submissions/monitoring-6.svg');

-- Insert sample allocations
INSERT INTO allocations (person_name, phone, site_id, assigned_date, due_date, status) VALUES
  ('Rajesh Kumar', '+91 98765 43210', 'DEL-001', CURRENT_DATE - 1, CURRENT_DATE + 1, 'pending'),
  ('Priya Sharma', '+91 98765 43211', 'VAR-001', CURRENT_DATE - 2, CURRENT_DATE, 'completed'),
  ('Amit Patel', '+91 98765 43212', 'GUW-001', CURRENT_DATE - 4, CURRENT_DATE - 2, 'overdue'),
  ('Sunita Devi', '+91 98765 43213', 'CUT-001', CURRENT_DATE, CURRENT_DATE + 3, 'pending');

-- Insert sample alerts
INSERT INTO alerts (site_id, type, message, is_read) VALUES
  ('DEL-001', 'critical', 'Water level exceeded danger mark at Delhi Railway Bridge', false),
  ('VAR-001', 'warning', 'Water level approaching warning level at Varanasi Ghat', false),
  ('CUT-001', 'critical', 'Rapid rise in water level detected at Cuttack Bridge', false),
  ('BHR-001', 'warning', 'Water level rising at Bharuch Dam', true);

-- =============================================
-- PART 5: ENABLE ROW LEVEL SECURITY
-- =============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for demo purposes)
CREATE POLICY "Allow all users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all sites" ON sites FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all readings" ON readings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all submissions" ON submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all allocations" ON allocations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);
