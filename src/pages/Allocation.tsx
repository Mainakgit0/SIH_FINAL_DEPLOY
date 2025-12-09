import { useState, useEffect } from "react";
import { MapPin, User, Camera, Plus, Trash2, CheckCircle, Clock } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { allocationService, siteService } from "@/lib/database";
import { activityLogger } from "@/lib/activityLogger";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface Allocation {
  id: string;
  personName: string;
  phone: string;
  siteName: string;
  siteId: string;
  assignedDate: string;
  dueDate: string;
  status: "pending" | "completed" | "overdue";
  notes?: string;
}

interface Site {
  id: string;
  name: string;
}

interface FieldPerson {
  id: string;
  name: string;
  phone: string;
}

const fallbackFieldPersonnel: FieldPerson[] = [
  { id: "FP001", name: "Sunita Devi", phone: "9876543210" },
  { id: "FP002", name: "Rajesh Kumar", phone: "9876543211" },
  { id: "FP003", name: "Meera Sharma", phone: "9876543212" },
];

const fallbackSites: Site[] = [
  { id: "DEL-001", name: "Delhi Railway Bridge" },
  { id: "VAR-001", name: "Varanasi Ghat" },
  { id: "GUW-001", name: "Guwahati" },
  { id: "CUT-001", name: "Cuttack Bridge" },
  { id: "BHR-001", name: "Bharuch Dam" },
  { id: "TRC-001", name: "Trichy Weir" },
  { id: "NAS-001", name: "Godavari at Nasik" },
  { id: "LUD-001", name: "Sutlej at Ludhiana" },
];

const fallbackAllocations: Allocation[] = [
  { id: "A-001", personName: "Rajesh Kumar", phone: "+91 98765 43210", siteName: "Delhi Railway Bridge", siteId: "DEL-001", assignedDate: "2024-12-08", dueDate: "2024-12-10", status: "pending" },
  { id: "A-002", personName: "Priya Sharma", phone: "+91 98765 43211", siteName: "Varanasi Ghat", siteId: "VAR-001", assignedDate: "2024-12-07", dueDate: "2024-12-09", status: "completed" },
  { id: "A-003", personName: "Amit Patel", phone: "+91 98765 43212", siteName: "Guwahati", siteId: "GUW-001", assignedDate: "2024-12-05", dueDate: "2024-12-07", status: "overdue", notes: "Awaiting response" },
  { id: "A-004", personName: "Sunita Devi", phone: "+91 98765 43213", siteName: "Cuttack Bridge", siteId: "CUT-001", assignedDate: "2024-12-08", dueDate: "2024-12-11", status: "pending" },
];

