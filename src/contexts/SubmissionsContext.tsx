import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { submissionService, readingService, siteService } from '@/lib/database';
import { activityLogger } from '@/lib/activityLogger';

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

// Fallback data for when database is unavailable
const fallbackSubmissions: Submission[] = [
  { id: "SUB-001", submitter: "Rajesh Kumar", phone: "+91 98765 43210", siteId: "DEL-001", siteName: "Delhi Railway Bridge", timestamp: "10 min ago", detectedLevel: 207.2, reportedLevel: 207.35, locationMatch: true, status: "pending", hasPhoto: true, photoUrl: "/submissions/monitoring-2.svg" },
  { id: "SUB-002", submitter: "Priya Sharma", phone: "+91 98765 43211", siteId: "VAR-001", siteName: "Varanasi Ghat", timestamp: "25 min ago", detectedLevel: 65.1, reportedLevel: 65.23, locationMatch: true, status: "pending", hasPhoto: true, photoUrl: "/submissions/monitoring-1.svg" },
  { id: "SUB-003", submitter: "Amit Patel", phone: "+91 98765 43212", siteId: "GUW-001", siteName: "Guwahati", timestamp: "45 min ago", detectedLevel: 48.5, locationMatch: false, distance: 250, status: "pending", hasPhoto: true, photoUrl: "/submissions/monitoring-3.svg", notes: "GPS location differs from registered site" },
  { id: "SUB-004", submitter: "Sunita Devi", phone: "+91 98765 43213", siteId: "CUT-001", siteName: "Cuttack Bridge", timestamp: "1 hour ago", detectedLevel: 27.6, reportedLevel: 27.81, locationMatch: true, status: "pending", hasPhoto: true, photoUrl: "/submissions/monitoring-4.svg" },
  { id: "SUB-005", submitter: "Mohammed Ali", phone: "+91 98765 43214", siteId: "BHR-001", siteName: "Bharuch Dam", timestamp: "1.5 hours ago", detectedLevel: 12.7, reportedLevel: 12.84, locationMatch: true, status: "approved", hasPhoto: true, photoUrl: "/submissions/monitoring-5.svg" },
  { id: "SUB-006", submitter: "Lakshmi Narayanan", phone: "+91 98765 43215", siteId: "TRC-001", siteName: "Trichy Weir", timestamp: "2 hours ago", detectedLevel: 28.2, locationMatch: true, status: "approved", hasPhoto: true, photoUrl: "/submissions/monitoring-6.svg" },
];

const fallbackReadings: RecentReading[] = [
  { id: "R-001", siteId: "DEL-001", siteName: "Delhi Railway Bridge", level: 207.35, status: "critical", timestamp: "2 min ago", source: "sensor" },
  { id: "R-002", siteId: "VAR-001", siteName: "Varanasi", level: 65.23, status: "warning", timestamp: "3 min ago", source: "sensor" },
  { id: "R-003", siteId: "GUW-001", siteName: "Guwahati", level: 48.92, status: "normal", timestamp: "5 min ago", source: "sensor" },
];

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
  const [submissions, setSubmissions] = useState<Submission[]>(fallbackSubmissions);
  const [recentReadings, setRecentReadings] = useState<RecentReading[]>(fallbackReadings);
  const [isLoading, setIsLoading] = useState(true);
  const [useDatabase, setUseDatabase] = useState(true);

  const refreshSubmissions = async () => {
    if (!useDatabase) return;
    
    try {
      const dbSubmissions = await submissionService.getAll();
      const sites = await siteService.getAll();
      const siteMap = new Map(sites.map(s => [s.site_id, s.name]));
      
      const mapped: Submission[] = dbSubmissions.map(sub => ({
        id: sub.id,
        submitter: sub.submitter_name,
        phone: sub.phone,
        siteId: sub.site_id || '',
        siteName: siteMap.get(sub.site_id || '') || siteNames[sub.site_id || ''] || 'Unknown',
        timestamp: formatTimestamp(sub.created_at),
        detectedLevel: sub.detected_level,
        reportedLevel: sub.reported_level || undefined,
        locationMatch: sub.location_match,
        distance: sub.distance || undefined,
        status: sub.status,
        hasPhoto: sub.has_photo,
        photoUrl: sub.photo_url || undefined,
        notes: sub.notes || undefined,
      }));
      
      setSubmissions(mapped);
    } catch (error) {
      console.log('Failed to fetch submissions from database, using fallback:', error);
      setUseDatabase(false);
    }
  };

  const refreshReadings = async () => {
    if (!useDatabase) return;
    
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
      console.log('Failed to fetch readings from database, using fallback:', error);
      setUseDatabase(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([refreshSubmissions(), refreshReadings()]);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const approveSubmission = async (id: string, user?: { id: string; name: string; role: string }) => {
    const submission = submissions.find(s => s.id === id);
    
    try {
      if (useDatabase) {
        await submissionService.approve(id);
        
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
            await activityLogger.logApprove('submissions', id, user, {
              submitter: submission.submitter,
              site: submission.siteName,
              level: submission.detectedLevel
            });
          }
        }
        
        await Promise.all([refreshSubmissions(), refreshReadings()]);
      } else {
        // Fallback to local state
        setSubmissions(prev => 
          prev.map(sub => 
            sub.id === id ? { ...sub, status: "approved" as const } : sub
          )
        );

        const submission = submissions.find(s => s.id === id);
        if (submission) {
          const newReading: RecentReading = {
            id: `R-${Date.now()}`,
            siteId: submission.siteId,
            siteName: submission.siteName,
            level: submission.detectedLevel,
            status: submission.detectedLevel > 200 ? "critical" : 
                    submission.detectedLevel > 60 ? "warning" : "normal",
            timestamp: "Just now",
            source: "public",
            submitterName: submission.submitter,
          };
          setRecentReadings(prev => [newReading, ...prev].slice(0, 10));
        }
      }
    } catch (error) {
      console.error('Failed to approve submission:', error);
      // Fallback to local state update
      setSubmissions(prev => 
        prev.map(sub => 
          sub.id === id ? { ...sub, status: "approved" as const } : sub
        )
      );
    }
  };

  const rejectSubmission = async (id: string, user?: { id: string; name: string; role: string }) => {
    const submission = submissions.find(s => s.id === id);
    
    try {
      if (useDatabase) {
        await submissionService.reject(id);
        
        // Log activity
        if (user && submission) {
          await activityLogger.logReject('submissions', id, user, {
            submitter: submission.submitter,
            site: submission.siteName,
            reason: 'Rejected by reviewer'
          });
        }
        
        await refreshSubmissions();
      } else {
        setSubmissions(prev => 
          prev.map(sub => 
            sub.id === id ? { ...sub, status: "rejected" as const } : sub
          )
        );
      }
    } catch (error) {
      console.error('Failed to reject submission:', error);
      setSubmissions(prev => 
        prev.map(sub => 
          sub.id === id ? { ...sub, status: "rejected" as const } : sub
        )
      );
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
