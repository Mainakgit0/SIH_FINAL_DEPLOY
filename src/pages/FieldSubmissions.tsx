import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, Eye, MapPin, Calendar, User, Camera, FileX } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface FieldSubmission {
  id: string;
  site_name: string;
  site_id: string;
  submitted_by: string;
  person_id: string;
  submitted_at: string;
  latitude: number;
  longitude: number;
  water_level: number;
  photo_url?: string;
  notes?: string;
}

export default function FieldSubmissions() {
  const [submissions, setSubmissions] = useState<FieldSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState<FieldSubmission | null>(null);

  useEffect(() => {
    fetchSubmissions();
    
    // Set up real-time subscription for submissions table (field personnel)
    const channel = supabase
      .channel('submissions_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'submissions' },
        (payload) => {
          console.log('Field submission change:', payload);
          fetchSubmissions(); // Refresh data on any change
        }
      )
      .subscribe();

    // Also poll every 30 seconds as backup
    const interval = setInterval(fetchSubmissions, 30000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  const fetchSubmissions = async () => {
    try {
      // Fetch field personnel submissions from submissions table
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Map database fields to component interface
      const mapped: FieldSubmission[] = (data || []).map((s, idx) => ({
        id: s.id || `FS${String(idx + 1).padStart(3, '0')}`,
        site_name: s.site_name || 'Unknown Site',
        site_id: s.site_id || '',
        submitted_by: s.submitter_name || s.submitted_by || 'Unknown',
        person_id: s.person_id || '',
        submitted_at: s.submitted_at || s.created_at,
        latitude: s.latitude || 0,
        longitude: s.longitude || 0,
        water_level: s.water_level || s.detected_level || 0,
        photo_url: s.photo_url,
        notes: s.notes,
      }));
      
      setSubmissions(mapped);
    } catch (error) {
      console.log("No field submissions found or table doesn't exist:", error);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubmissions = submissions.filter((submission) => {
    return (
      submission.site_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.submitted_by.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Field Personnel Submissions</h1>
          <p className="text-muted-foreground">
            Data uploaded by field personnel via mobile app
          </p>
        </div>

        {/* Stats Card */}
        <Card className="w-fit">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{submissions.length}</div>
            <p className="text-sm text-muted-foreground">Total Submissions</p>
          </CardContent>
        </Card>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by site, personnel, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading submissions...</div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="text-center py-12">
                <FileX className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Submissions Yet</h3>
                <p className="text-muted-foreground text-sm">
                  Submissions from allocated field personnel will appear here once they submit data via the mobile app.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Site</TableHead>
                    <TableHead>Submitted By</TableHead>
                    <TableHead>Date/Time</TableHead>
                    <TableHead>Water Level</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-mono text-sm">{submission.id}</TableCell>
                      <TableCell>{submission.site_name}</TableCell>
                      <TableCell>
                        <div>
                          <p>{submission.submitted_by}</p>
                          <p className="text-xs text-muted-foreground">{submission.person_id}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(submission.submitted_at)}</TableCell>
                      <TableCell>{submission.water_level} m</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedSubmission(submission)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Detail Dialog */}
        <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Submission Details - {selectedSubmission?.id}</DialogTitle>
            </DialogHeader>
            {selectedSubmission && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{selectedSubmission.site_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedSubmission.submitted_by}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{formatDate(selectedSubmission.submitted_at)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Coordinates</p>
                    <p className="font-mono text-sm">
                      {selectedSubmission.latitude.toFixed(4)}, {selectedSubmission.longitude.toFixed(4)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Water Level</p>
                    <p className="font-medium">{selectedSubmission.water_level} m</p>
                  </div>
                </div>

                {selectedSubmission.notes && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm bg-muted/50 p-3 rounded-lg">{selectedSubmission.notes}</p>
                  </div>
                )}

                {selectedSubmission.photo_url && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-1">
                      <Camera className="h-4 w-4" /> Attached Photo
                    </p>
                    <img
                      src={selectedSubmission.photo_url}
                      alt="Submission photo"
                      className="rounded-lg border bg-muted max-h-48 object-cover"
                    />
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
