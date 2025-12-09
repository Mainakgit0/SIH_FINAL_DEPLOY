import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { publicSubmissionService, readingService, siteService } from '@/lib/database';
import { activityLogger } from '@/lib/activityLogger';
import { supabase } from '@/lib/supabase';

interface Submission {
  id: string;
  submitter: string;
  phone: string;
  siteId: string;
  siteName: string;
  timestamp: string;
  detectedLevel: number;
  reportedLevel?: number;
  locationMatch: boolean;
  distance?: number;
  status: "pending" | "approved" | "rejected";
  hasPhoto: boolean;
  photoUrl?: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  temperature?: number | null;
}

interface RecentReading {
  id: string;
  siteId: string;
  siteName: string;
  level: number;
  status: "normal" | "warning" | "critical";
  timestamp: string;
  source: "sensor" | "public";
  submitterName?: string;
}

interface SubmissionsContextType {
  submissions: Submission[];
  recentReadings: RecentReading[];
  approveSubmission: (id: string, user?: { id: string; name: string; role: string }) => Promise<void>;
  rejectSubmission: (id: string, user?: { id: string; name: string; role: string }) => Promise<void>;
  refreshSubmissions: () => Promise<void>;
  refreshReadings: () => Promise<void>;
  isLoading: boolean;
}

const SubmissionsContext = createContext<SubmissionsContextType | undefined>(undefined);

// Site name mapping
const siteNames: Record<string, string> = {
  'DEL-001': 'Delhi Railway Bridge',
  'VAR-001': 'Varanasi Ghat',
  'GUW-001': 'Guwahati',
  'CUT-001': 'Cuttack Bridge',
  'BHR-001': 'Bharuch Dam',
  'TRC-001': 'Trichy Weir',
  'NAS-001': 'Godavari at Nasik',
  'LUD-001': 'Sutlej at Ludhiana',
};

function formatTimestamp(date: string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
  return `${Math.floor(diffMins / 1440)} days ago`;
}

export function SubmissionsProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [recentReadings, setRecentReadings] = useState<RecentReading[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSubmissions = async () => {
    try {
      const dbSubmissions = await publicSubmissionService.getAll();
      const sites = await siteService.getAll();
      // Create map with numeric site IDs
      const siteMapById = new Map(sites.map(s => [s.id, s]));
      
      const mapped: Submission[] = dbSubmissions.map(sub => {
        // Get site info by numeric ID
        const site = sub.site_id ? siteMapById.get(String(sub.site_id)) : null;
        
        return {
          id: String(sub.id),
          submitter: sub.submitter_name || 'Anonymous',
          phone: sub.submitter_phone || '',
          siteId: sub.site_id ? String(sub.site_id) : '',
          siteName: site?.name || `Site ${sub.site_id}` || 'Unknown Location',
          timestamp: formatTimestamp(sub.submitted_at),
          detectedLevel: sub.water_level,
          reportedLevel: undefined,
          locationMatch: true, // Assume match if location_accuracy is good
          distance: sub.location_accuracy ? Math.round(sub.location_accuracy) : undefined,
          status: sub.status,
          hasPhoto: !!sub.photo_url,
          photoUrl: sub.photo_url || undefined,
          notes: sub.notes || undefined,
          latitude: sub.latitude,
          longitude: sub.longitude,
          temperature: sub.temperature,
        };
      });
      
      setSubmissions(mapped);
    } catch (error) {
      console.log('Failed to fetch public submissions from database:', error);
      setSubmissions([]);
    }
  };

  const refreshReadings = async () => {
    try {
      const dbReadings = await readingService.getRecent(10);
      const sites = await siteService.getAll();
      const siteMap = new Map(sites.map(s => [s.site_id, s.name]));
      
      const mapped: RecentReading[] = dbReadings.map(reading => ({
        id: reading.id,
        siteId: reading.site_id,
        siteName: siteMap.get(reading.site_id) || siteNames[reading.site_id] || 'Unknown',
        level: reading.level,
        status: reading.status,
        timestamp: formatTimestamp(reading.recorded_at),
        source: reading.source,
        submitterName: reading.submitter_name || undefined,
      }));
      
      setRecentReadings(mapped);
    } catch (error) {
      console.log('Failed to fetch readings from database:', error);
      setRecentReadings([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([refreshSubmissions(), refreshReadings()]);
      setIsLoading(false);
    };
    loadData();

    // Set up real-time subscription for public_submissions
    const submissionsChannel = supabase
      .channel('public_submissions_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'public_submissions' },
        () => {
          console.log('Public submissions changed, refreshing...');
          refreshSubmissions();
        }
      )
      .subscribe();

    // Set up real-time subscription for readings
    const readingsChannel = supabase
      .channel('readings_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'readings' },
        () => {
          console.log('Readings changed, refreshing...');
          refreshReadings();
        }
      )
      .subscribe();

    // Poll every 30 seconds as backup
    const interval = setInterval(() => {
      refreshSubmissions();
      refreshReadings();
    }, 30000);

    return () => {
      supabase.removeChannel(submissionsChannel);
      supabase.removeChannel(readingsChannel);
      clearInterval(interval);
    };
  }, []);

  const approveSubmission = async (id: string, user?: { id: string; name: string; role: string }) => {
    const submission = submissions.find(s => s.id === id);
    const numericId = parseInt(id, 10);
    
    try {
      await publicSubmissionService.approve(numericId);
      
      // Add to readings
      if (submission) {
        await readingService.create({
          site_id: submission.siteId,
          level: submission.detectedLevel,
          status: submission.detectedLevel > 200 ? 'critical' : 
                  submission.detectedLevel > 60 ? 'warning' : 'normal',
          source: 'public',
          submitter_name: submission.submitter,
          recorded_at: new Date().toISOString(),
        });
        
        // Log activity
        if (user) {
          await activityLogger.logApprove('public_submissions', id, user, {
            submitter: submission.submitter,
            site: submission.siteName,
            level: submission.detectedLevel
          });
        }
      }
      
      await Promise.all([refreshSubmissions(), refreshReadings()]);
    } catch (error) {
      console.error('Failed to approve public submission:', error);
    }
  };

  const rejectSubmission = async (id: string, user?: { id: string; name: string; role: string }) => {
    const submission = submissions.find(s => s.id === id);
    const numericId = parseInt(id, 10);
    
    try {
      await publicSubmissionService.reject(numericId);
      
      // Log activity
      if (user && submission) {
        await activityLogger.logReject('public_submissions', id, user, {
          submitter: submission.submitter,
          site: submission.siteName,
          reason: 'Rejected by reviewer'
        });
      }
      
      await refreshSubmissions();
    } catch (error) {
      console.error('Failed to reject public submission:', error);
    }
  };

  return (
    <SubmissionsContext.Provider value={{ 
      submissions, 
      recentReadings, 
      approveSubmission, 
      rejectSubmission,
      refreshSubmissions,
      refreshReadings,
      isLoading
    }}>
      {children}
    </SubmissionsContext.Provider>
  );
}

export function useSubmissions() {
  const context = useContext(SubmissionsContext);
  if (context === undefined) {
    throw new Error('useSubmissions must be used within a SubmissionsProvider');
  }
  return context;
}
