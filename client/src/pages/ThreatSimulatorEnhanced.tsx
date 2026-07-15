import { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Play,
  Pause,
  RotateCcw,
  Zap,
  TrendingUp,
  AlertTriangle,
  MapPin,
  Clock,
  Eye,
  EyeOff,
  Maximize2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
} from "recharts";
import { toast } from "sonner";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface SimulationEvent {
  id: string;
  timestamp: number;
  type: string;
  severity: number;
  latitude: number;
  longitude: number;
  confidence: number;
  description: string;
  country: string;
  city: string;
}

interface CountryThreatData {
  country: string;
  threatCount: number;
  severity: number;
  latitude: number;
  longitude: number;
}

const threatTypes = ["DDoS", "Malware", "Brute-Force", "SQLi", "Phishing", "Port-Scan", "Ransomware", "Botnet"];

const countries = [
  { name: "United States", lat: 37.0902, lng: -95.7129, cities: ["New York", "Los Angeles", "Chicago"] },
  { name: "United Kingdom", lat: 55.3781, lng: -3.436, cities: ["London", "Manchester", "Birmingham"] },
  { name: "China", lat: 35.8617, lng: 104.1954, cities: ["Beijing", "Shanghai", "Shenzhen"] },
  { name: "Russia", lat: 61.524, lng: 105.3188, cities: ["Moscow", "St. Petersburg", "Novosibirsk"] },
  { name: "India", lat: 20.5937, lng: 78.9629, cities: ["Mumbai", "Delhi", "Bangalore"] },
  { name: "Germany", lat: 51.1657, lng: 10.4515, cities: ["Berlin", "Munich", "Hamburg"] },
  { name: "France", lat: 46.2276, lng: 2.2137, cities: ["Paris", "Lyon", "Marseille"] },
  { name: "Japan", lat: 36.2048, lng: 138.2529, cities: ["Tokyo", "Osaka", "Kyoto"] },
  { name: "Brazil", lat: -14.2350, lng: -51.9253, cities: ["São Paulo", "Rio de Janeiro", "Brasília"] },
  { name: "Australia", lat: -25.2744, lng: 133.7751, cities: ["Sydney", "Melbourne", "Brisbane"] },
];

