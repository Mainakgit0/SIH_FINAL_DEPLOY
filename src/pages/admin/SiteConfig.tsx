import { useState, useEffect } from "react";
import { Search, Plus, MoreVertical, Edit, Trash2, Settings, Save } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LocationPicker } from "@/components/LocationPicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { siteService } from "@/lib/database";
import { activityLogger } from "@/lib/activityLogger";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface SiteConfig {
  id: string;
  name: string;
  river: string;
  state: string;
  district: string;
  lat: number;
  lng: number;
  warningLevel: number;
  dangerLevel: number;
  status: "active" | "maintenance" | "offline";
}

const fallbackSites: SiteConfig[] = [
  { id: "DEL-001", name: "Delhi Railway Bridge", river: "Yamuna", state: "Delhi", district: "Central Delhi", lat: 28.6566, lng: 77.2215, warningLevel: 204.5, dangerLevel: 206.0, status: "active" },
  { id: "VAR-001", name: "Varanasi", river: "Ganga", state: "Uttar Pradesh", district: "Varanasi", lat: 25.3176, lng: 82.9739, warningLevel: 65.0, dangerLevel: 67.0, status: "active" },
  { id: "GUW-001", name: "Guwahati", river: "Brahmaputra", state: "Assam", district: "Kamrup", lat: 26.1445, lng: 91.7362, warningLevel: 52.0, dangerLevel: 55.0, status: "maintenance" },
  { id: "CUT-001", name: "Cuttack", river: "Mahanadi", state: "Odisha", district: "Cuttack", lat: 20.4625, lng: 85.8830, warningLevel: 25.5, dangerLevel: 26.95, status: "active" },
  { id: "VIJ-001", name: "Vijayawada", river: "Krishna", state: "Andhra Pradesh", district: "Krishna", lat: 16.5062, lng: 80.6480, warningLevel: 17.0, dangerLevel: 20.0, status: "offline" },
];

