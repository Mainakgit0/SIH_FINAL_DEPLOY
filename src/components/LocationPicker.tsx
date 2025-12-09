import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom marker icon
const markerIcon = L.divIcon({
  className: "custom-marker",
  html: `
    <div style="
      width: 24px;
      height: 24px;
      background-color: #3b82f6;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    "></div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

interface LocationPickerProps {
  lat: string;
  lng: string;
  onLatChange: (lat: string) => void;
  onLngChange: (lng: string) => void;
}

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function LocationPicker({ lat, lng, onLatChange, onLngChange }: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  useEffect(() => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (!isNaN(latNum) && !isNaN(lngNum)) {
      setPosition([latNum, lngNum]);
    }
  }, [lat, lng]);

  const handleLocationSelect = (newLat: number, newLng: number) => {
    setPosition([newLat, newLng]);
    onLatChange(newLat.toFixed(6));
    onLngChange(newLng.toFixed(6));
  };

  const handleLatInput = (value: string) => {
    onLatChange(value);
    const latNum = parseFloat(value);
    const lngNum = parseFloat(lng);
    if (!isNaN(latNum) && !isNaN(lngNum)) {
      setPosition([latNum, lngNum]);
    }
  };

  const handleLngInput = (value: string) => {
    onLngChange(value);
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(value);
    if (!isNaN(latNum) && !isNaN(lngNum)) {
      setPosition([latNum, lngNum]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label>Latitude</Label>
          <Input
            type="number"
            step="0.000001"
            placeholder="e.g., 28.6566"
            value={lat}
            onChange={(e) => handleLatInput(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label>Longitude</Label>
          <Input
            type="number"
            step="0.000001"
            placeholder="e.g., 77.2215"
            value={lng}
            onChange={(e) => handleLngInput(e.target.value)}
          />
        </div>
      </div>
      
      <div className="text-xs text-muted-foreground mb-2">
        Click on the map to select coordinates, or enter them manually above
      </div>

      <div className="h-[250px] rounded-lg overflow-hidden border">
        <MapContainer
          center={position || [20.5937, 78.9629]}
          zoom={position ? 10 : 5}
          style={{ height: "100%", width: "100%" }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onLocationSelect={handleLocationSelect} />
          {position && (
            <Marker position={position} icon={markerIcon} />
          )}
        </MapContainer>
      </div>

      {position && (
        <div className="text-sm text-center text-muted-foreground">
          Selected: {position[0].toFixed(6)}°N, {position[1].toFixed(6)}°E
        </div>
      )}
    </div>
  );
}
