import { ArrowUp, ArrowDown, Minus, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSubmissions } from "@/contexts/SubmissionsContext";

interface Reading {
  id: string;
  site: string;
  level: number;
  change: number;
  status: "normal" | "warning" | "critical";
  time: string;
  trend: "up" | "down" | "stable";
  source?: "sensor" | "public";
  submitterName?: string;
}

const defaultReadings: Reading[] = [
  { id: "1", site: "Yamuna at Delhi Railway Bridge", level: 207.35, change: 0.45, status: "critical", time: "2 min ago", trend: "up", source: "sensor" },
  { id: "2", site: "Ganga at Varanasi", level: 65.23, change: 0.12, status: "warning", time: "3 min ago", trend: "up", source: "sensor" },
  { id: "3", site: "Mahanadi at Cuttack", level: 27.81, change: 0.08, status: "critical", time: "4 min ago", trend: "up", source: "sensor" },
  { id: "4", site: "Narmada at Bharuch", level: 12.84, change: -0.02, status: "warning", time: "5 min ago", trend: "down", source: "sensor" },
  { id: "5", site: "Brahmaputra at Guwahati", level: 48.92, change: 0.00, status: "normal", time: "5 min ago", trend: "stable", source: "sensor" },
];

export function RecentReadingsTable() {
  const { recentReadings } = useSubmissions();

  // Combine context readings with default readings
  const allReadings: Reading[] = [
    ...recentReadings.map(r => ({
      id: r.id,
      site: r.siteName,
      level: r.level,
      change: 0,
      status: r.status,
      time: r.timestamp,
      trend: "stable" as const,
      source: r.source,
      submitterName: r.submitterName,
    })),
    ...defaultReadings.filter(dr => !recentReadings.some(r => r.siteName === dr.site)),
  ].slice(0, 8);

  const getTrendIcon = (trend: Reading["trend"]) => {
    switch (trend) {
      case "up":
        return ArrowUp;
      case "down":
        return ArrowDown;
      default:
        return Minus;
    }
  };

  return (
    <div className="data-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h2 className="font-semibold">Recent Readings</h2>
          <p className="text-xs text-muted-foreground">Live water level data from monitoring stations</p>
        </div>
        <Button variant="outline" size="sm" className="text-xs">
          View All
          <ExternalLink className="w-3 h-3 ml-1.5" />
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Site</th>
              <th className="text-right">Level (m)</th>
              <th className="text-right">Change</th>
              <th className="text-center">Status</th>
              <th className="text-right">Updated</th>
            </tr>
          </thead>
          <tbody>
            {allReadings.map((reading, index) => {
              const TrendIcon = getTrendIcon(reading.trend);
              return (
                <tr
                  key={reading.id}
                  className="animate-fade-in cursor-pointer"
                  style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
                >
                  <td>
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full flex-shrink-0",
                          reading.status === "critical"
                            ? "bg-status-critical"
                            : reading.status === "warning"
                            ? "bg-status-warning"
                            : "bg-status-normal"
                        )}
                      />
                      <div>
                        <span className="font-medium truncate max-w-[200px] block">{reading.site}</span>
                        {reading.submitterName && (
                          <span className="text-xs text-blue-600">by {reading.submitterName}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-right font-mono font-medium">
                    {reading.level.toFixed(2)}
                  </td>
                  <td className="text-right">
                    <div
                      className={cn(
                        "inline-flex items-center gap-1 text-xs font-medium",
                        reading.trend === "up"
                          ? "text-status-critical"
                          : reading.trend === "down"
                          ? "text-status-normal"
                          : "text-muted-foreground"
                      )}
                    >
                      <TrendIcon className="w-3 h-3" />
                      <span>{reading.change >= 0 ? "+" : ""}{reading.change.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="text-center">
                    <span
                      className={cn(
                        "status-badge",
                        reading.status === "critical"
                          ? "status-critical"
                          : reading.status === "warning"
                          ? "status-warning"
                          : "status-normal"
                      )}
                    >
                      {reading.status.charAt(0).toUpperCase() + reading.status.slice(1)}
                    </span>
                  </td>
                  <td className="text-right text-sm text-muted-foreground">
                    {reading.time}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
