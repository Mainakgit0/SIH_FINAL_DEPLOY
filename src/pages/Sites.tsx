import { useState, useEffect } from "react";
import { Search, Filter, Download, MapPin, Activity, MoreVertical } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { siteService, readingService } from "@/lib/database";

interface Site {
  id: string;
  name: string;
  river: string;
  state: string;
  status: "normal" | "warning" | "critical" | "offline";
  level: number;
  dangerLevel: number;
  warningLevel: number;
  lastUpdate: string;
  operator: string;
}

const mockSites: Site[] = [
  { id: "DEL-001", name: "Delhi Railway Bridge", river: "Yamuna", state: "Delhi", status: "critical", level: 207.35, dangerLevel: 206.0, warningLevel: 204.5, lastUpdate: "2 min ago", operator: "CWPRS" },
  { id: "VAR-001", name: "Varanasi", river: "Ganga", state: "Uttar Pradesh", status: "warning", level: 65.23, dangerLevel: 67.0, warningLevel: 65.0, lastUpdate: "3 min ago", operator: "NIC" },
  { id: "GUW-001", name: "Guwahati", river: "Brahmaputra", state: "Assam", status: "normal", level: 48.92, dangerLevel: 55.0, warningLevel: 52.0, lastUpdate: "5 min ago", operator: "IMD" },
  { id: "CUT-001", name: "Cuttack", river: "Mahanadi", state: "Odisha", status: "critical", level: 27.81, dangerLevel: 26.95, warningLevel: 25.5, lastUpdate: "4 min ago", operator: "CWPRS" },
  { id: "BHR-001", name: "Bharuch", river: "Narmada", state: "Gujarat", status: "warning", level: 12.84, dangerLevel: 14.0, warningLevel: 12.5, lastUpdate: "5 min ago", operator: "NIC" },
  { id: "LDH-001", name: "Ludhiana", river: "Sutlej", state: "Punjab", status: "normal", level: 22.15, dangerLevel: 28.0, warningLevel: 25.0, lastUpdate: "6 min ago", operator: "IMD" },
  { id: "NSK-001", name: "Nasik", river: "Godavari", state: "Maharashtra", status: "normal", level: 32.10, dangerLevel: 40.0, warningLevel: 36.0, lastUpdate: "7 min ago", operator: "CWPRS" },
  { id: "TRC-001", name: "Trichy", river: "Cauvery", state: "Tamil Nadu", status: "normal", level: 28.44, dangerLevel: 35.0, warningLevel: 32.0, lastUpdate: "8 min ago", operator: "NIC" },
  { id: "VIJ-001", name: "Vijayawada", river: "Krishna", state: "Andhra Pradesh", status: "offline", level: 0, dangerLevel: 20.0, warningLevel: 17.0, lastUpdate: "2 hours ago", operator: "IMD" },
  { id: "SRT-001", name: "Surat", river: "Tapi", state: "Gujarat", status: "normal", level: 8.92, dangerLevel: 12.0, warningLevel: 10.0, lastUpdate: "9 min ago", operator: "CWPRS" },
];

export default function Sites() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sites, setSites] = useState<Site[]>(mockSites);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSites();
  }, []);

  const loadSites = async () => {
    try {
      // Load sites from database
      const dbSites = await siteService.getAll();
      const dbReadings = await readingService.getRecent(50);
      
      if (dbSites.length > 0) {
        // Create a map of latest readings by site_id
        const readingsMap = new Map<string, { level: number; status: string; recorded_at: string }>();
        dbReadings.forEach(r => {
          if (!readingsMap.has(r.site_id)) {
            readingsMap.set(r.site_id, { level: r.level, status: r.status, recorded_at: r.recorded_at });
          }
        });
        
        const mappedSites: Site[] = dbSites.map(s => {
          const reading = readingsMap.get(s.site_id);
          const level = reading?.level || 0;
          let status: Site["status"] = "offline";
          
          if (reading) {
            if (level >= s.danger_level) status = "critical";
            else if (level >= s.warning_level) status = "warning";
            else status = "normal";
          }
          
          // Calculate time ago
          const lastUpdate = reading?.recorded_at 
            ? getTimeAgo(new Date(reading.recorded_at))
            : "No data";
          
          return {
            id: s.site_id,
            name: s.name,
            river: s.river,
            state: s.state,
            status,
            level,
            dangerLevel: s.danger_level,
            warningLevel: s.warning_level,
            lastUpdate,
            operator: "CWC",
          };
        });
        
        setSites(mappedSites);
      }
    } catch (error) {
      console.log("Using mock data for sites:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const filteredSites = sites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.river.toLowerCase().includes(search.toLowerCase()) ||
      site.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || site.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Monitoring Sites</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage and view all water monitoring stations
            </p>
          </div>
          <Button className="gap-2">
            <Download className="w-4 h-4" />
            Export Data
          </Button>
        </div>

        {/* Filters */}
        <div className="data-card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search sites by name, river, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sites Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSites.map((site, index) => (
            <div
              key={site.id}
              className="data-card p-4 hover:shadow-card-hover transition-all animate-fade-in cursor-pointer"
              style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full",
                      site.status === "critical"
                        ? "bg-status-critical animate-pulse"
                        : site.status === "warning"
                        ? "bg-status-warning"
                        : site.status === "offline"
                        ? "bg-status-offline"
                        : "bg-status-normal"
                    )}
                  />
                  <span className="text-xs font-mono text-muted-foreground">{site.id}</span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>View History</DropdownMenuItem>
                    <DropdownMenuItem>Edit Configuration</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <h3 className="font-semibold text-foreground mb-1">{site.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                <MapPin className="w-3.5 h-3.5" />
                <span>{site.river}, {site.state}</span>
              </div>

              <div className="space-y-3">
                {/* Level Gauge */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Current Level</span>
                    <span className="font-mono font-medium">
                      {site.status === "offline" ? "N/A" : `${site.level.toFixed(2)}m`}
                    </span>
                  </div>
                  {site.status !== "offline" && (
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          site.status === "critical"
                            ? "bg-status-critical"
                            : site.status === "warning"
                            ? "bg-status-warning"
                            : "bg-status-normal"
                        )}
                        style={{
                          width: `${Math.min((site.level / site.dangerLevel) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  )}
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                    <span>Warning: {site.warningLevel}m</span>
                    <span>Danger: {site.dangerLevel}m</span>
                  </div>
                </div>

                {/* Meta Info */}
                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Activity className="w-3 h-3" />
                    <span>{site.lastUpdate}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{site.operator}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
