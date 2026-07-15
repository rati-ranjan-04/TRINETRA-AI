import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Trash2, Archive, Eye } from "lucide-react";

interface Alert {
  id: number;
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  type: "threat" | "anomaly" | "compliance" | "performance";
  timestamp: Date;
  read: boolean;
  source: string;
}

const mockAlerts: Alert[] = [
  {
    id: 1,
    title: "Critical: DDoS Attack Detected",
    description: "Large-scale DDoS attack targeting port 443 detected from multiple sources",
    severity: "critical",
    type: "threat",
    timestamp: new Date(Date.now() - 5 * 60000),
    read: false,
    source: "IDS",
  },
  {
    id: 2,
    title: "High: Unauthorized API Access",
    description: "Multiple failed authentication attempts from unknown IP address",
    severity: "high",
    type: "threat",
    timestamp: new Date(Date.now() - 15 * 60000),
    read: false,
    source: "WAF",
  },
  {
    id: 3,
    title: "Medium: Unusual Network Traffic",
    description: "Abnormal outbound traffic pattern detected on internal network",
    severity: "medium",
    type: "anomaly",
    timestamp: new Date(Date.now() - 30 * 60000),
    read: true,
    source: "Network Monitor",
  },
  {
    id: 4,
    title: "High: SSL Certificate Expiring",
    description: "SSL certificate for api.example.com expires in 7 days",
    severity: "high",
    type: "compliance",
    timestamp: new Date(Date.now() - 2 * 3600000),
    read: true,
    source: "Certificate Manager",
  },
  {
    id: 5,
    title: "Medium: Database Performance Degradation",
    description: "Database query response time increased by 45% in the last hour",
    severity: "medium",
    type: "performance",
    timestamp: new Date(Date.now() - 4 * 3600000),
    read: true,
    source: "Performance Monitor",
  },
];

const severityColors = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-green-500/20 text-green-400 border-green-500/30",
};

const typeColors = {
  threat: "bg-red-500/20 text-red-400",
  anomaly: "bg-blue-500/20 text-blue-400",
  compliance: "bg-purple-500/20 text-purple-400",
  performance: "bg-yellow-500/20 text-yellow-400",
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");

  const filteredAlerts = alerts.filter((alert) => {
    const typeMatch = filterType === "all" || alert.type === filterType;
    const severityMatch = filterSeverity === "all" || alert.severity === filterSeverity;
    return typeMatch && severityMatch;
  });

  const unreadCount = alerts.filter((a) => !a.read).length;
  const criticalCount = alerts.filter((a) => a.severity === "critical").length;

  const handleMarkAsRead = (id: number) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a))
    );
  };

  const handleDeleteAlert = (id: number) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleMarkAllAsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Alerts & Notifications</h1>
            <p className="text-muted-foreground mt-2">
              Real-time security alerts and system notifications
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              onClick={handleMarkAllAsRead}
              className="border-border/50"
            >
              Mark All as Read
            </Button>
          )}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Total Alerts</p>
            <p className="text-3xl font-bold mt-2">{alerts.length}</p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Unread</p>
            <p className="text-3xl font-bold mt-2 text-accent">{unreadCount}</p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Critical</p>
            <p className="text-3xl font-bold mt-2 text-red-400">{criticalCount}</p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Last 24 Hours</p>
            <p className="text-3xl font-bold mt-2">
              {alerts.filter((a) => a.timestamp.getTime() > Date.now() - 86400000).length}
            </p>
          </Card>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-card border-border/50 p-4">
            <label className="text-sm font-medium">Filter by Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full mt-2 px-3 py-2 bg-background border border-border/50 rounded text-sm"
            >
              <option value="all">All Types</option>
              <option value="threat">Threat</option>
              <option value="anomaly">Anomaly</option>
              <option value="compliance">Compliance</option>
              <option value="performance">Performance</option>
            </select>
          </Card>
          <Card className="bg-card border-border/50 p-4">
            <label className="text-sm font-medium">Filter by Severity</label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="w-full mt-2 px-3 py-2 bg-background border border-border/50 rounded text-sm"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </Card>
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <Card className="bg-card border-border/50 p-12 text-center">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No alerts match your filters</p>
            </Card>
          ) : (
            filteredAlerts.map((alert) => (
              <Card
                key={alert.id}
                className={`bg-card border-border/50 p-6 hover:border-accent/50 transition-colors ${
                  !alert.read ? "border-accent/50 bg-accent/5" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0 mt-1">
                    <Bell className="w-5 h-5 text-accent" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className={`font-semibold ${!alert.read ? "text-accent" : ""}`}>
                          {alert.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {alert.description}
                        </p>
                      </div>
                      {!alert.read && (
                        <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-2" />
                      )}
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-2 flex-wrap mt-3">
                      <Badge className={`${severityColors[alert.severity]}`}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      <Badge className={`${typeColors[alert.type]}`}>
                        {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {alert.source}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {formatTime(alert.timestamp)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!alert.read && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMarkAsRead(alert.id)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="text-muted-foreground hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Alert Settings Info */}
        <Card className="bg-card border-border/50 p-6">
          <h3 className="font-semibold mb-3">Alert Settings</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Configure which alerts you receive and how you're notified. You can manage notification
            preferences in your account settings.
          </p>
          <Button variant="outline" className="border-border/50">
            Configure Alert Rules
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
}
