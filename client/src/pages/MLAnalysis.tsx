import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Brain, TrendingUp, AlertTriangle } from "lucide-react";

export default function MLAnalysis() {
  const [selectedTelemetry, setSelectedTelemetry] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Sample telemetry data
  const sampleTelemetry = {
    ddos: {
      name: "DDoS Attack Pattern",
      data: {
        packetSize: 64,
        packetRate: 50000,
        protocol: "UDP",
        sourcePort: 12345,
        destPort: 443,
        payloadEntropy: 3.2,
        ttl: 64,
        flagsSet: 0,
        fragmented: 0,
        geoDistanceKm: 5000,
        ipReputationScore: 10,
        asnSuspicious: 1,
        concurrentConnections: 500,
        bytesTransferred: 1000000,
        durationSeconds: 60,
      },
    },
    bruteforce: {
      name: "Brute-Force Attack",
      data: {
        packetSize: 256,
        packetRate: 100,
        protocol: "TCP",
        sourcePort: 54321,
        destPort: 22,
        payloadEntropy: 4.5,
        ttl: 64,
        flagsSet: 2,
        fragmented: 0,
        geoDistanceKm: 8000,
        ipReputationScore: 20,
        asnSuspicious: 1,
        concurrentConnections: 100,
        bytesTransferred: 50000,
        durationSeconds: 300,
      },
    },
    portScan: {
      name: "Port Scanning",
      data: {
        packetSize: 64,
        packetRate: 1000,
        protocol: "TCP",
        sourcePort: 12345,
        destPort: 80,
        payloadEntropy: 2.1,
        ttl: 64,
        flagsSet: 2,
        fragmented: 0,
        geoDistanceKm: 3000,
        ipReputationScore: 30,
        asnSuspicious: 1,
        concurrentConnections: 50,
        bytesTransferred: 10000,
        durationSeconds: 120,
      },
    },
    normal: {
      name: "Normal Traffic",
      data: {
        packetSize: 1024,
        packetRate: 10,
        protocol: "TCP",
        sourcePort: 54321,
        destPort: 443,
        payloadEntropy: 6.8,
        ttl: 64,
        flagsSet: 2,
        fragmented: 0,
        geoDistanceKm: 100,
        ipReputationScore: 90,
        asnSuspicious: 0,
        concurrentConnections: 5,
        bytesTransferred: 100000,
        durationSeconds: 60,
      },
    },
  };

  // Get model info
  const modelInfoQuery = trpc.threatAnalysis.getModelInfo.useQuery();

  // Analyze telemetry mutation
  const analyzeTelemetryMutation = trpc.threatAnalysis.analyzeTelemetry.useQuery(
    selectedTelemetry ? sampleTelemetry[selectedTelemetry as keyof typeof sampleTelemetry].data : (undefined as any),
    {
      enabled: !!selectedTelemetry,
    }
  );

  const handleAnalyze = (telemetryKey: string) => {
    setSelectedTelemetry(telemetryKey);
    setIsAnalyzing(true);
    setTimeout(() => setIsAnalyzing(false), 2000);
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore > 80) return "text-red-400";
    if (riskScore > 60) return "text-orange-400";
    if (riskScore > 40) return "text-yellow-400";
    return "text-green-400";
  };

  const getThreatBadgeColor = (threatType: string) => {
    const colors: Record<string, string> = {
      DDoS: "bg-red-500/20 text-red-400",
      "Brute-Force": "bg-orange-500/20 text-orange-400",
      "Port-Scan": "bg-yellow-500/20 text-yellow-400",
      Malware: "bg-red-500/20 text-red-400",
      Normal: "bg-green-500/20 text-green-400",
    };
    return colors[threatType] || "bg-gray-500/20 text-gray-400";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8 text-accent" />
            ML-Powered Threat Analysis
          </h1>
          <p className="text-muted-foreground mt-2">
            Real-time threat detection using trained machine learning models
          </p>
        </div>

        {/* Model Status */}
        {modelInfoQuery.data && (
          <Card className="bg-card border-border/50 p-6">
            <h3 className="text-lg font-semibold mb-4">Active ML Models</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {modelInfoQuery.data.models.map((model, idx) => (
                <div key={idx} className="p-4 bg-background rounded border border-border/50">
                  <p className="font-medium text-sm">{model.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{model.type}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs">Accuracy</span>
                    <span className="text-sm font-semibold text-accent">
                      {(model.accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Analysis Samples */}
        <Card className="bg-card border-border/50 p-6">
          <h3 className="text-lg font-semibold mb-4">Test Threat Scenarios</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(sampleTelemetry).map(([key, value]) => (
              <button
                key={key}
                onClick={() => handleAnalyze(key)}
                className="p-4 bg-background rounded border border-border/50 hover:border-accent/50 transition-colors text-left"
              >
                <p className="font-medium">{value.name}</p>
                <p className="text-xs text-muted-foreground mt-1">Click to analyze</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Analysis Results */}
        {analyzeTelemetryMutation.data && (
          <Card className="bg-card border-border/50 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-accent" />
                Analysis Results
              </h3>
              {isAnalyzing && (
                <Loader2 className="w-4 h-4 animate-spin text-accent" />
              )}
            </div>

            <div className="space-y-4">
              {/* Threat Type */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Detected Threat Type</p>
                <div className="flex items-center gap-3 mt-2">
                  <Badge className={getThreatBadgeColor(analyzeTelemetryMutation.data.prediction.threatType)}>
                    {analyzeTelemetryMutation.data.prediction.threatType}
                  </Badge>
                  <span className="text-sm">
                    Confidence: {(analyzeTelemetryMutation.data.prediction.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Risk Score */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Risk Score</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex-1">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-accent h-2 rounded-full transition-all"
                        style={{ width: `${analyzeTelemetryMutation.data.prediction.riskScore}%` }}
                      />
                    </div>
                  </div>
                  <span className={`text-lg font-bold ${getRiskColor(analyzeTelemetryMutation.data.prediction.riskScore)}`}>
                    {analyzeTelemetryMutation.data.prediction.riskScore.toFixed(1)}/100
                  </span>
                </div>
              </div>

              {/* Anomaly Score */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Anomaly Detection Score</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex-1">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-orange-500 h-2 rounded-full transition-all"
                        style={{ width: `${analyzeTelemetryMutation.data.prediction.anomalyScore}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-lg font-bold text-orange-400">
                    {analyzeTelemetryMutation.data.prediction.anomalyScore.toFixed(1)}/100
                  </span>
                </div>
              </div>

              {/* Attack Pattern */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Recognized Attack Pattern</p>
                <p className="mt-2 font-semibold">{analyzeTelemetryMutation.data.prediction.attackPattern}</p>
              </div>

              {/* Geo Threat */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Geographic Threat Level</p>
                <Badge className="mt-2 bg-yellow-500/20 text-yellow-400">
                  {analyzeTelemetryMutation.data.prediction.geoThreatLevel}
                </Badge>
              </div>

              {/* Malware Type */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Malware Classification</p>
                <p className="mt-2 font-semibold">{analyzeTelemetryMutation.data.prediction.malwareType}</p>
              </div>

              {/* Flow Classification */}
              <div className="p-4 bg-background rounded border border-border/50">
                <p className="text-sm font-medium text-muted-foreground">Network Flow Classification</p>
                <Badge
                  className={
                    analyzeTelemetryMutation.data.prediction.flowClassification === "Attack"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-green-500/20 text-green-400"
                  }
                >
                  {analyzeTelemetryMutation.data.prediction.flowClassification}
                </Badge>
              </div>

              {/* Timestamp */}
              <div className="text-xs text-muted-foreground pt-4 border-t border-border/50">
                Analyzed at: {new Date(analyzeTelemetryMutation.data.timestamp).toLocaleString()}
              </div>
            </div>
          </Card>
        )}

        {/* ML Info */}
        <Card className="bg-card border-border/50 p-6 bg-accent/5 border-accent/30">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">ML Model Information</p>
              <p className="text-sm text-muted-foreground mt-1">
                TRINETRA AI uses 7 trained machine learning models for threat detection:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1 ml-4">
                <li>• Threat Classification (XGBoost)</li>
                <li>• Anomaly Detection (Random Forest)</li>
                <li>• Risk Scoring (Gradient Boosting)</li>
                <li>• Attack Pattern Recognition (XGBoost)</li>
                <li>• Geolocation Threat Assessment (Random Forest)</li>
                <li>• Malware Classification (XGBoost)</li>
                <li>• Network Flow Classification (Gradient Boosting)</li>
              </ul>
              <p className="text-xs text-muted-foreground mt-3">
                Models trained on 23,000+ synthetic threat samples. All predictions are real-time and integrated with the threat map.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
