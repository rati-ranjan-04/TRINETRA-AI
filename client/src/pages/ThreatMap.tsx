import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { Maximize2, Filter } from "lucide-react";

// Fix Leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Mock threat data
const mockThreats = [
  {
    id: 1,
    lat: 37.7749,
    lng: -122.4194,
    type: "DDoS",
    severity: "critical",
    confidence: 0.95,
    verified: true,
    description: "Large-scale DDoS attack detected",
  },
  {
    id: 2,
    lat: 37.8044,
    lng: -122.2712,
    type: "Brute Force",
    severity: "high",
    confidence: 0.85,
    verified: true,
    description: "SSH brute force attempt",
  },
  {
    id: 3,
    lat: 37.3382,
    lng: -121.8863,
    type: "Malware",
    severity: "high",
    confidence: 0.78,
    verified: false,
    description: "Suspicious malware signature detected",
  },
  {
    id: 4,
    lat: 37.5485,
    lng: -122.2477,
    type: "Port Scanning",
    severity: "medium",
    confidence: 0.65,
    verified: true,
    description: "Network reconnaissance activity",
  },
  {
    id: 5,
    lat: 37.6879,
    lng: -122.0808,
    type: "Phishing",
    severity: "medium",
    confidence: 0.72,
    verified: false,
    description: "Phishing infrastructure detected",
  },
];

const severityColors = {
  critical: "#ff1744",
  high: "#ff9100",
  medium: "#ffd600",
  low: "#00e676",
};

const MapCenter = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 10);
  }, [center, map]);
  return null;
};

export default function ThreatMap() {
  const [selectedRadius, setSelectedRadius] = useState(30);
  const [selectedThreatType, setSelectedThreatType] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const userLocation: [number, number] = [37.7749, -122.4194]; // San Francisco

  const filteredThreats = selectedThreatType
    ? mockThreats.filter((t) => t.type === selectedThreatType)
    : mockThreats;

  const threatTypes = Array.from(new Set(mockThreats.map((t) => t.type)));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Live Cyber Threat Map</h1>
          <p className="text-muted-foreground mt-2">
            Real-time threat visualization within {selectedRadius} km radius
          </p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border/50 p-4">
            <label className="text-sm font-medium">Radius (km)</label>
            <input
              type="range"
              min="5"
              max="100"
              value={selectedRadius}
              onChange={(e) => setSelectedRadius(Number(e.target.value))}
              className="w-full mt-2"
            />
            <p className="text-xs text-muted-foreground mt-2">{selectedRadius} km</p>
          </Card>

          <Card className="bg-card border-border/50 p-4">
            <label className="text-sm font-medium">Threat Type</label>
            <select
              value={selectedThreatType || ""}
              onChange={(e) => setSelectedThreatType(e.target.value || null)}
              className="w-full mt-2 px-3 py-2 bg-background border border-border rounded text-sm"
            >
              <option value="">All Types</option>
              {threatTypes && threatTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Card>

          <Card className="bg-card border-border/50 p-4">
            <label className="text-sm font-medium">Total Threats</label>
            <p className="text-2xl font-bold mt-2 text-accent">{filteredThreats.length}</p>
          </Card>

          <Card className="bg-card border-border/50 p-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="w-full"
            >
              <Maximize2 className="w-4 h-4 mr-2" />
              Fullscreen
            </Button>
          </Card>
        </div>

        {/* Map */}
        <Card className="bg-card border-border/50 overflow-hidden" style={{ height: "600px" }}>
          <MapContainer
            center={userLocation}
            zoom={10}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />

            {/* User Location */}
            <CircleMarker
              center={userLocation}
              radius={15}
              fill
              fillColor="hsl(180 100% 50%)"
              fillOpacity={0.8}
              color="hsl(180 100% 50%)"
              weight={3}
            >
              <Popup>Your Location</Popup>
            </CircleMarker>

            {/* Protection Radius */}
            <CircleMarker
              center={userLocation}
              radius={(selectedRadius / 111) * 100}
              fill={false}
              color="hsl(180 100% 50%)"
              weight={2}
              dashArray="5, 5"
            >
              <Popup>{selectedRadius} km protection zone</Popup>
            </CircleMarker>

            {/* Threat Markers */}
            {filteredThreats.map((threat) => (
              <CircleMarker
                key={threat.id}
                center={[threat.lat, threat.lng]}
                radius={10}
                fill
                fillColor={severityColors[threat.severity as keyof typeof severityColors]}
                fillOpacity={0.7}
                color={severityColors[threat.severity as keyof typeof severityColors]}
                weight={2}
              >
                <Popup>
                  <div className="text-sm">
                    <p className="font-semibold">{threat.type}</p>
                    <p className="text-xs text-muted-foreground">{threat.description}</p>
                    <div className="mt-2 space-y-1 text-xs">
                      <p>
                        <strong>Severity:</strong> {threat.severity.toUpperCase()}
                      </p>
                      <p>
                        <strong>Confidence:</strong> {(threat.confidence * 100).toFixed(0)}%
                      </p>
                      <p>
                        <strong>Status:</strong>{" "}
                        {threat.verified ? (
                          <span className="text-green-400">Verified</span>
                        ) : (
                          <span className="text-yellow-400">Probable</span>
                        )}
                      </p>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            <MapCenter center={userLocation} />
          </MapContainer>
        </Card>

        {/* Threat Legend */}
        <Card className="bg-card border-border/50 p-6">
          <h3 className="font-semibold mb-4">Threat Legend</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(severityColors).map(([severity, color]) => (
              <div key={severity} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm capitalize">{severity}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Threat Details */}
        <Card className="bg-card border-border/50 p-6">
          <h3 className="font-semibold mb-4">Detected Threats ({filteredThreats.length})</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredThreats.map((threat) => (
              <div
                key={threat.id}
                className="p-4 bg-background rounded-lg border border-border/50 hover:border-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: severityColors[threat.severity as keyof typeof severityColors],
                        }}
                      />
                      <p className="font-semibold">{threat.type}</p>
                      <span className="text-xs px-2 py-1 rounded-full bg-accent/20 text-accent">
                        {threat.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{threat.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Lat: {threat.lat.toFixed(4)}</span>
                      <span>Lng: {threat.lng.toFixed(4)}</span>
                      <span>Confidence: {(threat.confidence * 100).toFixed(0)}%</span>
                      <span>
                        {threat.verified ? (
                          <span className="text-green-400">✓ Verified</span>
                        ) : (
                          <span className="text-yellow-400">⚠ Probable</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
