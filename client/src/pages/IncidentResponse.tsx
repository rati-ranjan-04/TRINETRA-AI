import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, AlertTriangle, Clock, CheckCircle, Pause } from "lucide-react";

interface Incident {
  id: number;
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "investigating" | "contained" | "resolved";
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;
  evidence: string[];
}

const mockIncidents: Incident[] = [
  {
    id: 1,
    title: "Suspicious SSH Login Attempts",
    description: "Multiple failed SSH login attempts detected from external IP",
    severity: "high",
    status: "investigating",
    createdAt: new Date("2026-07-15T10:00:00"),
    updatedAt: new Date("2026-07-15T14:30:00"),
    assignedTo: "Security Team",
    evidence: ["SSH logs", "IP reputation check", "Firewall logs"],
  },
  {
    id: 2,
    title: "Unusual Network Traffic Spike",
    description: "Abnormal outbound traffic detected on port 443",
    severity: "medium",
    status: "investigating",
    createdAt: new Date("2026-07-15T08:15:00"),
    updatedAt: new Date("2026-07-15T12:45:00"),
    assignedTo: "Network Team",
    evidence: ["Network flow data", "IDS alerts"],
  },
  {
    id: 3,
    title: "File Integrity Check Failed",
    description: "Critical system files have been modified unexpectedly",
    severity: "critical",
    status: "open",
    createdAt: new Date("2026-07-15T06:00:00"),
    updatedAt: new Date("2026-07-15T06:00:00"),
    evidence: ["File hashes", "Audit logs"],
  },
  {
    id: 4,
    title: "Unauthorized API Access Attempt",
    description: "Multiple API calls from unknown source detected",
    severity: "high",
    status: "contained",
    createdAt: new Date("2026-07-14T22:30:00"),
    updatedAt: new Date("2026-07-15T02:15:00"),
    assignedTo: "API Security",
    evidence: ["API logs", "Rate limiting applied"],
  },
];

const severityColors = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-green-500/20 text-green-400 border-green-500/30",
};

const statusIcons = {
  open: AlertTriangle,
  investigating: Clock,
  contained: Pause,
  resolved: CheckCircle,
};

const statusColors = {
  open: "bg-red-500/20 text-red-400",
  investigating: "bg-yellow-500/20 text-yellow-400",
  contained: "bg-blue-500/20 text-blue-400",
  resolved: "bg-green-500/20 text-green-400",
};

export default function IncidentResponse() {
  const [incidents, setIncidents] = useState<Incident[]>(mockIncidents);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filteredIncidents = filterStatus === "all"
    ? incidents
    : incidents.filter((i) => i.status === filterStatus);

  const handleStatusChange = (incidentId: number, newStatus: string) => {
    setIncidents((prev) =>
      prev.map((i) =>
        i.id === incidentId
          ? {
              ...i,
              status: newStatus as any,
              updatedAt: new Date(),
            }
          : i
      )
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Incident Response Centre</h1>
            <p className="text-muted-foreground mt-2">
              Track and manage security incidents through the complete workflow
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Plus className="w-4 h-4 mr-2" />
                New Incident
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border/50">
              <DialogHeader>
                <DialogTitle>Create New Incident</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input placeholder="Incident title" className="mt-2 bg-background border-border/50" />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Detailed description"
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Severity</label>
                    <Select>
                      <SelectTrigger className="mt-2 bg-background border-border/50">
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border/50">
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <Select>
                      <SelectTrigger className="mt-2 bg-background border-border/50">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border/50">
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="investigating">Investigating</SelectItem>
                        <SelectItem value="contained">Contained</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  Create Incident
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Total Incidents</p>
            <p className="text-3xl font-bold mt-2">{incidents.length}</p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Open</p>
            <p className="text-3xl font-bold mt-2 text-red-400">
              {incidents.filter((i) => i.status === "open").length}
            </p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Investigating</p>
            <p className="text-3xl font-bold mt-2 text-yellow-400">
              {incidents.filter((i) => i.status === "investigating").length}
            </p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Resolved</p>
            <p className="text-3xl font-bold mt-2 text-green-400">
              {incidents.filter((i) => i.status === "resolved").length}
            </p>
          </Card>
        </div>

        {/* Filter */}
        <Card className="bg-card border-border/50 p-4">
          <label className="text-sm font-medium">Filter by Status</label>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full mt-2 bg-background border-border/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border/50">
              <SelectItem value="all">All Incidents</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="contained">Contained</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </Card>

        {/* Incidents List */}
        <div className="space-y-3">
          {filteredIncidents.map((incident) => {
            const StatusIcon = statusIcons[incident.status];
            return (
              <Card
                key={incident.id}
                className="bg-card border-border/50 p-6 hover:border-accent/50 transition-colors cursor-pointer"
                onClick={() => setSelectedIncident(incident)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <StatusIcon className="w-5 h-5 text-accent" />
                      <h3 className="text-lg font-semibold">{incident.title}</h3>
                      <Badge className={`${severityColors[incident.severity]}`}>
                        {incident.severity.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm mb-3">{incident.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Created: {incident.createdAt.toLocaleString()}</span>
                      <span>Updated: {incident.updatedAt.toLocaleString()}</span>
                      {incident.assignedTo && <span>Assigned to: {incident.assignedTo}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge className={`${statusColors[incident.status]}`}>
                      {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                    </Badge>
                    <Select
                      value={incident.status}
                      onValueChange={(value) => handleStatusChange(incident.id, value)}
                    >
                      <SelectTrigger className="w-32 text-xs bg-background border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border/50">
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="investigating">Investigating</SelectItem>
                        <SelectItem value="contained">Contained</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Evidence */}
                {incident.evidence.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <p className="text-xs font-medium mb-2">Evidence:</p>
                    <div className="flex flex-wrap gap-2">
                      {incident.evidence.map((item, idx) => (
                        <Badge key={idx} variant="outline" className="border-border/50">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Incident Details Modal */}
        {selectedIncident && (
          <Dialog open={!!selectedIncident} onOpenChange={() => setSelectedIncident(null)}>
            <DialogContent className="bg-card border-border/50 max-w-2xl">
              <DialogHeader>
                <DialogTitle>{selectedIncident.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="mt-1">{selectedIncident.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Severity</p>
                    <Badge className={`mt-1 ${severityColors[selectedIncident.severity]}`}>
                      {selectedIncident.severity.toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                    <Badge className={`mt-1 ${statusColors[selectedIncident.status]}`}>
                      {selectedIncident.status.charAt(0).toUpperCase() +
                        selectedIncident.status.slice(1)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Evidence</p>
                  <div className="mt-2 space-y-2">
                    {selectedIncident.evidence.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2 bg-background rounded border border-border/50 text-sm"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  Add Evidence
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </DashboardLayout>
  );
}
