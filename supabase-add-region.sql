-- Add region and phone columns to users table
-- Run this in Supabase SQL Editor

-- Add phone column if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(50);

-- Add region column if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS region VARCHAR(100);

-- Update existing supervisor with a region
UPDATE users SET region = 'East Zone' WHERE role = 'supervisor' AND region IS NULL;
