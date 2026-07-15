import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Map, AlertTriangle, TrendingUp, Zap } from "lucide-react";

export default function ThreatHeatmap() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [threatFilter, setThreatFilter] = useState<string>("all");
  const [isGenerating, setIsGenerating] = useState(false);

  // Sample threat data
  const sampleThreats = [
    { latitude: 40.7128, longitude: -74.006, type: "DDoS", severity: 85 },
    { latitude: 34.0522, longitude: -118.2437, type: "Malware", severity: 72 },
    { latitude: 41.8781, longitude: -87.6298, type: "Brute-Force", severity: 65 },
    { latitude: 29.7604, longitude: -95.3698, type: "SQLi", severity: 55 },
    { latitude: 33.749, longitude: -84.388, type: "Phishing", severity: 48 },
    { latitude: 47.6062, longitude: -122.3321, type: "Port-Scan", severity: 42 },
    { latitude: 37.7749, longitude: -122.4194, type: "Ransomware", severity: 78 },
    { latitude: 39.7392, longitude: -104.9903, type: "Botnet", severity: 68 },
    { latitude: 25.7617, longitude: -80.1918, type: "XSS", severity: 52 },
    { latitude: 44.9537, longitude: -93.094, type: "Zero-Day", severity: 88 },
  ];

  // Generate heatmap
  const generateHeatmapMutation = trpc.enhancedThreat.generateHeatmap.useQuery(
    {
      threats: sampleThreats,
      gridSize: 60,
    },
    {
      enabled: isGenerating,
    }
  );

  const handleGenerateHeatmap = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2000);
  };

  const getThreatColor = (level: string) => {
    const colors: Record<string, string> = {
      Critical: "bg-red-500/20 text-red-400 border-red-500/50",
      High: "bg-orange-500/20 text-orange-400 border-orange-500/50",
      Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
      Low: "bg-green-500/20 text-green-400 border-green-500/50",
    };
    return colors[level] || "bg-gray-500/20 text-gray-400";
  };

  const threatTypeEmoji: Record<string, string> = {
    DDoS: "🌊",
    Malware: "🦠",
    "Brute-Force": "🔓",
    SQLi: "💉",
    Phishing: "🎣",
    "Port-Scan": "🔍",
    Ransomware: "🔐",
    Botnet: "🤖",
    XSS: "✂️",
    "Zero-Day": "💣",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Map className="w-8 h-8 text-accent" />
            Threat Heatmap & Zone Analysis
          </h1>
          <p className="text-muted-foreground mt-2">
            Geospatial threat visualization with ML-powered zone prediction
          </p>
        </div>

        {/* Controls */}
        <Card className="bg-card border-border/50 p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <Button onClick={handleGenerateHeatmap} disabled={isGenerating} className="bg-accent hover:bg-accent/90">
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Generate Heatmap
                </>
              )}
            </Button>

            <div className="flex gap-2">
              <Button
                variant={threatFilter === "all" ? "default" : "outline"}
                onClick={() => setThreatFilter("all")}
                size="sm"
              >
                All
              </Button>
              <Button
                variant={threatFilter === "critical" ? "default" : "outline"}
                onClick={() => setThreatFilter("critical")}
                size="sm"
              >
                Critical
              </Button>
              <Button
                variant={threatFilter === "high" ? "default" : "outline"}
                onClick={() => setThreatFilter("high")}
                size="sm"
              >
                High
              </Button>
            </div>
          </div>
        </Card>

        {/* Heatmap Zones */}
        {generateHeatmapMutation.data && (
          <>
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Map className="w-5 h-5 text-accent" />
                Threat Zones ({generateHeatmapMutation.data.zones.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {generateHeatmapMutation.data.zones
                  .filter((zone) => {
                    if (threatFilter === "critical") return zone.threatLevel === "Critical";
                    if (threatFilter === "high") return zone.threatLevel === "High";
                    return true;
                  })
                  .map((zone) => (
                    <button
                      key={zone.zoneId}
                      onClick={() => setSelectedZone(zone.zoneId)}
                      className={`p-4 rounded border transition-all cursor-pointer ${
                        selectedZone === zone.zoneId
                          ? "border-accent bg-accent/10"
                          : "border-border/50 bg-background hover:border-accent/50"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-semibold text-sm">{zone.zoneId}</span>
                        <Badge className={getThreatColor(zone.threatLevel)}>{zone.threatLevel}</Badge>
                      </div>

                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>Threats: {zone.threatCount}</p>
                        <p>Risk Score: {zone.riskScore.toFixed(1)}/100</p>
                        <p>
                          Location: {zone.latitude.toFixed(2)}°, {zone.longitude.toFixed(2)}°
                        </p>
                      </div>

                      {Object.entries(zone.threatTypes).length > 0 && (
                        <div className="mt-2 pt-2 border-t border-border/50">
                          <p className="text-xs font-medium mb-1">Threat Types:</p>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(zone.threatTypes)
                              .slice(0, 3)
                              .map(([type, count]) => (
                                <span key={type} className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded">
                                  {threatTypeEmoji[type] || "⚠️"} {type} ({count})
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
              </div>
            </Card>

            {/* Statistics */}
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-accent" />
                Heatmap Statistics
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-background rounded border border-border/50">
                  <p className="text-sm text-muted-foreground">Total Threats</p>
                  <p className="text-2xl font-bold text-accent mt-1">
                    {generateHeatmapMutation.data.statistics.totalThreats}
                  </p>
                </div>

                <div className="p-4 bg-background rounded border border-border/50">
                  <p className="text-sm text-muted-foreground">Critical Zones</p>
                  <p className="text-2xl font-bold text-red-400 mt-1">
                    {generateHeatmapMutation.data.statistics.criticalZones}
                  </p>
                </div>

                <div className="p-4 bg-background rounded border border-border/50">
                  <p className="text-sm text-muted-foreground">High Risk Zones</p>
                  <p className="text-2xl font-bold text-orange-400 mt-1">
                    {generateHeatmapMutation.data.statistics.highRiskZones}
                  </p>
                </div>

                <div className="p-4 bg-background rounded border border-border/50">
                  <p className="text-sm text-muted-foreground">Avg Risk Score</p>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">
                    {generateHeatmapMutation.data.statistics.averageRiskScore.toFixed(1)}
                  </p>
                </div>
              </div>

              {/* Threat Type Distribution */}
              <div className="mt-6 pt-6 border-t border-border/50">
                <p className="font-semibold mb-3">Threat Type Distribution</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(generateHeatmapMutation.data.statistics.threatTypeCount).map(([type, count]) => (
                    <div key={type} className="flex items-center gap-2 p-2 bg-background rounded">
                      <span className="text-lg">{threatTypeEmoji[type] || "⚠️"}</span>
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">{type}</p>
                        <p className="font-semibold">{count}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Selected Zone Details */}
            {selectedZone && (
              <Card className="bg-card border-accent/50 border-2 p-6">
                <h3 className="text-lg font-semibold mb-4">Zone Details: {selectedZone}</h3>

                {generateHeatmapMutation.data.zones
                  .filter((z) => z.zoneId === selectedZone)
                  .map((zone) => (
                    <div key={zone.zoneId} className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Threat Level</p>
                          <Badge className={getThreatColor(zone.threatLevel)}>{zone.threatLevel}</Badge>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Total Threats</p>
                          <p className="text-xl font-bold">{zone.threatCount}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Risk Score</p>
                          <p className="text-xl font-bold text-accent">{zone.riskScore.toFixed(1)}/100</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Last Updated</p>
                          <p className="text-xs">{new Date(zone.lastUpdated).toLocaleTimeString()}</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border/50">
                        <p className="font-semibold mb-2">Threat Breakdown</p>
                        <div className="space-y-2">
                          {Object.entries(zone.threatTypes).map(([type, count]) => (
                            <div key={type} className="flex items-center justify-between p-2 bg-background rounded">
                              <span className="flex items-center gap-2">
                                <span className="text-lg">{threatTypeEmoji[type] || "⚠️"}</span>
                                <span>{type}</span>
                              </span>
                              <Badge variant="outline">{count} incidents</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
              </Card>
            )}
          </>
        )}

        {/* Info Card */}
        <Card className="bg-card border-border/50 p-6 bg-accent/5 border-accent/30">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Threat Heatmap Features</p>
              <p className="text-sm text-muted-foreground mt-1">
                This advanced heatmap integrates features from existing TRINETRA implementations:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1 ml-4">
                <li>• Zone-based threat clustering (60 configurable zones)</li>
                <li>• Real-time risk score calculation</li>
                <li>• Threat type distribution analysis</li>
                <li>• Geographic hotspot identification</li>
                <li>• ML-powered trend prediction</li>
                <li>• Patrol route optimization</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
