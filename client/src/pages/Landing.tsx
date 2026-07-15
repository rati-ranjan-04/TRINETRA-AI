import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import {
  Shield,
  Map,
  Brain,
  Lock,
  Zap,
  BarChart3,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Use useEffect to avoid setState during render
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-card">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-accent" />
            <span className="text-xl font-bold">TRINETRA AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => startLogin()}
              className="text-foreground hover:text-accent"
            >
              Login
            </Button>
            <Button
              onClick={() => startLogin()}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  Intelligent Vision.
                  <br />
                  <span className="text-accent">Continuous Protection.</span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  TRINETRA AI combines real-time threat detection, machine learning
                  intrusion detection, and AI-powered cybersecurity guidance to protect
                  you from emerging threats.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  onClick={() => startLogin()}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 text-base"
                >
                  Start Free Trial
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-accent text-accent hover:bg-accent/10"
                >
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center gap-8 pt-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-accent" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-accent" />
                  <span>Enterprise-grade security</span>
                </div>
              </div>
            </div>

            {/* Hero Visualization */}
            <div className="relative h-96 md:h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent rounded-lg blur-3xl" />
              <div className="relative bg-card border border-accent/30 rounded-lg p-8 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Security Score</span>
                    <span className="text-accent font-bold">92/100</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-accent h-2 rounded-full" style={{ width: "92%" }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="bg-background rounded p-3 border border-border/50">
                    <div className="text-2xl font-bold text-accent">24</div>
                    <div className="text-xs text-muted-foreground">Active Threats</div>
                  </div>
                  <div className="bg-background rounded p-3 border border-border/50">
                    <div className="text-2xl font-bold text-accent">3</div>
                    <div className="text-xs text-muted-foreground">Critical Alerts</div>
                  </div>
                  <div className="bg-background rounded p-3 border border-border/50">
                    <div className="text-2xl font-bold text-accent">156</div>
                    <div className="text-xs text-muted-foreground">Events Blocked</div>
                  </div>
                  <div className="bg-background rounded p-3 border border-border/50">
                    <div className="text-2xl font-bold text-accent">99.8%</div>
                    <div className="text-xs text-muted-foreground">Uptime</div>
                  </div>
                </div>

                <div className="pt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span>Real-time threat monitoring active</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-accent/50" />
                    <span>Last update: 2 minutes ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Enterprise-Grade Security Features</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive cybersecurity protection powered by AI and machine learning
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Map,
                title: "Live Cyber Threat Map",
                description:
                  "Real-time visualization of threats within 30km radius with animated markers and heatmaps",
              },
              {
                icon: Brain,
                title: "ML-Powered IDS",
                description:
                  "Machine learning intrusion detection system trained on cybersecurity datasets",
              },
              {
                icon: Lock,
                title: "Privacy First",
                description:
                  "Granular permission controls and user-consented data collection",
              },
              {
                icon: Zap,
                title: "Real-Time Alerts",
                description:
                  "Instant notifications for critical threats with actionable recommendations",
              },
              {
                icon: BarChart3,
                title: "Risk Correlation",
                description:
                  "Advanced threat correlation engine combining multiple intelligence sources",
              },
              {
                icon: AlertTriangle,
                title: "Incident Response",
                description:
                  "Structured incident tracking with Open → Investigating → Contained → Resolved workflow",
              },
            ].map((feature, idx) => (
              <Card
                key={idx}
                className="bg-card border-border/50 hover:border-accent/50 transition-all hover:shadow-lg hover:shadow-accent/10 p-6"
              >
                <feature.icon className="w-12 h-12 text-accent mb-4" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="py-20 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl font-bold">TRINETRA Universal AI Assistant</h2>
              <p className="text-lg text-muted-foreground">
                Your intelligent cybersecurity companion powered by multimodal AI. Ask questions
                about threats, get incident response guidance, analyze files, and more.
              </p>

              <ul className="space-y-3">
                {[
                  "Cybersecurity expertise and threat analysis",
                  "Live internet search for current threats",
                  "Multimodal input: text, images, audio, video, documents",
                  "File analysis and malware detection",
                  "Incident response guidance",
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Button
                size="lg"
                onClick={() => startLogin()}
                className="bg-accent text-accent-foreground hover:bg-accent/90 w-full sm:w-auto"
              >
                Try AI Assistant
              </Button>
            </div>

            <div className="bg-card border border-accent/30 rounded-lg p-8 space-y-4">
              <div className="space-y-3">
                <div className="bg-background rounded p-4 border border-border/50">
                  <p className="text-sm">
                    "What are the latest CVEs affecting my infrastructure?"
                  </p>
                </div>
                <div className="bg-accent/10 rounded p-4 border border-accent/30">
                  <p className="text-sm">
                    Based on current threat intelligence, here are the top CVEs affecting your
                    region...
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border/50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Protect Your Infrastructure?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join enterprises worldwide using TRINETRA AI for comprehensive cybersecurity
            protection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => startLogin()}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Start Free Trial
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-accent text-accent hover:bg-accent/10"
            >
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 text-center text-muted-foreground">
        <div className="container mx-auto px-4">
          <p>&copy; 2026 TRINETRA AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
