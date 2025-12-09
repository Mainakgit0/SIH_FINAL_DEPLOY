import { useState } from "react";
import { Camera, Clock, CheckCircle, XCircle, Eye, AlertTriangle, User, X } from "lucide-react";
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
import { useSubmissions } from "@/contexts/SubmissionsContext";
import { useAuth } from "@/contexts/AuthContext";

export default function Submissions() {
  const { submissions, approveSubmission, rejectSubmission } = useSubmissions();
  const { user } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<{ url: string; title: string } | null>(null);

  const getFilteredSubmissions = (status: string) => {
    if (status === "all") return submissions;
    return submissions.filter(s => s.status === status);
  };

  const handleApprove = (id: string) => {
    const userInfo = user ? { id: user.id, name: user.name, role: user.role } : undefined;
    approveSubmission(id, userInfo);
    setDialogOpen(false);
  };

  const handleReject = (id: string) => {
    const userInfo = user ? { id: user.id, name: user.name, role: user.role } : undefined;
    rejectSubmission(id, userInfo);
    setDialogOpen(false);
  };

  const renderSubmissionCard = (submission: typeof submissions[0], index: number) => (
    <div
      key={submission.id}
      className={cn(
        "data-card p-4 hover:shadow-card-hover transition-all animate-fade-in",
        submission.status === "pending" && !submission.locationMatch && "border-l-4 border-l-status-warning"
      )}
      style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
    >
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        {/* Photo Preview - Clickable */}
        <div 
          className={cn(
            "w-full lg:w-32 h-24 lg:h-20 bg-surface-sunken rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden",
            submission.hasPhoto && submission.photoUrl && "cursor-pointer hover:opacity-80 transition-opacity"
          )}
          onClick={() => {
            if (submission.hasPhoto && submission.photoUrl) {
              setPhotoPreview({ url: submission.photoUrl, title: submission.siteName });
            }
          }}
        >
          {submission.hasPhoto && submission.photoUrl ? (
            <img 
              src={submission.photoUrl} 
              alt={submission.siteName}
              className="w-full h-full object-cover"
            />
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
                {submission.siteId && <span className="font-mono text-xs">Site #{submission.siteId}</span>}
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
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1">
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
                    <div className="aspect-video bg-surface-sunken rounded-lg flex items-center justify-center overflow-hidden">
                      {submission.photoUrl ? (
                        <img 
                          src={submission.photoUrl} 
                          alt={submission.siteName}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Camera className="w-12 h-12 text-muted-foreground/50" />
                      )}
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
                      <Button variant="outline" className="gap-2" onClick={() => handleReject(submission.id)}>
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                      <Button className="gap-2" onClick={() => handleApprove(submission.id)}>
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Button variant="default" size="sm" className="gap-1" onClick={() => handleApprove(submission.id)}>
                <CheckCircle className="w-3 h-3" />
                Approve
              </Button>
              <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" onClick={() => handleReject(submission.id)}>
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
              {submissions.filter(s => s.status === "pending").length} Pending Review
            </span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              All
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">{submissions.length}</span>
            </TabsTrigger>
            <TabsTrigger value="pending" className="gap-2">
              Pending
              <span className="text-xs px-1.5 py-0.5 rounded bg-status-warning/20 text-status-warning">
                {submissions.filter(s => s.status === "pending").length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-2">
              Approved
              <span className="text-xs px-1.5 py-0.5 rounded bg-status-normal/20 text-status-normal">
                {submissions.filter(s => s.status === "approved").length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="gap-2">
              Rejected
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">
                {submissions.filter(s => s.status === "rejected").length}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-3">
            {getFilteredSubmissions("all").length === 0 ? (
              <div className="data-card p-8 text-center">
                <Camera className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Submissions Yet</h3>
                <p className="text-muted-foreground text-sm">Public submissions will appear here once users submit water level reports.</p>
              </div>
            ) : (
              getFilteredSubmissions("all").map((sub, index) => renderSubmissionCard(sub, index))
            )}
          </TabsContent>
          <TabsContent value="pending" className="space-y-3">
            {getFilteredSubmissions("pending").length === 0 ? (
              <div className="data-card p-8 text-center">
                <CheckCircle className="w-12 h-12 mx-auto text-status-normal/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Pending Submissions</h3>
                <p className="text-muted-foreground text-sm">All submissions have been reviewed.</p>
              </div>
            ) : (
              getFilteredSubmissions("pending").map((sub, index) => renderSubmissionCard(sub, index))
            )}
          </TabsContent>
          <TabsContent value="approved" className="space-y-3">
            {getFilteredSubmissions("approved").length === 0 ? (
              <div className="data-card p-8 text-center">
                <CheckCircle className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Approved Submissions</h3>
                <p className="text-muted-foreground text-sm">Approved submissions will appear here.</p>
              </div>
            ) : (
              getFilteredSubmissions("approved").map((sub, index) => renderSubmissionCard(sub, index))
            )}
          </TabsContent>
          <TabsContent value="rejected" className="space-y-3">
            {getFilteredSubmissions("rejected").length === 0 ? (
              <div className="data-card p-8 text-center">
                <XCircle className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Rejected Submissions</h3>
                <p className="text-muted-foreground text-sm">Rejected submissions will appear here.</p>
              </div>
            ) : (
              getFilteredSubmissions("rejected").map((sub, index) => renderSubmissionCard(sub, index))
            )}
          </TabsContent>
        </Tabs>

        {/* Photo Preview Dialog */}
        <Dialog open={!!photoPreview} onOpenChange={() => setPhotoPreview(null)}>
          <DialogContent className="max-w-4xl p-0 overflow-hidden">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full"
                onClick={() => setPhotoPreview(null)}
              >
                <X className="w-5 h-5" />
              </Button>
              {photoPreview && (
                <img
                  src={photoPreview.url}
                  alt={photoPreview.title}
                  className="w-full h-auto max-h-[80vh] object-contain bg-black"
                />
              )}
            </div>
            {photoPreview && (
              <div className="p-4 bg-card">
                <p className="text-sm text-muted-foreground">{photoPreview.title}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
