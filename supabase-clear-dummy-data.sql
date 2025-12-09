-- Clear Dummy/Sample Data from Supabase
-- Run this in Supabase SQL Editor to remove all sample submissions

-- Delete all sample submissions (keeps only real data submitted after this)
DELETE FROM submissions;

-- If you also want to clear sample readings (optional)
-- DELETE FROM readings;

-- If you want to clear sample allocations (optional)
-- DELETE FROM allocations;

-- Verify the tables are empty
SELECT 'submissions' as table_name, COUNT(*) as count FROM submissions
UNION ALL
SELECT 'readings' as table_name, COUNT(*) as count FROM readings
UNION ALL
SELECT 'allocations' as table_name, COUNT(*) as count FROM allocations;
