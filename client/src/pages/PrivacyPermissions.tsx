import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  MapPin,
  Camera,
  Mic,
  Upload,
  Smartphone,
  Wifi,
  Bell,
  Clock,
  Share2,
  Lock,
  Eye,
  Shield,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

interface PermissionSetting {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  explanation: string;
}

interface ConsentRecord {
  date: string;
  action: string;
  status: 'granted' | 'denied' | 'revoked';
}

export default function PrivacyPermissions() {
  const [permissions, setPermissions] = useState<PermissionSetting[]>([
    {
      id: 'location',
      name: 'Location Access',
      description: 'Allow TRINETRA to access your device location',
      icon: <MapPin className="w-5 h-5" />,
      enabled: true,
      explanation: 'Used for geo-aware threat detection and regional threat analysis',
    },
    {
      id: 'camera',
      name: 'Camera Access',
      description: 'Allow TRINETRA to access your camera',
      icon: <Camera className="w-5 h-5" />,
      enabled: false,
      explanation: 'Used for video-based threat analysis and incident documentation',
    },
    {
      id: 'microphone',
      name: 'Microphone Access',
      description: 'Allow TRINETRA to access your microphone',
      icon: <Mic className="w-5 h-5" />,
      enabled: true,
      explanation: 'Used for voice input to the AI assistant and threat reporting',
    },
    {
      id: 'files',
      name: 'File Upload',
      description: 'Allow TRINETRA to access your files',
      icon: <Upload className="w-5 h-5" />,
      enabled: true,
      explanation: 'Used for file analysis and malware detection',
    },
    {
      id: 'device',
      name: 'Device Telemetry',
      description: 'Allow TRINETRA to collect device information',
      icon: <Smartphone className="w-5 h-5" />,
      enabled: true,
      explanation: 'Collects device health, OS info, and security status for analysis',
    },
    {
      id: 'network',
      name: 'Network Telemetry',
      description: 'Allow TRINETRA to monitor network activity',
      icon: <Wifi className="w-5 h-5" />,
      enabled: true,
      explanation: 'Monitors network traffic for threat detection and analysis',
    },
    {
      id: 'notifications',
      name: 'Notifications',
      description: 'Allow TRINETRA to send notifications',
      icon: <Bell className="w-5 h-5" />,
      enabled: true,
      explanation: 'Sends real-time alerts for detected threats and security events',
    },
    {
      id: 'retention',
      name: 'Extended Data Retention',
      description: 'Allow TRINETRA to retain data for 90 days',
      icon: <Clock className="w-5 h-5" />,
      enabled: false,
      explanation: 'Enables historical analysis and trend detection (default: 30 days)',
    },
    {
      id: 'thirdparty',
      name: 'Third-Party Sharing',
      description: 'Allow TRINETRA to share data with security partners',
      icon: <Share2 className="w-5 h-5" />,
      enabled: false,
      explanation: 'Shares threat intelligence with trusted security partners',
    },
  ]);

  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>([
    {
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      action: 'Location Access',
      status: 'granted',
    },
    {
      date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      action: 'File Upload',
      status: 'granted',
    },
    {
      date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      action: 'Camera Access',
      status: 'denied',
    },
  ]);

  const [dataMinimization, setDataMinimization] = useState(true);
  const [anonymization, setAnonymization] = useState(true);
  const [encryption, setEncryption] = useState(true);

  const togglePermission = (id: string) => {
    setPermissions(
      permissions.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      )
    );
    toast.success('Permission updated');
  };

  const handleExportData = () => {
    toast.success('Data export initiated. Check your email for the download link.');
  };

  const handleDeleteData = () => {
    if (window.confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
      toast.success('Data deletion initiated. Your data will be permanently deleted within 30 days.');
    }
  };

  const getStatusIcon = (status: string) => {
    return status === 'granted' ? (
      <CheckCircle2 className="w-4 h-4 text-green-500" />
    ) : status === 'denied' ? (
      <AlertCircle className="w-4 h-4 text-red-500" />
    ) : (
      <AlertCircle className="w-4 h-4 text-yellow-500" />
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Privacy & Permissions Centre</h1>
          <p className="text-muted-foreground mt-2">
            Control how TRINETRA accesses your data and manages your privacy
          </p>
        </div>

        {/* Permissions */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">User Permissions</h2>

          <div className="grid gap-4">
            {permissions.map((permission) => (
              <Card key={permission.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="text-accent mt-1">{permission.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{permission.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {permission.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        💡 {permission.explanation}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={permission.enabled}
                    onCheckedChange={() => togglePermission(permission.id)}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Data Protection */}
        <Card className="p-6 border-accent/20 bg-accent/5">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" />
            Data Protection Settings
          </h2>

          <div className="space-y-4">
            {[
              {
                id: 'minimization',
                label: 'Data Minimization',
                description: 'Only collect data necessary for security analysis',
                value: dataMinimization,
                setValue: setDataMinimization,
              },
              {
                id: 'anonymization',
                label: 'Anonymization',
                description: 'Anonymize personal identifiers in threat reports',
                value: anonymization,
                setValue: setAnonymization,
              },
              {
                id: 'encryption',
                label: 'End-to-End Encryption',
                description: 'Encrypt all data in transit and at rest',
                value: encryption,
                setValue: setEncryption,
              },
            ].map((setting) => (
              <div key={setting.id} className="flex items-start justify-between p-3 bg-background rounded-lg border border-border/50">
                <div>
                  <p className="font-medium">{setting.label}</p>
                  <p className="text-sm text-muted-foreground">{setting.description}</p>
                </div>
                <Checkbox
                  checked={setting.value}
                  onCheckedChange={() => setting.setValue(!setting.value)}
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Consent Records */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Consent Records</h2>

          <Card className="overflow-hidden">
            <div className="divide-y divide-border/50">
              {consentRecords.map((record, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(record.status)}
                    <div>
                      <p className="font-medium">{record.action}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    record.status === 'granted'
                      ? 'bg-green-500/10 text-green-500'
                      : record.status === 'denied'
                        ? 'bg-red-500/10 text-red-500'
                        : 'bg-yellow-500/10 text-yellow-500'
                  }`}>
                    {record.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Data Management */}
        <Card className="p-6 border-border/50">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Data Management
          </h2>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleExportData}
            >
              <Download className="w-4 h-4 mr-2" />
              Export My Data
            </Button>
            <p className="text-xs text-muted-foreground">
              Download a copy of all your data in a portable format
            </p>

            <Button
              variant="destructive"
              className="w-full justify-start mt-4"
              onClick={handleDeleteData}
            >
              <Trash className="w-4 h-4 mr-2" />
              Delete All Data
            </Button>
            <p className="text-xs text-muted-foreground">
              Permanently delete all your data (irreversible after 30 days)
            </p>
          </div>
        </Card>

        {/* Privacy Notice */}
        <Card className="p-4 bg-background/50 border-border/50">
          <div className="flex gap-3">
            <Lock className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-1">Privacy Commitment</p>
              <p>
                TRINETRA is committed to protecting your privacy. All data is encrypted,
                anonymized where possible, and never sold to third parties. You have full
                control over your permissions and can revoke them at any time.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

// Missing icon import
const Download = ({ className }: { className: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const Trash = ({ className }: { className: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);
