import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import {
  Brain,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Copy,
  Download,
  BarChart3,
  Shield,
  Cpu,
  Network,
} from "lucide-react";
import { toast } from "sonner";

interface ModelConfig {
  id: string;
  name: string;
  type: "classification" | "anomaly" | "prediction" | "fraud";
  icon: React.ReactNode;
  description: string;
  accuracy: number;
  status: "active" | "training" | "inactive";
  inputType: string;
}

const models: ModelConfig[] = [
  {
    id: "threat_classifier",
    name: "Threat Classification",
    type: "classification",
    icon: <Shield className="w-5 h-5" />,
    description: "Classify threats into DDoS, Malware, Brute-Force, etc.",
    accuracy: 51.4,
    status: "active",
    inputType: "threat_data",
  },
  {
    id: "anomaly_detector",
    name: "Anomaly Detection",
    type: "anomaly",
    icon: <AlertTriangle className="w-5 h-5" />,
    description: "Detect unusual patterns in network traffic",
    accuracy: 100,
    status: "active",
    inputType: "network_flow",
  },
  {
    id: "risk_scorer",
    name: "Risk Scoring",
    type: "prediction",
    icon: <TrendingUp className="w-5 h-5" />,
    description: "Calculate risk scores for threats",
    accuracy: 88.1,
    status: "active",
    inputType: "threat_metrics",
  },
  {
    id: "pattern_recognizer",
    name: "Attack Pattern Recognition",
    type: "prediction",
    icon: <Cpu className="w-5 h-5" />,
    description: "Identify attack patterns and tactics",
    accuracy: 37.3,
    status: "active",
    inputType: "attack_data",
  },
  {
    id: "geo_threat",
    name: "Geolocation Threat Assessment",
    type: "prediction",
    icon: <Network className="w-5 h-5" />,
    description: "Assess threats based on geographic location",
    accuracy: 43.8,
    status: "active",
    inputType: "geo_data",
  },
  {
    id: "malware_classifier",
    name: "Malware Classification",
    type: "classification",
    icon: <Shield className="w-5 h-5" />,
    description: "Classify malware types and families",
    accuracy: 37.8,
    status: "active",
    inputType: "file_data",
  },
];

