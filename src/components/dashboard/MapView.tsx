import { useState } from "react";
import { ZoomIn, ZoomOut, Layers, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MapMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: "normal" | "warning" | "critical" | "offline";
  level?: number;
}

const mockMarkers: MapMarker[] = [
  { id: "1", name: "Yamuna at Delhi", lat: 28.6, lng: 77.2, status: "critical", level: 207.35 },
  { id: "2", name: "Ganga at Varanasi", lat: 25.3, lng: 83.0, status: "warning", level: 65.2 },
  { id: "3", name: "Brahmaputra at Guwahati", lat: 26.1, lng: 91.7, status: "normal", level: 48.9 },
  { id: "4", name: "Godavari at Nasik", lat: 20.0, lng: 73.8, status: "normal", level: 32.1 },
  { id: "5", name: "Krishna at Vijayawada", lat: 16.5, lng: 80.6, status: "offline" },
  { id: "6", name: "Cauvery at Trichy", lat: 10.8, lng: 78.7, status: "normal", level: 28.4 },
  { id: "7", name: "Narmada at Bharuch", lat: 21.7, lng: 72.9, status: "warning", level: 12.8 },
  { id: "8", name: "Sutlej at Ludhiana", lat: 30.9, lng: 75.8, status: "normal", level: 22.1 },
  { id: "9", name: "Tapi at Surat", lat: 21.2, lng: 72.8, status: "normal", level: 8.9 },
  { id: "10", name: "Mahanadi at Cuttack", lat: 20.5, lng: 85.9, status: "critical", level: 27.8 },
];

export function MapView() {
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [zoom, setZoom] = useState(5);

  const getStatusColor = (status: MapMarker["status"]) => {
    switch (status) {
      case "normal":
        return "bg-status-normal";
      case "warning":
        return "bg-status-warning";
      case "critical":
        return "bg-status-critical animate-pulse";
      case "offline":
        return "bg-status-offline";
    }
  };

  const getMarkerPosition = (lat: number, lng: number) => {
    // Simplified projection for India region (68-97 lng, 8-37 lat)
    const x = ((lng - 68) / 29) * 100;
    const y = ((37 - lat) / 29) * 100;
    return { left: `${x}%`, top: `${y}%` };
  };

  return (
    <div className="data-card h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">Monitoring Sites</h2>
          <span className="text-xs text-muted-foreground">
            {mockMarkers.length} Active Stations
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Layers className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Maximize2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative bg-[#e8f4f8] overflow-hidden">
        {/* Stylized India Map Background */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full opacity-20"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary/30" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Simplified India outline */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d="M30,15 Q35,10 45,12 L55,8 Q65,10 70,15 L75,25 Q78,35 75,45 L80,55 Q85,60 80,70 L75,80 Q70,85 60,88 L50,92 Q40,90 35,85 L25,75 Q20,65 22,55 L20,45 Q18,35 22,25 L30,15"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="0.5"
            opacity="0.3"
          />
        </svg>

        {/* Map Markers */}
        {mockMarkers.map((marker) => {
          const position = getMarkerPosition(marker.lat, marker.lng);
          return (
            <button
              key={marker.id}
              className={cn(
                "absolute transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-200 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                selectedMarker?.id === marker.id && "scale-150"
              )}
              style={position}
              onClick={() => setSelectedMarker(marker)}
            >
              <div className="relative">
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 border-card shadow-lg",
                    getStatusColor(marker.status)
                  )}
                />
                {marker.status === "critical" && (
                  <div className="absolute inset-0 w-4 h-4 rounded-full bg-status-critical animate-ping opacity-50" />
                )}
              </div>
            </button>
          );
        })}

        {/* Selected Marker Info */}
        {selectedMarker && (
          <div className="absolute bottom-4 left-4 right-4 bg-card rounded-lg shadow-elevated border p-4 animate-slide-in-right z-20">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className={cn("w-3 h-3 rounded-full", getStatusColor(selectedMarker.status))} />
                  <h3 className="font-semibold text-sm">{selectedMarker.name}</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {selectedMarker.lat.toFixed(4)}°N, {selectedMarker.lng.toFixed(4)}°E
                </p>
                {selectedMarker.level && (
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold">{selectedMarker.level}</span>
                    <span className="text-xs text-muted-foreground">m</span>
                  </div>
                )}
              </div>
              <Button variant="outline" size="sm" className="text-xs">
                View Details
              </Button>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute top-4 right-4 bg-card/95 backdrop-blur rounded-lg border p-3 shadow-sm">
          <p className="text-xs font-medium mb-2">Status Legend</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-status-normal" />
              <span>Normal</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-status-warning" />
              <span>Warning</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-status-critical" />
              <span>Critical</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-status-offline" />
              <span>Offline</span>
            </div>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-1">
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 shadow-sm"
            onClick={() => setZoom((z) => Math.min(z + 1, 10))}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 shadow-sm"
            onClick={() => setZoom((z) => Math.max(z - 1, 1))}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
