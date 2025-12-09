-- Enable Real-time for tables
-- Run this in Supabase SQL Editor to enable real-time subscriptions

-- Enable real-time for field_submissions table
ALTER PUBLICATION supabase_realtime ADD TABLE field_submissions;

-- Enable real-time for allocations table
ALTER PUBLICATION supabase_realtime ADD TABLE allocations;

-- Enable real-time for users table
ALTER PUBLICATION supabase_realtime ADD TABLE users;

-- Enable real-time for sites table
ALTER PUBLICATION supabase_realtime ADD TABLE sites;

-- Enable real-time for readings table
ALTER PUBLICATION supabase_realtime ADD TABLE readings;

-- Note: If you get an error that the table is already in the publication, that's fine - it means it's already enabled.