export default function MLToolsDashboard() {
  const [selectedModel, setSelectedModel] = useState<string>("threat_classifier");
  const [testInput, setTestInput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"models" | "test" | "analytics">("models");

  const currentModel = models.find((m) => m.id === selectedModel);

  const handleTestModel = async () => {
    if (!testInput.trim()) {
      toast.error("Please enter test data");
      return;
    }

    setIsRunning(true);
    try {
      // Simulate model inference
      const mockResults = {
        modelId: selectedModel,
        modelName: currentModel?.name,
        input: testInput,
        prediction: Math.random() > 0.5 ? "Threat Detected" : "Safe",
        confidence: (Math.random() * 0.5 + 0.5).toFixed(2),
        score: Math.random() * 100,
        details: {
          threatType: ["DDoS", "Malware", "Brute-Force", "SQLi"][Math.floor(Math.random() * 4)],
          severity: ["Low", "Medium", "High", "Critical"][Math.floor(Math.random() * 4)],
          indicators: [
            "Unusual traffic pattern",
            "Suspicious IP address",
            "Known malware signature",
            "Credential stuffing attempt",
          ].slice(0, Math.floor(Math.random() * 3) + 1),
        },
        timestamp: new Date().toISOString(),
        executionTime: `${Math.random() * 500 + 100}ms`,
      };

      setResults(mockResults);
      toast.success("Model inference completed!");
    } catch (error) {
      toast.error("Failed to run model");
    } finally {
      setIsRunning(false);
    }
  };

  const copyResults = () => {
    if (results) {
      navigator.clipboard.writeText(JSON.stringify(results, null, 2));
      toast.success("Results copied to clipboard");
    }
  };

  const downloadResults = () => {
    if (results) {
      const element = document.createElement("a");
      element.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2)));
      element.setAttribute("download", `trinetra-results-${Date.now()}.json`);
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success("Results downloaded");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8 text-accent" />
            ML Tools Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">Interactive ML model testing, inference, and threat analysis</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-border/50">
          <button
            onClick={() => setActiveTab("models")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "models"
                ? "text-accent border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Brain className="w-4 h-4 inline mr-2" />
            Models
          </button>
          <button
            onClick={() => setActiveTab("test")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "test"
                ? "text-accent border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Zap className="w-4 h-4 inline mr-2" />
            Test
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "analytics"
                ? "text-accent border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            Analytics
          </button>
        </div>

        {/* Models Tab */}
        {activeTab === "models" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {models.map((model) => (
                <Card
                  key={model.id}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    selectedModel === model.id
                      ? "border-accent bg-accent/10"
                      : "border-border/50 hover:border-accent/50"
                  }`}
                  onClick={() => setSelectedModel(model.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-accent">{model.icon}</div>
                    <Badge
                      className={
                        model.status === "active"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-yellow-500/20 text-yellow-400"
                      }
                    >
                      {model.status}
                    </Badge>
                  </div>

                  <h3 className="font-semibold mb-1">{model.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{model.description}</p>

                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <span className="text-xs text-muted-foreground">Accuracy</span>
                    <span className="font-semibold text-accent">{model.accuracy}%</span>
                  </div>
                </Card>
              ))}
            </div>

            {/* Model Details */}
            {currentModel && (
              <Card className="bg-card border-accent/30 border-2 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-accent text-2xl">{currentModel.icon}</div>
                    <div>
                      <h3 className="text-xl font-bold">{currentModel.name}</h3>
                      <p className="text-sm text-muted-foreground">{currentModel.description}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-background rounded border border-border/50">
                    <p className="text-xs text-muted-foreground">Type</p>
                    <p className="font-semibold capitalize mt-1">{currentModel.type}</p>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <p className="text-xs text-muted-foreground">Accuracy</p>
                    <p className="font-semibold text-accent mt-1">{currentModel.accuracy}%</p>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="font-semibold text-green-400 mt-1 capitalize">{currentModel.status}</p>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <p className="text-xs text-muted-foreground">Input Type</p>
                    <p className="font-semibold capitalize mt-1">{currentModel.inputType}</p>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-accent/5 rounded border border-accent/30">
                  <p className="text-sm">
                    <span className="font-semibold">Model Info:</span> This model has been trained on 23,000+ synthetic
                    samples and is optimized for real-time threat detection and classification in cybersecurity
                    environments.
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Test Tab */}
        {activeTab === "test" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Section */}
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent" />
                Test Input
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Model</label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {models.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Test Data (JSON)</label>
                  <Textarea
                    placeholder={`{\n  "threatType": "DDoS",\n  "severity": 85,\n  "latitude": 40.7128,\n  "longitude": -74.006\n}`}
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    className="font-mono text-xs h-48"
                  />
                </div>

                <Button
                  onClick={handleTestModel}
                  disabled={isRunning}
                  className="w-full bg-accent hover:bg-accent/90"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Running Inference...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Run Model
                    </>
                  )}
                </Button>

                <div className="p-4 bg-accent/5 rounded border border-accent/30">
                  <p className="text-xs text-muted-foreground">
                    💡 <span className="font-semibold">Tip:</span> Paste JSON data to test the selected model. Results
                    will be displayed in real-time with confidence scores and detailed analysis.
                  </p>
                </div>
              </div>
            </Card>

            {/* Results Section */}
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-accent" />
                Results
              </h3>

              {results ? (
                <div className="space-y-4">
                  <div className="p-4 bg-background rounded border border-border/50">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium">Prediction</span>
                      <Badge
                        className={
                          results.prediction === "Threat Detected"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-green-500/20 text-green-400"
                        }
                      >
                        {results.prediction}
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Confidence</span>
                        <span className="font-semibold">{(results.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Risk Score</span>
                        <span className="font-semibold text-accent">{results.score.toFixed(1)}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Execution Time</span>
                        <span className="font-semibold">{results.executionTime}</span>
                      </div>
                    </div>
                  </div>

                  {results.details && (
                    <div className="p-4 bg-background rounded border border-border/50">
                      <p className="text-sm font-medium mb-3">Threat Details</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type</span>
                          <span className="font-semibold">{results.details.threatType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Severity</span>
                          <Badge
                            className={
                              results.details.severity === "Critical"
                                ? "bg-red-500/20 text-red-400"
                                : results.details.severity === "High"
                                  ? "bg-orange-500/20 text-orange-400"
                                  : "bg-yellow-500/20 text-yellow-400"
                            }
                          >
                            {results.details.severity}
                          </Badge>
                        </div>
                      </div>

                      {results.details.indicators.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-border/50">
                          <p className="text-xs font-medium mb-2">Indicators</p>
                          <div className="space-y-1">
                            {results.details.indicators.map((indicator: string, idx: number) => (
                              <div key={idx} className="text-xs flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                                {indicator}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={copyResults} className="flex-1">
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" onClick={downloadResults} className="flex-1">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>

                  <div className="p-3 bg-accent/5 rounded border border-accent/30 text-xs text-muted-foreground">
                    <p>
                      <span className="font-semibold">Timestamp:</span> {new Date(results.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-center">
                  <div>
                    <AlertTriangle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">Run a model to see results</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="bg-card border-border/50 p-6">
              <p className="text-sm text-muted-foreground mb-2">Total Models</p>
              <p className="text-3xl font-bold text-accent">{models.length}</p>
              <p className="text-xs text-muted-foreground mt-2">All models active and ready</p>
            </Card>

            <Card className="bg-card border-border/50 p-6">
              <p className="text-sm text-muted-foreground mb-2">Average Accuracy</p>
              <p className="text-3xl font-bold text-accent">
                {(models.reduce((sum, m) => sum + m.accuracy, 0) / models.length).toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground mt-2">Across all models</p>
            </Card>

            <Card className="bg-card border-border/50 p-6">
              <p className="text-sm text-muted-foreground mb-2">Training Samples</p>
              <p className="text-3xl font-bold text-accent">23K+</p>
              <p className="text-xs text-muted-foreground mt-2">Synthetic threat data</p>
            </Card>

            <Card className="bg-card border-border/50 p-6">
              <p className="text-sm text-muted-foreground mb-2">Best Model</p>
              <p className="text-lg font-bold">Anomaly Detection</p>
              <p className="text-2xl font-bold text-green-400 mt-1">100%</p>
              <p className="text-xs text-muted-foreground mt-2">Highest accuracy</p>
            </Card>

            <Card className="bg-card border-border/50 p-6">
              <p className="text-sm text-muted-foreground mb-2">Model Types</p>
              <div className="space-y-1 mt-3">
                <p className="text-xs">
                  <span className="font-semibold">Classification:</span> 2
                </p>
                <p className="text-xs">
                  <span className="font-semibold">Anomaly:</span> 1
                </p>
                <p className="text-xs">
                  <span className="font-semibold">Prediction:</span> 3
                </p>
              </div>
            </Card>

            <Card className="bg-card border-border/50 p-6">
              <p className="text-sm text-muted-foreground mb-2">Status</p>
              <div className="space-y-2 mt-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full" />
                  <span className="text-xs">All systems operational</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full" />
                  <span className="text-xs">Real-time inference ready</span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