export default function Allocation() {
  const { user } = useAuth();
  const [allocations, setAllocations] = useState<Allocation[]>(fallbackAllocations);
  const [sites, setSites] = useState<Site[]>(fallbackSites);
  const [fieldPersonnel, setFieldPersonnel] = useState<FieldPerson[]>(fallbackFieldPersonnel);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [useDatabase, setUseDatabase] = useState(true);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    personId: "",
    siteId: "",
    dueDate: "",
    notes: "",
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load field personnel
      const { data: fpData } = await supabase
        .from("users")
        .select("*")
        .eq("role", "field_personnel")
        .order("name");
      
      if (fpData && fpData.length > 0) {
        setFieldPersonnel(fpData.map(fp => ({
          id: fp.username, // FP ID stored as username
          name: fp.name,
          phone: fp.phone || "",
        })));
      }
      
      // Load sites
      const dbSites = await siteService.getAll();
      if (dbSites.length > 0) {
        setSites(dbSites.map(s => ({ id: s.site_id, name: s.name })));
      }
      
      // Load allocations
      const dbAllocations = await allocationService.getAll();
      const siteMap = new Map(dbSites.map(s => [s.site_id, s.name]));
      
      setAllocations(dbAllocations.map(a => ({
        id: a.id,
        personName: a.person_name,
        phone: a.phone,
        siteName: siteMap.get(a.site_id) || a.site_id,
        siteId: a.site_id,
        assignedDate: a.assigned_date,
        dueDate: a.due_date,
        status: a.status,
        notes: a.notes || undefined,
      })));
    } catch (error) {
      console.log('Failed to load from database, using fallback:', error);
      setUseDatabase(false);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    
    // Set up real-time subscription for allocations
    const allocationsChannel = supabase
      .channel('allocations_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'allocations' },
        (payload) => {
          console.log('Allocation change:', payload);
          loadData(); // Refresh data on any change
        }
      )
      .subscribe();

    // Set up real-time subscription for users (field personnel)
    const usersChannel = supabase
      .channel('users_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          console.log('Users change:', payload);
          loadData(); // Refresh data on any change
        }
      )
      .subscribe();

    // Also poll every 30 seconds as backup
    const interval = setInterval(loadData, 30000);

    return () => {
      supabase.removeChannel(allocationsChannel);
      supabase.removeChannel(usersChannel);
      clearInterval(interval);
    };
  }, []);

  const handleCreateAllocation = async () => {
    setFormError("");
    
    if (!formData.personId || !formData.siteId || !formData.dueDate) {
      setFormError("Please fill all required fields");
      return;
    }

    // Verify person exists
    const person = fieldPersonnel.find(p => p.id === formData.personId);
    if (!person) {
      setFormError("Person not verified. Please select a valid field personnel.");
      return;
    }

    const site = sites.find(s => s.id === formData.siteId);
    if (!site) {
      setFormError("Site not found. Please select a valid site.");
      return;
    }
    
    try {
      if (useDatabase) {
        const created = await allocationService.create({
          person_name: person.name,
          phone: person.phone,
          site_id: formData.siteId,
          assigned_by: user?.id || '',
          assigned_date: new Date().toISOString().split("T")[0],
          due_date: formData.dueDate,
          status: 'pending',
          notes: formData.notes || undefined,
        });
        
        // Log activity
        if (user) {
          await activityLogger.logCreate('allocations', created.id, 
            { id: user.id, name: user.name, role: user.role },
            { person: person.name, site: site.name, dueDate: formData.dueDate }
          );
        }
        
        await loadData();
      } else {
        const newAllocation: Allocation = {
          id: `A-${Date.now()}`,
          personName: person.name,
          phone: person.phone,
          siteName: site.name,
          siteId: formData.siteId,
          assignedDate: new Date().toISOString().split("T")[0],
          dueDate: formData.dueDate,
          status: "pending",
          notes: formData.notes || undefined,
        };
        setAllocations(prev => [newAllocation, ...prev]);
      }
    } catch (error) {
      console.error('Failed to create allocation:', error);
      // Fallback to local state
      const newAllocation: Allocation = {
        id: `A-${Date.now()}`,
        personName: person.name,
        phone: person.phone,
        siteName: site.name,
        siteId: formData.siteId,
        assignedDate: new Date().toISOString().split("T")[0],
        dueDate: formData.dueDate,
        status: "pending",
        notes: formData.notes || undefined,
      };
      setAllocations(prev => [newAllocation, ...prev]);
    }

    setFormData({ personId: "", siteId: "", dueDate: "", notes: "" });
    setDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    const allocation = allocations.find(a => a.id === id);
    
    try {
      if (useDatabase) {
        await allocationService.delete(id);
        
        // Log activity
        if (user && allocation) {
          await activityLogger.logDelete('allocations', id,
            { id: user.id, name: user.name, role: user.role },
            { person: allocation.personName, site: allocation.siteName }
          );
        }
        
        await loadData();
      } else {
        setAllocations(prev => prev.filter(a => a.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete allocation:', error);
      setAllocations(prev => prev.filter(a => a.id !== id));
    }
  };

  const getStatusBadge = (status: Allocation["status"]) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Completed</Badge>;
      case "overdue":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Overdue</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Pending</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Field Allocation</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Assign field personnel to monitoring sites for photo submissions
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                New Allocation
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Allocation</DialogTitle>
                <DialogDescription>
                  Assign a person to visit a site and capture photos
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {formError}
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Field Personnel *</label>
                  <Select 
                    value={formData.personId} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, personId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select field personnel" />
                    </SelectTrigger>
                    <SelectContent>
                      {fieldPersonnel.length === 0 ? (
                        <SelectItem value="none" disabled>No field personnel found</SelectItem>
                      ) : (
                        fieldPersonnel.map(person => (
                          <SelectItem key={person.id} value={person.id}>
                            {person.name} ({person.id}) - {person.phone}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Only verified field personnel can be assigned</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Site to Visit *</label>
                  <Select value={formData.siteId} onValueChange={(value) => setFormData(prev => ({ ...prev, siteId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a site" />
                    </SelectTrigger>
                    <SelectContent>
                      {sites.map(site => (
                        <SelectItem key={site.id} value={site.id}>
                          {site.name} ({site.id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Due Date *</label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <Input
                    placeholder="Any special instructions..."
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => { setDialogOpen(false); setFormError(""); }}>Cancel</Button>
                  <Button onClick={handleCreateAllocation}>Create Allocation</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="data-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{allocations.filter(a => a.status === "pending").length}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </div>
          <div className="data-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{allocations.filter(a => a.status === "completed").length}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </div>
          <div className="data-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <Camera className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{allocations.filter(a => a.status === "overdue").length}</p>
                <p className="text-sm text-muted-foreground">Overdue</p>
              </div>
            </div>
          </div>
        </div>

        {/* Allocations List */}
        <div className="data-card overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="font-semibold">All Allocations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Site</th>
                  <th>Assigned</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((allocation, index) => (
                  <tr
                    key={allocation.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
                  >
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{allocation.personName}</p>
                          <p className="text-xs text-muted-foreground">{allocation.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{allocation.siteName}</p>
                          <p className="text-xs text-muted-foreground font-mono">{allocation.siteId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{allocation.assignedDate}</td>
                    <td className="text-sm">{allocation.dueDate}</td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(allocation.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
