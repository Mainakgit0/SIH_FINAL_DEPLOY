import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Layers, Maximize2, User, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useSubmissions } from "@/contexts/SubmissionsContext";
import { siteService } from "@/lib/database";
import { useAuth } from "@/contexts/AuthContext";
import { regionBounds } from "@/lib/auth";

interface MapMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: "normal" | "warning" | "critical" | "offline";
  level?: number;
  submitter?: string;
  source?: "sensor" | "public";
}

const defaultMarkers: MapMarker[] = [
  { id: "1", name: "Yamuna at Delhi", lat: 28.6, lng: 77.2, status: "critical", level: 207.35, source: "sensor" },
  { id: "2", name: "Ganga at Varanasi", lat: 25.3, lng: 83.0, status: "warning", level: 65.2, source: "sensor" },
  { id: "3", name: "Brahmaputra at Guwahati", lat: 26.1, lng: 91.7, status: "normal", level: 48.9, source: "sensor" },
  { id: "4", name: "Godavari at Nasik", lat: 20.0, lng: 73.8, status: "normal", level: 32.1, source: "sensor" },
  { id: "5", name: "Krishna at Vijayawada", lat: 16.5, lng: 80.6, status: "offline" },
  { id: "6", name: "Cauvery at Trichy", lat: 10.8, lng: 78.7, status: "normal", level: 28.4, source: "sensor" },
  { id: "7", name: "Narmada at Bharuch", lat: 21.7, lng: 72.9, status: "warning", level: 12.8, source: "sensor" },
  { id: "8", name: "Sutlej at Ludhiana", lat: 30.9, lng: 75.8, status: "normal", level: 22.1, source: "sensor" },
  { id: "9", name: "Tapi at Surat", lat: 21.2, lng: 72.8, status: "normal", level: 8.9, source: "sensor" },
  { id: "10", name: "Mahanadi at Cuttack", lat: 20.5, lng: 85.9, status: "critical", level: 27.8, source: "sensor" },
];

// Custom marker icons based on status
const createCustomIcon = (status: MapMarker["status"], isPublic?: boolean) => {
  const colors = {
    normal: "#22c55e",
    warning: "#f59e0b",
    critical: "#ef4444",
    offline: "#6b7280",
  };

  const color = colors[status];
  const borderColor = isPublic ? "#3b82f6" : "white";
  const borderWidth = isPublic ? "3px" : "2px";
  
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position: relative;">
        <div style="
          width: 16px;
          height: 16px;
          background-color: ${color};
          border: ${borderWidth} solid ${borderColor};
          border-radius: 50%;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ${status === "critical" ? "animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;" : ""}
        "></div>
        ${status === "critical" ? `
          <div style="
            position: absolute;
            top: 0;
            left: 0;
            width: 16px;
            height: 16px;
            background-color: ${color};
            border-radius: 50%;
            opacity: 0.5;
            animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
          "></div>
        ` : ""}
      </div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  });
};

const getStatusColor = (status: MapMarker["status"]) => {
  switch (status) {
    case "normal":
      return "bg-status-normal";
    case "warning":
      return "bg-status-warning";
    case "critical":
      return "bg-status-critical";
    case "offline":
      return "bg-status-offline";
  }
};

// Component to restrict map bounds for supervisors
function MapBoundsController({ region }: { region?: string }) {
  const map = useMap();
  
  useEffect(() => {
    if (region && regionBounds[region]) {
      const { bounds, center, zoom } = regionBounds[region];
      const leafletBounds = L.latLngBounds(bounds[0], bounds[1]);
      
      // Set max bounds to restrict panning
      map.setMaxBounds(leafletBounds);
      map.setMinZoom(5);
      map.setMaxZoom(15);
      
      // Fly to the region center
      map.setView(center, zoom);
    }
  }, [map, region]);
  
  return null;
}

