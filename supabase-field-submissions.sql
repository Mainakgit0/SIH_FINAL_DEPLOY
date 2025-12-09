-- Field Submissions Table
-- Run this in Supabase SQL Editor to create the field_submissions table

-- Create field_submissions table
CREATE TABLE IF NOT EXISTS field_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id VARCHAR(50) NOT NULL,  -- FP001, FP002, etc.
  submitted_by VARCHAR(255) NOT NULL,  -- Person's name
  site_id VARCHAR(50) NOT NULL,
  site_name VARCHAR(255) NOT NULL,
  water_level DECIMAL(10, 2) NOT NULL,
  latitude DECIMAL(10, 6),
  longitude DECIMAL(10, 6),
  photo_url TEXT,
  notes TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_field_submissions_person_id ON field_submissions(person_id);
CREATE INDEX IF NOT EXISTS idx_field_submissions_site_id ON field_submissions(site_id);
CREATE INDEX IF NOT EXISTS idx_field_submissions_submitted_at ON field_submissions(submitted_at DESC);

-- Enable RLS
ALTER TABLE field_submissions ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (for demo purposes)
CREATE POLICY "Allow all field_submissions" ON field_submissions FOR ALL USING (true) WITH CHECK (true);

-- Sample data (optional - remove if you want empty table)
-- INSERT INTO field_submissions (person_id, submitted_by, site_id, site_name, water_level, latitude, longitude, notes) VALUES
--   ('FP001', 'Sunita Devi', 'DEL-001', 'Delhi Railway Bridge', 207.5, 28.6, 77.2, 'Water level high after rainfall'),
--   ('FP002', 'Rajesh Kumar', 'VAR-001', 'Varanasi Ghat', 65.3, 25.3, 83.0, 'Normal conditions observed');