export default function SiteConfig() {
  const { user } = useAuth();
  const [sites, setSites] = useState<SiteConfig[]>(fallbackSites);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [useDatabase, setUseDatabase] = useState(true);
  const [newSite, setNewSite] = useState({
    id: "", name: "", river: "", state: "", district: "",
    lat: "", lng: "", warningLevel: "", dangerLevel: ""
  });

  const loadSites = async () => {
    try {
      const dbSites = await siteService.getAll();
      if (dbSites.length > 0) {
        const mapped: SiteConfig[] = dbSites.map(s => ({
          id: s.site_id,
          name: s.name,
          river: s.river,
          state: s.state,
          district: s.district,
          lat: s.lat,
          lng: s.lng,
          warningLevel: s.warning_level,
          dangerLevel: s.danger_level,
          status: s.status as SiteConfig["status"],
        }));
        setSites(mapped);
      }
    } catch (error) {
      console.log('Using fallback sites:', error);
      setUseDatabase(false);
    }
  };

  useEffect(() => {
    loadSites();
  }, []);

  const handleCreateSite = async () => {
    if (!newSite.id || !newSite.name || !newSite.river) {
      alert("Please fill in required fields");
      return;
    }

    try {
      if (useDatabase) {
        await siteService.create({
          site_id: newSite.id,
          name: newSite.name,
          river: newSite.river,
          district: newSite.district || 'Unknown',
          state: newSite.state || 'Unknown',
          lat: parseFloat(newSite.lat) || 0,
          lng: parseFloat(newSite.lng) || 0,
          warning_level: parseFloat(newSite.warningLevel) || 0,
          danger_level: parseFloat(newSite.dangerLevel) || 0,
          status: 'active',
        });
        
        // Log site creation
        if (user) {
          await activityLogger.logCreate('sites', newSite.id, {
            id: user.id,
            name: user.name,
            role: user.role
          }, {
            site_name: newSite.name,
            river: newSite.river,
            state: newSite.state,
            district: newSite.district
          });
        }
        
        await loadSites();
      } else {
        const site: SiteConfig = {
          id: newSite.id,
          name: newSite.name,
          river: newSite.river,
          state: newSite.state,
          district: newSite.district,
          lat: parseFloat(newSite.lat) || 0,
          lng: parseFloat(newSite.lng) || 0,
          warningLevel: parseFloat(newSite.warningLevel) || 0,
          dangerLevel: parseFloat(newSite.dangerLevel) || 0,
          status: "active",
        };
        setSites([...sites, site]);
      }
      
      setIsDialogOpen(false);
      setNewSite({ id: "", name: "", river: "", state: "", district: "", lat: "", lng: "", warningLevel: "", dangerLevel: "" });
    } catch (error) {
      console.error('Failed to create site:', error);
      alert('Failed to create site');
    }
  };

  const handleDeleteSite = async (siteId: string) => {
    if (!confirm('Are you sure you want to delete this site?')) return;
    
    const siteToDelete = sites.find(s => s.id === siteId);
    
    try {
      if (useDatabase) {
        await siteService.delete(siteId);
        
        // Log site deletion
        if (user && siteToDelete) {
          await activityLogger.logDelete('sites', siteId, {
            id: user.id,
            name: user.name,
            role: user.role
          }, {
            site_name: siteToDelete.name,
            river: siteToDelete.river
          });
        }
        
        await loadSites();
      } else {
        setSites(sites.filter(s => s.id !== siteId));
      }
    } catch (error) {
      console.error('Failed to delete site:', error);
      setSites(sites.filter(s => s.id !== siteId));
    }
  };

  const filteredSites = sites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || site.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Site Configuration</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage monitoring station settings and thresholds
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Site
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Monitoring Site</DialogTitle>
                <DialogDescription>
                  Configure a new water level monitoring station
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="basic" className="mt-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="location">Location</TabsTrigger>
                  <TabsTrigger value="thresholds">Thresholds</TabsTrigger>
                </TabsList>
                <TabsContent value="basic" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Site ID</Label>
                      <Input 
                        placeholder="e.g., DEL-002" 
                        value={newSite.id}
                        onChange={(e) => setNewSite({ ...newSite, id: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Site Name</Label>
                      <Input 
                        placeholder="e.g., Old Delhi Bridge" 
                        value={newSite.name}
                        onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>River</Label>
                      <Input 
                        placeholder="e.g., Yamuna" 
                        value={newSite.river}
                        onChange={(e) => setNewSite({ ...newSite, river: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>State</Label>
                      <Input 
                        placeholder="e.g., Delhi" 
                        value={newSite.state}
                        onChange={(e) => setNewSite({ ...newSite, state: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>District</Label>
                    <Input 
                      placeholder="Enter district name" 
                      value={newSite.district}
                      onChange={(e) => setNewSite({ ...newSite, district: e.target.value })}
                    />
                  </div>
                </TabsContent>
                <TabsContent value="location" className="mt-4">
                  <LocationPicker
                    lat={newSite.lat}
                    lng={newSite.lng}
                    onLatChange={(lat) => setNewSite({ ...newSite, lat })}
                    onLngChange={(lng) => setNewSite({ ...newSite, lng })}
                  />
                </TabsContent>
                <TabsContent value="thresholds" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Warning Level (m)</Label>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="e.g., 204.5" 
                        value={newSite.warningLevel}
                        onChange={(e) => setNewSite({ ...newSite, warningLevel: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Danger Level (m)</Label>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="e.g., 206.0" 
                        value={newSite.dangerLevel}
                        onChange={(e) => setNewSite({ ...newSite, dangerLevel: e.target.value })}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button className="gap-2" onClick={handleCreateSite}>
                  <Save className="w-4 h-4" />
                  Save Site
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="data-card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by site name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sites Table */}
        <div className="data-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Location</th>
                  <th>Coordinates</th>
                  <th>Thresholds (m)</th>
                  <th className="text-center">Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSites.map((site, index) => (
                  <tr
                    key={site.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms`, opacity: 0 }}
                  >
                    <td>
                      <div>
                        <p className="font-medium">{site.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{site.id}</p>
                      </div>
                    </td>
                    <td>
                      <div className="text-sm">
                        <p>{site.river}</p>
                        <p className="text-xs text-muted-foreground">{site.district}</p>
                      </div>
                    </td>
                    <td className="font-mono text-xs">
                      {site.lat.toFixed(4)}°N<br />
                      {site.lng.toFixed(4)}°E
                    </td>
                    <td>
                      <div className="text-sm space-y-1">
                        <p><span className="text-status-warning">⚠</span> {site.warningLevel}</p>
                        <p><span className="text-status-critical">🔴</span> {site.dangerLevel}</p>
                      </div>
                    </td>
                    <td className="text-center">
                      <span className={cn(
                        "status-badge",
                        site.status === "active" ? "status-normal" :
                        site.status === "maintenance" ? "status-warning" : "status-offline"
                      )}>
                        {site.status.charAt(0).toUpperCase() + site.status.slice(1)}
                      </span>
                    </td>
                    <td className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2">
                            <Edit className="w-4 h-4" />
                            Edit Configuration
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <Settings className="w-4 h-4" />
                            Sensor Settings
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="gap-2 text-destructive"
                            onClick={() => handleDeleteSite(site.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete Site
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
