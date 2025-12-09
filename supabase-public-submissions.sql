-- Public Submissions Table
-- Run this in Supabase SQL Editor to create the public_submissions table

-- Create public_submissions table (for crowd-sourced public submissions)
CREATE TABLE IF NOT EXISTS public_submissions (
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_public_submissions_status ON public_submissions(status);
CREATE INDEX IF NOT EXISTS idx_public_submissions_site_id ON public_submissions(site_id);
CREATE INDEX IF NOT EXISTS idx_public_submissions_created_at ON public_submissions(created_at DESC);

-- Enable RLS
ALTER TABLE public_submissions ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (for demo purposes)
CREATE POLICY "Allow all public_submissions" ON public_submissions FOR ALL USING (true) WITH CHECK (true);

-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE public_submissions;

-- Note: The 'submissions' table is now used for field personnel submissions only
-- The 'public_submissions' table is for crowd-sourced public submissions
