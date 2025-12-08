import { useState } from "react";
import { Camera, MapPin, Clock, CheckCircle, XCircle, Eye, AlertTriangle, User } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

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
  notes?: string;
}

const mockSubmissions: Submission[] = [
  { id: "SUB-001", submitter: "Rajesh Kumar", phone: "+91 98765 43210", siteId: "DEL-001", siteName: "Delhi Railway Bridge", timestamp: "10 min ago", detectedLevel: 207.2, reportedLevel: 207.35, locationMatch: true, status: "pending", hasPhoto: true },
  { id: "SUB-002", submitter: "Priya Sharma", phone: "+91 98765 43211", siteId: "VAR-001", siteName: "Varanasi Ghat", timestamp: "25 min ago", detectedLevel: 65.1, reportedLevel: 65.23, locationMatch: true, status: "pending", hasPhoto: true },
  { id: "SUB-003", submitter: "Amit Patel", phone: "+91 98765 43212", siteId: "GUW-001", siteName: "Guwahati", timestamp: "45 min ago", detectedLevel: 48.5, locationMatch: false, distance: 250, status: "pending", hasPhoto: true, notes: "GPS location differs from registered site" },
  { id: "SUB-004", submitter: "Sunita Devi", phone: "+91 98765 43213", siteId: "CUT-001", siteName: "Cuttack Bridge", timestamp: "1 hour ago", detectedLevel: 27.6, reportedLevel: 27.81, locationMatch: true, status: "pending", hasPhoto: true },
  { id: "SUB-005", submitter: "Mohammed Ali", phone: "+91 98765 43214", siteId: "BHR-001", siteName: "Bharuch Dam", timestamp: "1.5 hours ago", detectedLevel: 12.7, reportedLevel: 12.84, locationMatch: true, status: "approved", hasPhoto: true },
  { id: "SUB-006", submitter: "Lakshmi Narayanan", phone: "+91 98765 43215", siteId: "TRC-001", siteName: "Trichy Weir", timestamp: "2 hours ago", detectedLevel: 28.2, locationMatch: true, status: "approved", hasPhoto: true },
  { id: "SUB-007", submitter: "Unknown", phone: "+91 00000 00000", siteId: "N/A", siteName: "Unknown Location", timestamp: "3 hours ago", detectedLevel: 15.3, locationMatch: false, distance: 5000, status: "rejected", hasPhoto: false, notes: "Unable to match location to any registered site" },
];

export default function Submissions() {
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  const getFilteredSubmissions = (status: string) => {
    if (status === "all") return mockSubmissions;
    return mockSubmissions.filter(s => s.status === status);
  };

  const renderSubmissionCard = (submission: Submission, index: number) => (
    <div
      key={submission.id}
      className={cn(
        "data-card p-4 hover:shadow-card-hover transition-all animate-fade-in",
        submission.status === "pending" && !submission.locationMatch && "border-l-4 border-l-status-warning"
      )}
      style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
    >
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        {/* Photo Preview */}
        <div className="w-full lg:w-32 h-24 lg:h-20 bg-surface-sunken rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
          {submission.hasPhoto ? (
            <div className="w-full h-full bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center">
              <Camera className="w-8 h-8 text-accent/50" />
            </div>
          ) : (
            <div className="text-center">
              <Camera className="w-6 h-6 text-muted-foreground/50 mx-auto" />
              <span className="text-xs text-muted-foreground">No photo</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold">{submission.siteName}</h3>
                {!submission.locationMatch && (
                  <Badge variant="outline" className="text-status-warning border-status-warning gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    GPS Mismatch
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {submission.submitter}
                </span>
                <span className="font-mono text-xs">{submission.siteId}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={cn(
                "status-badge",
                submission.status === "pending" ? "status-warning" :
                submission.status === "approved" ? "status-normal" : "status-critical"
              )}>
                {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                {submission.timestamp}
              </span>
            </div>
          </div>

          {/* Data Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-3 p-3 bg-muted/50 rounded-lg">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Detected Level</p>
              <p className="font-mono font-medium">{submission.detectedLevel}m</p>
            </div>
            {submission.reportedLevel && (
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Sensor Reading</p>
                <p className="font-mono font-medium">{submission.reportedLevel}m</p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Location</p>
              <p className={cn(
                "text-sm font-medium",
                submission.locationMatch ? "text-status-normal" : "text-status-warning"
              )}>
                {submission.locationMatch ? "Verified" : `${submission.distance}m off`}
              </p>
            </div>
            {submission.notes && (
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                <p className="text-sm">{submission.notes}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          {submission.status === "pending" && (
            <div className="flex items-center gap-2 mt-3">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => setSelectedSubmission(submission)}>
                    <Eye className="w-3 h-3" />
                    Review
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Review Submission</DialogTitle>
                    <DialogDescription>
                      Verify the submitted photo and data accuracy
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="aspect-video bg-surface-sunken rounded-lg flex items-center justify-center">
                      <Camera className="w-12 h-12 text-muted-foreground/50" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Submitter</p>
                        <p className="font-medium">{submission.submitter}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Contact</p>
                        <p className="font-mono text-sm">{submission.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Detected Level</p>
                        <p className="font-mono font-medium">{submission.detectedLevel}m</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Location Match</p>
                        <p className={cn(
                          "font-medium",
                          submission.locationMatch ? "text-status-normal" : "text-status-warning"
                        )}>
                          {submission.locationMatch ? "Verified" : `${submission.distance}m off`}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4 border-t">
                      <Button variant="outline" className="gap-2">
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                      <Button className="gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Button variant="default" size="sm" className="gap-1">
                <CheckCircle className="w-3 h-3" />
                Approve
              </Button>
              <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                <XCircle className="w-3 h-3" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Public Submissions</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Review and verify crowd-sourced water level reports
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-status-warning/10 text-status-warning text-sm font-medium">
              {mockSubmissions.filter(s => s.status === "pending").length} Pending Review
            </span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              All
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">{mockSubmissions.length}</span>
            </TabsTrigger>
            <TabsTrigger value="pending" className="gap-2">
              Pending
              <span className="text-xs px-1.5 py-0.5 rounded bg-status-warning/20 text-status-warning">
                {mockSubmissions.filter(s => s.status === "pending").length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-2">
              Approved
              <span className="text-xs px-1.5 py-0.5 rounded bg-status-normal/20 text-status-normal">
                {mockSubmissions.filter(s => s.status === "approved").length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="gap-2">
              Rejected
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">
                {mockSubmissions.filter(s => s.status === "rejected").length}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-3">
            {getFilteredSubmissions("all").map((sub, index) => renderSubmissionCard(sub, index))}
          </TabsContent>
          <TabsContent value="pending" className="space-y-3">
            {getFilteredSubmissions("pending").map((sub, index) => renderSubmissionCard(sub, index))}
          </TabsContent>
          <TabsContent value="approved" className="space-y-3">
            {getFilteredSubmissions("approved").map((sub, index) => renderSubmissionCard(sub, index))}
          </TabsContent>
          <TabsContent value="rejected" className="space-y-3">
            {getFilteredSubmissions("rejected").map((sub, index) => renderSubmissionCard(sub, index))}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
