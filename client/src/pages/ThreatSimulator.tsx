import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { trpc } from "@/lib/trpc";
import {
  Play,
  Pause,
  RotateCcw,
  Zap,
  TrendingUp,
  AlertTriangle,
  MapPin,
  Clock,
  Loader2,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";
import { toast } from "sonner";

interface SimulationEvent {
  id: string;
  timestamp: number;
  type: string;
  severity: number;
  latitude: number;
  longitude: number;
  confidence: number;
  description: string;
}

export default function ThreatSimulator() {
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const [threatLevel, setThreatLevel] = useState(50);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<SimulationEvent | null>(null);

  const threatTypes = ["DDoS", "Malware", "Brute-Force", "SQLi", "Phishing", "Port-Scan", "Ransomware", "Botnet"];

  const startSimulation = () => {
    setIsRunning(true);
    setEvents([]);
    setTimeElapsed(0);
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
    toast.success("Simulation reset");
  };

  // Simulate threat events
  const generateEvent = (): SimulationEvent => {
    const threatType = threatTypes[Math.floor(Math.random() * threatTypes.length)];
    const severity = Math.random() * (threatLevel / 100) * 100;

    return {
      id: `threat_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
      type: threatType,
      severity: Math.min(100, severity),
      latitude: 40.7128 + (Math.random() - 0.5) * 10,
      longitude: -74.006 + (Math.random() - 0.5) * 10,
      confidence: Math.random() * 0.5 + 0.5,
      description: `${threatType} attack detected from ${["US", "UK", "CN", "RU", "IN"][Math.floor(Math.random() * 5)]}`,
    };
  };

  // Auto-generate events when running
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);

      // Generate 1-3 events per interval based on threat level
      const eventCount = Math.floor((threatLevel / 100) * 3) + 1;
      const newEvents = Array.from({ length: eventCount }, () => generateEvent());

      setEvents((prev) => [...prev, ...newEvents].slice(-50)); // Keep last 50 events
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
            Threat Simulator
          </h1>
          <p className="text-muted-foreground mt-2">Real-time threat event generation and ML model testing</p>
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-bold mt-1 flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${isRunning ? "bg-green-400 animate-pulse" : "bg-gray-400"}`} />
                  {isRunning ? "Running" : "Stopped"}
                </p>
              </div>
            </div>
          </div>
        </Card>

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
                    onClick={() => setSelectedEvent(event)}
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
            <h3 className="text-lg font-semibold mb-4">Event Details</h3>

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

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Event ID</p>
                  <p className="font-mono text-xs text-accent">{selectedEvent.id}</p>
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