export function MapView() {
  const { submissions } = useSubmissions();
  const { user } = useAuth();
  const [siteMarkers, setSiteMarkers] = useState<MapMarker[]>(defaultMarkers);
  
  // Get region for supervisor
  const userRegion = user?.role === 'supervisor' ? (user as any).region : undefined;
  const regionConfig = userRegion && regionBounds[userRegion] ? regionBounds[userRegion] : null;
  
  useEffect(() => {
    const loadSites = async () => {
      try {
        const sites = await siteService.getAll();
        if (sites.length > 0) {
          const markers: MapMarker[] = sites.map(site => ({
            id: site.site_id,
            name: site.name,
            lat: site.lat,
            lng: site.lng,
            status: site.status === 'active' ? 'normal' : 'offline',
            source: 'sensor' as const,
          }));
          setSiteMarkers(markers);
        }
      } catch (error) {
        console.log('Using default markers:', error);
      }
    };
    loadSites();
  }, []);
  
  // Get approved submissions and merge with markers
  const approvedSubmissions = submissions.filter(s => s.status === "approved");
  
  // Create markers from approved submissions
  const publicMarkers: MapMarker[] = approvedSubmissions
    .map(sub => {
      const siteMarker = siteMarkers.find(m => m.id === sub.siteId || m.name.includes(sub.siteName.split(' ')[0]));
      if (!siteMarker) return null;
      
      const level = sub.detectedLevel;
      const status: MapMarker["status"] = level > 200 ? "critical" : level > 60 ? "warning" : "normal";
      return {
        id: `public-${sub.id}`,
        name: sub.siteName,
        lat: siteMarker.lat,
        lng: siteMarker.lng,
        status,
        level: level,
        submitter: sub.submitter,
        source: "public" as const,
      } as MapMarker;
    })
    .filter((m): m is MapMarker => m !== null);

  // Merge markers - public submissions override default markers for same location
  const mergedMarkers = siteMarkers.map(marker => {
    const publicMarker = publicMarkers.find(pm => 
      Math.abs(pm.lat - marker.lat) < 0.1 && Math.abs(pm.lng - marker.lng) < 0.1
    );
    return publicMarker || marker;
  });
  
  // Filter markers by region if user is a supervisor with a region
  const allMarkers = userRegion && regionConfig 
    ? mergedMarkers.filter(marker => {
        const [[south, west], [north, east]] = regionConfig.bounds;
        return marker.lat >= south && marker.lat <= north && 
               marker.lng >= west && marker.lng <= east;
      })
    : mergedMarkers;

  return (
    <div className="data-card h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">Monitoring Sites</h2>
          <span className="text-xs text-muted-foreground">
            {allMarkers.length} Active Stations
          </span>
          {userRegion && (
            <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              <Lock className="w-3 h-3" />
              {userRegion.charAt(0).toUpperCase() + userRegion.slice(1)} Region
            </span>
          )}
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

      {/* Leaflet Map Container */}
      <div className="flex-1 relative">
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes ping {
            75%, 100% {
              transform: scale(2);
              opacity: 0;
            }
          }
        `}</style>
        
        <MapContainer
          center={regionConfig ? regionConfig.center : [20.5937, 78.9629]}
          zoom={regionConfig ? regionConfig.zoom : 5}
          style={{ height: "100%", width: "100%" }}
          className="z-0"
          maxBounds={regionConfig ? L.latLngBounds(regionConfig.bounds[0], regionConfig.bounds[1]) : undefined}
          maxBoundsViscosity={1.0}
        >
          <MapBoundsController region={userRegion} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {allMarkers.map((marker) => (
            <Marker
              key={marker.id}
              position={[marker.lat, marker.lng]}
              icon={createCustomIcon(marker.status, marker.source === "public")}
            >
              <Popup>
                <div className="p-2">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn("w-3 h-3 rounded-full", getStatusColor(marker.status))} />
                    <h3 className="font-semibold text-sm">{marker.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {marker.lat.toFixed(4)}°N, {marker.lng.toFixed(4)}°E
                  </p>
                  {marker.level && (
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-lg font-bold">{marker.level}</span>
                      <span className="text-xs text-muted-foreground">m</span>
                    </div>
                  )}
                  {marker.source === "public" && marker.submitter && (
                    <div className="flex items-center gap-1.5 mb-2 px-2 py-1 bg-blue-50 rounded text-blue-700 text-xs">
                      <User className="w-3 h-3" />
                      <span>Uploaded by <strong>{marker.submitter}</strong></span>
                    </div>
                  )}
                  <Button variant="outline" size="sm" className="text-xs mt-1 w-full">
                    View Details
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div className="absolute top-4 right-4 bg-card/95 backdrop-blur rounded-lg border p-3 shadow-sm z-[1000]">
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
            <div className="flex items-center gap-2 text-xs border-t pt-1.5 mt-1.5">
              <div className="w-3 h-3 rounded-full bg-gray-400 border-2 border-blue-500" />
              <span>Public Data</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
