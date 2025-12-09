import { useState, useEffect } from "react";
import { AlertTriangle, Radio, MapPin, Clock, CheckCircle, XCircle, Bell, Eye } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { alertService } from "@/lib/database";
import { cn } from "@/lib/utils";

interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  category: "level" | "sensor" | "anomaly" | "gps";
  title: string;
  location: string;
  siteId: string;
  time: string;
  description: string;
  acknowledged: boolean;
}

const fallbackAlerts: Alert[] = [
  { id: "ALT-001", type: "critical", category: "level", title: "Water Level Critical", location: "Yamuna at Delhi Railway Bridge", siteId: "DEL-001", time: "2 min ago", description: "Water level at 207.35m, exceeds danger mark (206.00m) by 1.35m", acknowledged: false },
  { id: "ALT-002", type: "critical", category: "level", title: "Rapid Rise Detected", location: "Ganga at Varanasi", siteId: "VAR-001", time: "8 min ago", description: "Water rising at 0.5m/hour, predicted to breach warning level in 2 hours", acknowledged: false },
  { id: "ALT-003", type: "critical", category: "level", title: "Danger Level Exceeded", location: "Mahanadi at Cuttack", siteId: "CUT-001", time: "15 min ago", description: "Water level at 27.81m, exceeds danger mark (26.95m)", acknowledged: true },
  { id: "ALT-004", type: "warning", category: "sensor", title: "Sensor Malfunction", location: "Station BR-127 Patna", siteId: "PAT-001", time: "23 min ago", description: "Inconsistent readings detected, variance >2m in 5 minutes", acknowledged: false },
  { id: "ALT-005", type: "warning", category: "sensor", title: "Data Stale", location: "Brahmaputra at Guwahati", siteId: "GUW-001", time: "45 min ago", description: "No data received for 30+ minutes, last reading: 48.92m", acknowledged: false },
  { id: "ALT-006", type: "warning", category: "level", title: "Warning Level Approached", location: "Narmada at Bharuch", siteId: "BHR-001", time: "1 hour ago", description: "Water level at 12.84m, approaching warning level (12.5m)", acknowledged: true },
  { id: "ALT-007", type: "info", category: "gps", title: "GPS Mismatch", location: "Submission #4521", siteId: "N/A", time: "1.5 hours ago", description: "Submitted location differs from registered site coordinates by 250m", acknowledged: true },
  { id: "ALT-008", type: "info", category: "anomaly", title: "Unusual Pattern", location: "Sutlej at Ludhiana", siteId: "LDH-001", time: "2 hours ago", description: "Water level dropped 0.8m in 1 hour without corresponding upstream changes", acknowledged: true },
];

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

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>(fallbackAlerts);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [useDatabase, setUseDatabase] = useState(true);

  const loadAlerts = async () => {
    try {
      const dbAlerts = await alertService.getAll();
      if (dbAlerts.length > 0) {
        const mapped: Alert[] = dbAlerts.map(a => ({
          id: a.id,
          type: a.type,
          category: "level" as const,
          title: a.type === 'critical' ? 'Critical Alert' : a.type === 'warning' ? 'Warning Alert' : 'Information',
          location: a.site_id || 'Unknown',
          siteId: a.site_id || 'N/A',
          time: formatTimestamp(a.created_at),
          description: a.message,
          acknowledged: a.is_read,
        }));
        setAlerts(mapped);
      }
    } catch (error) {
      console.log('Using fallback alerts:', error);
      setUseDatabase(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleAcknowledge = async (id: string) => {
    try {
      if (useDatabase) {
        await alertService.markAsRead(id);
        await loadAlerts();
      } else {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
      }
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    }
  };

  const getFilteredAlerts = (tab: string) => {
    return alerts.filter((alert) => {
      const matchesTab = tab === "all" || alert.type === tab;
      const matchesStatus = statusFilter === "all" || 
        (statusFilter === "acknowledged" && alert.acknowledged) ||
        (statusFilter === "pending" && !alert.acknowledged);
      const matchesCategory = categoryFilter === "all" || alert.category === categoryFilter;
      return matchesTab && matchesStatus && matchesCategory;
    });
  };

  const getCategoryLabel = (category: Alert["category"]) => {
    switch (category) {
      case "level": return "Water Level";
      case "sensor": return "Sensor Issue";
      case "anomaly": return "Anomaly";
      case "gps": return "GPS Mismatch";
    }
  };

  const renderAlertCard = (alert: Alert, index: number) => (
    <div
      key={alert.id}
      className={cn(
        "data-card p-4 hover:shadow-card-hover transition-all animate-fade-in",
        !alert.acknowledged && alert.type === "critical" && "border-l-4 border-l-status-critical",
        !alert.acknowledged && alert.type === "warning" && "border-l-4 border-l-status-warning"
      )}
      style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "p-2 rounded-lg flex-shrink-0",
            alert.type === "critical"
              ? "bg-status-critical/10"
              : alert.type === "warning"
              ? "bg-status-warning/10"
              : "bg-accent/10"
          )}
        >
          {alert.type === "critical" ? (
            <Radio className="w-5 h-5 text-status-critical" />
          ) : alert.type === "warning" ? (
            <AlertTriangle className="w-5 h-5 text-status-warning" />
          ) : (
            <Bell className="w-5 h-5 text-accent" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className={cn(
                  "font-semibold",
                  alert.type === "critical" && !alert.acknowledged && "text-status-critical"
                )}>
                  {alert.title}
                </h3>
                {alert.acknowledged && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    Acknowledged
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {alert.location}
                </span>
                {alert.siteId !== "N/A" && (
                  <span className="font-mono text-xs">{alert.siteId}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
              <Clock className="w-3 h-3" />
              {alert.time}
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-3">{alert.description}</p>

          <div className="flex items-center justify-between">
            <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">
              {getCategoryLabel(alert.category)}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                <Eye className="w-3 h-3" />
                View Site
              </Button>
              {!alert.acknowledged && (
                <>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-xs gap-1"
                    onClick={() => handleAcknowledge(alert.id)}
                  >
                    <CheckCircle className="w-3 h-3" />
                    Acknowledge
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-muted-foreground">
                    <XCircle className="w-3 h-3" />
                    Dismiss
                  </Button>
                </>
              )}
            </div>
          </div>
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
            <h1 className="text-2xl font-bold text-foreground">Alerts</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Monitor and manage system alerts and notifications
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-status-critical/10 text-status-critical text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-critical opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-status-critical"></span>
              </span>
              {alerts.filter(a => a.type === "critical" && !a.acknowledged).length} Critical
            </span>
            <span className="px-3 py-1.5 rounded-full bg-status-warning/10 text-status-warning text-sm font-medium">
              {alerts.filter(a => a.type === "warning" && !a.acknowledged).length} Warnings
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="data-card p-4">
          <div className="flex flex-wrap gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="acknowledged">Acknowledged</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="level">Water Level</SelectItem>
                <SelectItem value="sensor">Sensor Issue</SelectItem>
                <SelectItem value="anomaly">Anomaly</SelectItem>
                <SelectItem value="gps">GPS Mismatch</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              All
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">{alerts.length}</span>
            </TabsTrigger>
            <TabsTrigger value="critical" className="gap-2">
              Critical
              <span className="text-xs px-1.5 py-0.5 rounded bg-status-critical/20 text-status-critical">
                {alerts.filter(a => a.type === "critical").length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="warning" className="gap-2">
              Warning
              <span className="text-xs px-1.5 py-0.5 rounded bg-status-warning/20 text-status-warning">
                {alerts.filter(a => a.type === "warning").length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="info" className="gap-2">
              Info
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">
                {alerts.filter(a => a.type === "info").length}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-3">
            {getFilteredAlerts("all").map((alert, index) => renderAlertCard(alert, index))}
          </TabsContent>
          <TabsContent value="critical" className="space-y-3">
            {getFilteredAlerts("critical").map((alert, index) => renderAlertCard(alert, index))}
          </TabsContent>
          <TabsContent value="warning" className="space-y-3">
            {getFilteredAlerts("warning").map((alert, index) => renderAlertCard(alert, index))}
          </TabsContent>
          <TabsContent value="info" className="space-y-3">
            {getFilteredAlerts("info").map((alert, index) => renderAlertCard(alert, index))}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
