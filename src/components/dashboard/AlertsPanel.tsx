import { AlertTriangle, Radio, MapPin, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  location: string;
  time: string;
  description: string;
}

const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "critical",
    title: "Water Level Critical",
    location: "Yamuna at Delhi Railway Bridge",
    time: "2 min ago",
    description: "Water level at 207.35m, exceeds danger mark (206.00m)",
  },
  {
    id: "2",
    type: "critical",
    title: "Rapid Rise Detected",
    location: "Ganga at Varanasi",
    time: "8 min ago",
    description: "Water rising at 0.5m/hour, predicted to breach warning level",
  },
  {
    id: "3",
    type: "warning",
    title: "Sensor Malfunction",
    location: "Station BR-127 Patna",
    time: "23 min ago",
    description: "Inconsistent readings detected, maintenance required",
  },
  {
    id: "4",
    type: "warning",
    title: "Data Stale",
    location: "Brahmaputra at Guwahati",
    time: "45 min ago",
    description: "No data received for 30+ minutes",
  },
  {
    id: "5",
    type: "info",
    title: "GPS Mismatch",
    location: "Submission #4521",
    time: "1 hour ago",
    description: "Submitted location differs from registered site coordinates",
  },
];

export function AlertsPanel() {
  return (
    <div className="data-card h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="relative">
            <AlertTriangle className="w-5 h-5 text-status-critical" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-critical opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-status-critical"></span>
            </span>
          </div>
          <h2 className="font-semibold">Live Alerts</h2>
          <span className="px-2 py-0.5 rounded-full bg-status-critical/10 text-status-critical text-xs font-medium">
            {mockAlerts.filter((a) => a.type === "critical").length} Critical
          </span>
        </div>
        <Button variant="ghost" size="sm" className="text-xs">
          View All
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {/* Alerts List */}
      <ScrollArea className="flex-1">
        <div className="divide-y">
          {mockAlerts.map((alert, index) => (
            <div
              key={alert.id}
              className={cn(
                "p-4 hover:bg-muted/50 transition-colors cursor-pointer animate-fade-in",
                `stagger-${index + 1}`
              )}
              style={{ opacity: 0 }}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "p-1.5 rounded-md mt-0.5",
                    alert.type === "critical"
                      ? "bg-status-critical/10"
                      : alert.type === "warning"
                      ? "bg-status-warning/10"
                      : "bg-accent/10"
                  )}
                >
                  {alert.type === "critical" ? (
                    <Radio
                      className={cn(
                        "w-4 h-4",
                        alert.type === "critical"
                          ? "text-status-critical"
                          : "text-status-warning"
                      )}
                    />
                  ) : (
                    <AlertTriangle
                      className={cn(
                        "w-4 h-4",
                        alert.type === "warning"
                          ? "text-status-warning"
                          : "text-accent"
                      )}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        alert.type === "critical" && "text-status-critical"
                      )}
                    >
                      {alert.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{alert.location}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {alert.description}
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{alert.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
