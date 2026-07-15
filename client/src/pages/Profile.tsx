import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Lock, Bell, Shield, LogOut } from "lucide-react";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "Rathi Ranjan Mohapatra",
    email: "rathi@example.com",
    role: "Security Analyst",
    organization: "TRINETRA Security",
    department: "Threat Intelligence",
    phone: "+1 (555) 123-4567",
    joinDate: "2024-01-15",
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: true,
    threatAlerts: true,
    weeklyReports: true,
    darkMode: true,
    twoFactorAuth: true,
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">User Profile</h1>
          <p className="text-muted-foreground mt-2">
            Manage your account settings and preferences
          </p>
        </div>

        {/* Profile Card */}
        <Card className="bg-card border-border/50 p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-accent to-accent/50 rounded-lg flex items-center justify-center">
                <User className="w-12 h-12 text-accent-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{profile.name}</h2>
                <p className="text-muted-foreground">{profile.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className="bg-accent/20 text-accent">{profile.role}</Badge>
                  <Badge variant="outline" className="border-border/50">
                    {profile.organization}
                  </Badge>
                </div>
              </div>
            </div>
            <Button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {isEditing ? "Save Changes" : "Edit Profile"}
            </Button>
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="account" className="space-y-4">
          <TabsList className="bg-background border border-border/50 p-1">
            <TabsTrigger value="account" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Account
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="permissions" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Permissions
            </TabsTrigger>
          </TabsList>

          {/* Account Tab */}
          <TabsContent value="account" className="space-y-4">
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Account Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                  <Input
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    disabled={!isEditing}
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <Input
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                    disabled={!isEditing}
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Organization
                  </label>
                  <Input
                    value={profile.organization}
                    onChange={(e) =>
                      setProfile({ ...profile, organization: e.target.value })
                    }
                    disabled={!isEditing}
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Department
                  </label>
                  <Input
                    value={profile.department}
                    onChange={(e) =>
                      setProfile({ ...profile, department: e.target.value })
                    }
                    disabled={!isEditing}
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <Input
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    disabled={!isEditing}
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Role</label>
                  <Input
                    value={profile.role}
                    disabled
                    className="mt-2 bg-background border-border/50"
                  />
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-border/50">
                <p className="text-xs text-muted-foreground">
                  Member since {new Date(profile.joinDate).toLocaleDateString()}
                </p>
              </div>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-4">
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Password & Security</h3>
              <div className="space-y-4">
                <Button variant="outline" className="w-full border-border/50 justify-start">
                  <Lock className="w-4 h-4 mr-2" />
                  Change Password
                </Button>
                <Button variant="outline" className="w-full border-border/50 justify-start">
                  <Shield className="w-4 h-4 mr-2" />
                  Two-Factor Authentication
                </Button>
              </div>
            </Card>

            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Active Sessions</h3>
              <div className="space-y-3">
                <div className="p-4 bg-background rounded border border-border/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Current Session</p>
                      <p className="text-xs text-muted-foreground">
                        Chrome on macOS • 192.0.2.123
                      </p>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                  </div>
                </div>
                <div className="p-4 bg-background rounded border border-border/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Mobile App</p>
                      <p className="text-xs text-muted-foreground">
                        iOS Safari • 192.0.2.124
                      </p>
                    </div>
                    <Button size="sm" variant="ghost" className="text-red-400">
                      Sign Out
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                {Object.entries(preferences).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-background rounded border border-border/50">
                    <label className="text-sm font-medium capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </label>
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          [key]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded"
                    />
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="space-y-4">
            <Card className="bg-card border-border/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Data & Privacy</h3>
              <div className="space-y-4">
                <div className="p-4 bg-background rounded border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Location Data</p>
                    <Badge className="bg-green-500/20 text-green-400">Allowed</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used for threat map and regional analysis
                  </p>
                </div>
                <div className="p-4 bg-background rounded border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Device Telemetry</p>
                    <Badge className="bg-yellow-500/20 text-yellow-400">Pending</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Device health and security metrics
                  </p>
                </div>
                <div className="p-4 bg-background rounded border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Third-Party API Sharing</p>
                    <Badge className="bg-red-500/20 text-red-400">Disabled</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Data sharing with external security services
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Danger Zone */}
        <Card className="bg-card border-border/50 border-red-500/30 p-6">
          <h3 className="text-lg font-semibold mb-4 text-red-400">Danger Zone</h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10 justify-start">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out All Devices
            </Button>
            <Button variant="outline" className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10 justify-start">
              Delete Account
            </Button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