export default function ThreatSimulatorEnhanced() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const circlesRef = useRef<L.Circle[]>([]);

  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const [threatLevel, setThreatLevel] = useState(50);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<SimulationEvent | null>(null);
  const [showMap, setShowMap] = useState(true);
  const [fullscreenMap, setFullscreenMap] = useState(false);
  const [countryStats, setCountryStats] = useState<CountryThreatData[]>([]);
  const [heatmapMode, setHeatmapMode] = useState(false);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainer.current) return;

    if (!map.current) {
      map.current = L.map(mapContainer.current).setView([20, 0], 2);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current);
    }

    return () => {
      // Cleanup on unmount
    };
  }, []);

  // Update map with threat markers
  useEffect(() => {
    if (!map.current) return;

    // Clear old markers and circles
    markersRef.current.forEach((marker) => marker.remove());
    circlesRef.current.forEach((circle) => circle.remove());
    markersRef.current = [];
    circlesRef.current = [];

    // Add new markers for recent events
    events.slice(-20).forEach((event) => {
      const color =
        event.severity > 80
          ? "#ff6b6b"
          : event.severity > 60
            ? "#ff9500"
            : event.severity > 40
              ? "#ffd700"
              : "#4ade80";

      // Create custom icon
      const icon = L.divIcon({
        html: `
          <div style="
            background-color: ${color};
            width: 24px;
            height: 24px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 0 10px ${color};
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
            color: white;
          ">
            ⚠
          </div>
        `,
        iconSize: [24, 24],
        className: "threat-marker",
      });

      const marker = L.marker([event.latitude, event.longitude], { icon }).addTo(map.current!);

      marker.bindPopup(`
        <div style="font-size: 12px;">
          <strong>${event.type}</strong><br/>
          Severity: ${event.severity.toFixed(1)}<br/>
          ${event.city}, ${event.country}<br/>
          ${new Date(event.timestamp).toLocaleTimeString()}
        </div>
      `);

      markersRef.current.push(marker);

      // Add heatmap circles if enabled
      if (heatmapMode) {
        const circle = L.circle([event.latitude, event.longitude], {
          color: color,
          fillColor: color,
          fillOpacity: 0.2,
          radius: (event.severity / 100) * 500000,
          weight: 2,
        }).addTo(map.current!);

        circlesRef.current.push(circle);
      }
    });
  }, [events, heatmapMode]);

  // Generate threat event
  const generateEvent = (): SimulationEvent => {
    const threatType = threatTypes[Math.floor(Math.random() * threatTypes.length)];
    const country = countries[Math.floor(Math.random() * countries.length)];
    const city = country.cities[Math.floor(Math.random() * country.cities.length)];
    const severity = Math.random() * (threatLevel / 100) * 100;

    // Add some variance to coordinates
    const lat = country.lat + (Math.random() - 0.5) * 5;
    const lng = country.lng + (Math.random() - 0.5) * 5;

    return {
      id: `threat_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
      type: threatType,
      severity: Math.min(100, severity),
      latitude: lat,
      longitude: lng,
      confidence: Math.random() * 0.5 + 0.5,
      description: `${threatType} attack detected from ${city}, ${country.name}`,
      country: country.name,
      city: city,
    };
  };

  const startSimulation = () => {
    setIsRunning(true);
    setEvents([]);
    setTimeElapsed(0);
    setCountryStats([]);
    toast.success("Threat simulation started");
  };

  const pauseSimulation = () => {
    setIsRunning(false);
    toast.info("Simulation paused");
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setEvents([]);
    setTimeElapsed(0);
    setThreatLevel(50);
    setCountryStats([]);
    toast.success("Simulation reset");
  };

  // Auto-generate events when running
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);

      // Generate 1-3 events per interval based on threat level
      const eventCount = Math.floor((threatLevel / 100) * 3) + 1;
      const newEvents = Array.from({ length: eventCount }, () => generateEvent());

      setEvents((prev) => {
        const updated = [...prev, ...newEvents].slice(-100); // Keep last 100 events

        // Update country statistics
        const stats: Record<string, CountryThreatData> = {};
        updated.forEach((event) => {
          if (!stats[event.country]) {
            const country = countries.find((c) => c.name === event.country);
            stats[event.country] = {
              country: event.country,
              threatCount: 0,
              severity: 0,
              latitude: country?.lat || 0,
              longitude: country?.lng || 0,
            };
          }
          stats[event.country].threatCount++;
          stats[event.country].severity += event.severity;
        });

        setCountryStats(Object.values(stats));
        return updated;
      });
    }, 2000 / speed);

    return () => clearInterval(interval);
  }, [isRunning, speed, threatLevel]);

  // Prepare chart data
  const chartData = Array.from({ length: 10 }, (_, i) => ({
    time: `T-${10 - i}`,
    threats: Math.floor(Math.random() * (threatLevel / 10)) + 5,
    severity: Math.floor(Math.random() * (threatLevel / 5)) + 10,
  }));

  const getThreatColor = (severity: number) => {
    if (severity > 80) return "text-red-400 bg-red-500/20";
    if (severity > 60) return "text-orange-400 bg-orange-500/20";
    if (severity > 40) return "text-yellow-400 bg-yellow-500/20";
    return "text-green-400 bg-green-500/20";
  };

  const getThreatBgColor = (severity: number) => {
    if (severity > 80) return "bg-red-500/10 border-red-500/50";
    if (severity > 60) return "bg-orange-500/10 border-orange-500/50";
    if (severity > 40) return "bg-yellow-500/10 border-yellow-500/50";
    return "bg-green-500/10 border-green-500/50";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Zap className="w-8 h-8 text-accent" />
            Enhanced Threat Simulator
          </h1>
          <p className="text-muted-foreground mt-2">Real-time threat generation with live geographical mapping</p>
        </div>

        {/* Controls */}
        <Card className="bg-card border-border/50 p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-4 items-center">
              <Button
                onClick={isRunning ? pauseSimulation : startSimulation}
                className="bg-accent hover:bg-accent/90"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start
                  </>
                )}
              </Button>

              <Button onClick={resetSimulation} variant="outline">
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>

              <Button
                onClick={() => setShowMap(!showMap)}
                variant={showMap ? "default" : "outline"}
                className={showMap ? "bg-accent" : ""}
              >
                {showMap ? (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Hide Map
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4 mr-2" />
                    Show Map
                  </>
                )}
              </Button>

              <Button
                onClick={() => setHeatmapMode(!heatmapMode)}
                variant={heatmapMode ? "default" : "outline"}
                className={heatmapMode ? "bg-accent" : ""}
              >
                <MapPin className="w-4 h-4 mr-2" />
                {heatmapMode ? "Heatmap On" : "Heatmap Off"}
              </Button>

              <div className="flex-1 min-w-64">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Threat Level</label>
                  <span className="text-sm font-semibold text-accent">{threatLevel}%</span>
                </div>
                <Slider
                  value={[threatLevel]}
                  onValueChange={(value) => setThreatLevel(value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>

              <div className="flex-1 min-w-64">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Simulation Speed</label>
                  <span className="text-sm font-semibold text-accent">{speed}x</span>
                </div>
                <Slider
                  value={[speed]}
                  onValueChange={(value) => setSpeed(value[0])}
                  min={0.5}
                  max={3}
                  step={0.5}
                  className="w-full"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="p-3 bg-background rounded border border-border/50">
                <p className="text-xs text-muted-foreground">Time Elapsed</p>
                <p className="text-lg font-bold mt-1 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-accent" />
                  {timeElapsed}s
                </p>
              </div>

              <div className="p-3 bg-background rounded border border-border/50">
                <p className="text-xs text-muted-foreground">Total Events</p>
                <p className="text-lg font-bold text-accent mt-1">{events.length}</p>
              </div>

              <div className="p-3 bg-background rounded border border-border/50">
                <p className="text-xs text-muted-foreground">Avg Severity</p>
                <p className="text-lg font-bold text-orange-400 mt-1">
                  {events.length > 0 ? (events.reduce((sum, e) => sum + e.severity, 0) / events.length).toFixed(1) : 0}
                </p>
              </div>

              <div className="p-3 bg-background rounded border border-border/50">
                <p className="text-xs text-muted-foreground">Countries</p>
                <p className="text-lg font-bold text-cyan-400 mt-1">{countryStats.length}</p>
              </div>

              <div className="p-3 bg-background rounded border border-border/50">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-bold mt-1 flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${isRunning ? "bg-green-400 animate-pulse" : "bg-gray-400"}`} />
                  {isRunning ? "Running" : "Stopped"}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Map Section */}
        {showMap && (
          <Card className={`bg-card border-border/50 overflow-hidden ${fullscreenMap ? "fixed inset-0 z-50" : ""}`}>
            <div className="relative">
              {fullscreenMap && (
                <Button
                  onClick={() => setFullscreenMap(false)}
                  className="absolute top-4 right-4 z-10 bg-accent hover:bg-accent/90"
                >
                  Exit Fullscreen
                </Button>
              )}

              <div
                ref={mapContainer}
                className={`w-full ${fullscreenMap ? "h-screen" : "h-96"} bg-background`}
                style={{ borderRadius: "8px" }}
              />

              {!fullscreenMap && (
                <Button
                  onClick={() => setFullscreenMap(true)}
                  className="absolute bottom-4 right-4 bg-accent hover:bg-accent/90"
                  size="sm"
                >
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Fullscreen
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card border-border/50 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              Threat Activity
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #00d9ff" }} />
                <Legend />
                <Area type="monotone" dataKey="threats" stroke="#00d9ff" fill="#00d9ff" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-accent" />
              Severity Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #00d9ff" }} />
                <Legend />
                <Line type="monotone" dataKey="severity" stroke="#ff6b6b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Country Statistics */}
        {countryStats.length > 0 && (
          <Card className="bg-card border-border/50 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent" />
              Threat Origins by Country
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {countryStats
                .sort((a, b) => b.threatCount - a.threatCount)
                .slice(0, 9)
                .map((stat) => (
                  <div key={stat.country} className="p-4 bg-background rounded border border-border/50">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold">{stat.country}</h4>
                      <Badge className="bg-accent/20 text-accent">{stat.threatCount}</Badge>
                    </div>

                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Avg Severity</span>
                        <span className="font-semibold">
                          {(stat.severity / stat.threatCount).toFixed(1)}/100
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Coordinates</span>
                        <span className="font-mono text-xs">
                          {stat.latitude.toFixed(2)}°, {stat.longitude.toFixed(2)}°
                        </span>
                      </div>

                      <div className="mt-2 pt-2 border-t border-border/50">
                        <div className="w-full h-2 bg-background rounded overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              stat.severity / stat.threatCount > 80
                                ? "bg-red-500"
                                : stat.severity / stat.threatCount > 60
                                  ? "bg-orange-500"
                                  : stat.severity / stat.threatCount > 40
                                    ? "bg-yellow-500"
                                    : "bg-green-500"
                            }`}
                            style={{ width: `${(stat.severity / stat.threatCount) / 100 * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        )}

        {/* Events List */}
        <Card className="bg-card border-border/50 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Recent Threat Events ({events.length})
          </h3>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {events.length === 0 ? (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No events yet. Start the simulation to generate threats.</p>
              </div>
            ) : (
              events
                .slice()
                .reverse()
                .map((event) => (
                  <button
                    key={event.id}
                    onClick={() => {
                      setSelectedEvent(event);
                      if (map.current) {
                        map.current.setView([event.latitude, event.longitude], 6);
                      }
                    }}
                    className={`w-full p-3 rounded border transition-all text-left ${
                      selectedEvent?.id === event.id
                        ? "border-accent bg-accent/10"
                        : `border-border/50 ${getThreatBgColor(event.severity)} hover:border-accent/50`
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className={getThreatColor(event.severity)}>{event.type}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          event.severity > 80
                            ? "text-red-400"
                            : event.severity > 60
                              ? "text-orange-400"
                              : event.severity > 40
                                ? "text-yellow-400"
                                : "text-green-400"
                        }
                      >
                        {event.severity.toFixed(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  </button>
                ))
            )}
          </div>
        </Card>

        {/* Event Details */}
        {selectedEvent && (
          <Card className="bg-card border-accent/50 border-2 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent" />
              Event Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Threat Type</p>
                  <Badge className={getThreatColor(selectedEvent.severity)}>{selectedEvent.type}</Badge>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Severity Score</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-background rounded overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          selectedEvent.severity > 80
                            ? "bg-red-500"
                            : selectedEvent.severity > 60
                              ? "bg-orange-500"
                              : selectedEvent.severity > 40
                                ? "bg-yellow-500"
                                : "bg-green-500"
                        }`}
                        style={{ width: `${selectedEvent.severity}%` }}
                      />
                    </div>
                    <span className="font-semibold min-w-12">{selectedEvent.severity.toFixed(1)}/100</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Confidence</p>
                  <p className="font-semibold">{(selectedEvent.confidence * 100).toFixed(1)}%</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Location
                  </p>
                  <p className="font-semibold text-sm">
                    {selectedEvent.city}, {selectedEvent.country}
                  </p>
                  <p className="font-mono text-xs text-accent">
                    {selectedEvent.latitude.toFixed(4)}°, {selectedEvent.longitude.toFixed(4)}°
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Timestamp
                  </p>
                  <p className="font-semibold text-sm">{new Date(selectedEvent.timestamp).toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground mb-2">Description</p>
              <p className="text-sm">{selectedEvent.description}</p>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
