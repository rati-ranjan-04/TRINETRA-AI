import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  AlertTriangle,
  Shield,
  TrendingUp,
  Clock,
  MapPin,
  Zap,
  Activity,
  Server,
} from "lucide-react";

// Mock data for charts
const threatData = [
  { name: "Mon", threats: 12, blocked: 10 },
  { name: "Tue", threats: 19, blocked: 15 },
  { name: "Wed", threats: 15, blocked: 12 },
  { name: "Thu", threats: 25, blocked: 22 },
  { name: "Fri", threats: 22, blocked: 20 },
  { name: "Sat", threats: 18, blocked: 16 },
  { name: "Sun", threats: 14, blocked: 12 },
];

const threatTypeData = [
  { name: "DDoS", value: 35, color: "hsl(180 100% 50%)" },
  { name: "Brute Force", value: 25, color: "hsl(39 100% 50%)" },
  { name: "Malware", value: 20, color: "hsl(0 84% 60%)" },
  { name: "Phishing", value: 15, color: "hsl(200 100% 50%)" },
  { name: "Other", value: 5, color: "hsl(270 100% 50%)" },
];

const recentIncidents = [
  {
    id: 1,
    title: "Suspicious SSH Login Attempts",
    severity: "high",
    time: "2 hours ago",
    status: "investigating",
  },
  {
    id: 2,
    title: "Unusual Network Traffic Spike",
    severity: "medium",
    time: "4 hours ago",
    status: "investigating",
  },
  {
    id: 3,
    title: "File Integrity Check Failed",
    severity: "critical",
    time: "6 hours ago",
    status: "open",
  },
  {
    id: 4,
    title: "Unauthorized API Access Attempt",
    severity: "high",
    time: "8 hours ago",
    status: "contained",
  },
];

const severityColors = {
  critical: "text-red-500",
  high: "text-orange-500",
  medium: "text-yellow-500",
  low: "text-green-500",
};

const statusBadges = {
  open: "bg-red-500/20 text-red-400",
  investigating: "bg-yellow-500/20 text-yellow-400",
  contained: "bg-blue-500/20 text-blue-400",
  resolved: "bg-green-500/20 text-green-400",
};

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Security Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Real-time threat monitoring and security intelligence
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-border/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Security Score</p>
                <p className="text-3xl font-bold mt-2">92/100</p>
              </div>
              <Shield className="w-12 h-12 text-accent opacity-20" />
            </div>
            <div className="mt-4 w-full bg-muted rounded-full h-2">
              <div className="bg-accent h-2 rounded-full" style={{ width: "92%" }} />
            </div>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Active Threats</p>
                <p className="text-3xl font-bold mt-2">24</p>
              </div>
              <AlertTriangle className="w-12 h-12 text-orange-500 opacity-20" />
            </div>
            <p className="text-xs text-muted-foreground mt-4">+3 in last hour</p>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Events Blocked</p>
                <p className="text-3xl font-bold mt-2">156</p>
              </div>
              <Zap className="w-12 h-12 text-accent opacity-20" />
            </div>
            <p className="text-xs text-muted-foreground mt-4">This week</p>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Uptime</p>
                <p className="text-3xl font-bold mt-2">99.8%</p>
              </div>
              <Activity className="w-12 h-12 text-green-500 opacity-20" />
            </div>
            <p className="text-xs text-muted-foreground mt-4">Last 30 days</p>
          </Card>
        </div>

        {/* Risk Scores */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-card border-border/50 p-6">
            <h3 className="font-semibold mb-4">Device Risk Score</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Risk Level</span>
                <span className="text-lg font-bold text-green-500">Low</span>
              </div>
              <Progress value={15} className="h-2" />
              <p className="text-xs text-muted-foreground">15/100</p>
            </div>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <h3 className="font-semibold mb-4">Network Risk Score</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Risk Level</span>
                <span className="text-lg font-bold text-yellow-500">Medium</span>
              </div>
              <Progress value={45} className="h-2" />
              <p className="text-xs text-muted-foreground">45/100</p>
            </div>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <h3 className="font-semibold mb-4">Regional Threat Score</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Risk Level</span>
                <span className="text-lg font-bold text-orange-500">High</span>
              </div>
              <Progress value={68} className="h-2" />
              <p className="text-xs text-muted-foreground">68/100</p>
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="bg-card border-border/50 p-6 lg:col-span-2">
            <h3 className="font-semibold mb-4">Threat Activity (7 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={threatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(218 33% 20%)" />
                <XAxis stroke="hsl(0 0% 70%)" />
                <YAxis stroke="hsl(0 0% 70%)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(218 33% 12%)",
                    border: "1px solid hsl(218 33% 20%)",
                  }}
                />
                <Bar dataKey="threats" fill="hsl(0 84% 60%)" name="Detected" />
                <Bar dataKey="blocked" fill="hsl(180 100% 50%)" name="Blocked" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <h3 className="font-semibold mb-4">Threat Types</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={threatTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name} ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {threatTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Recent Incidents */}
        <Card className="bg-card border-border/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Recent Incidents</h3>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>

          <div className="space-y-3">
            {recentIncidents.map((incident) => (
              <div
                key={incident.id}
                className="flex items-center justify-between p-4 bg-background rounded-lg border border-border/50 hover:border-accent/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <AlertTriangle
                      className={`w-5 h-5 ${severityColors[incident.severity as keyof typeof severityColors]}`}
                    />
                    <div>
                      <p className="font-medium">{incident.title}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3" />
                        {incident.time}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${statusBadges[incident.status as keyof typeof statusBadges]}`}
                  >
                    {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* System Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-card border-border/50 p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Server className="w-5 h-5" />
              System Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Threat Intelligence Feed</span>
                <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">ML Model Status</span>
                <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                  Running
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Device Telemetry</span>
                <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400">
                  Pending
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">API Connections</span>
                <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                  Connected
                </span>
              </div>
            </div>
          </Card>

          <Card className="bg-card border-border/50 p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Location & Environment
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Your Location</p>
                <p className="font-medium">San Francisco, CA, USA</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">IP Address</p>
                <p className="font-medium">192.0.2.123</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weather</p>
                <p className="font-medium">Partly Cloudy, 72°F</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Local Time</p>
                <p className="font-medium">2:45 PM PST</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
