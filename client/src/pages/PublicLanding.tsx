import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import {
  Shield,
  Zap,
  Brain,
  MapPin,
  AlertCircle,
  Lock,
  BarChart3,
  Smartphone,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function PublicLanding() {
  const { user, isAuthenticated, loading } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // If user is authenticated, show dashboard link
  if (isAuthenticated && !loading) {
    return (
      <div className="min-h-screen bg-background">
        <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-accent" />
              <span className="font-bold text-xl">TRINETRA AI</span>
            </div>
            <Button onClick={() => (window.location.href = "/")}>
              Go to Dashboard
            </Button>
          </div>
        </nav>

        <div className="pt-20 min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold">Welcome back, {user?.name}!</h1>
            <p className="text-muted-foreground">
              Your security dashboard is ready.
            </p>
            <Button size="lg" onClick={() => (window.location.href = "/")}>
              Open Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-background/95 backdrop-blur-sm border-b border-border/50"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-accent" />
            <span className="font-bold text-xl">TRINETRA AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => {
                startLogin();
              }}
            >
              Login
            </Button>
            <Button
              className="bg-accent hover:bg-accent/90 text-background"
              onClick={() => {
                startLogin();
              }}
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen pt-20 flex items-center justify-center px-4">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent opacity-50" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl font-bold leading-tight">
              Intelligent Vision.
              <br />
              <span className="text-accent">Continuous Protection.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              TRINETRA AI combines real-time threat detection, machine learning
              intrusion detection, and AI-powered cybersecurity guidance to
              protect you from emerging threats.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-background"
              onClick={() => {
                startLogin();
              }}
            >
              Start Free Trial <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button size="lg" variant="outline">
              Watch Demo
            </Button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent" />
              Enterprise-grade security
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent" />
              24/7 Threat Monitoring
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-muted-foreground text-lg">
            Everything you need for comprehensive cybersecurity
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: MapPin,
              title: "Live Threat Map",
              description: "Real-time visualization of cyber threats worldwide",
            },
            {
              icon: Brain,
              title: "AI Assistant",
              description: "TRINETRA Universal AI for threat analysis and guidance",
            },
            {
              icon: Zap,
              title: "ML-Powered Detection",
              description: "7 trained models for threat classification and prediction",
            },
            {
              icon: AlertCircle,
              title: "Incident Response",
              description: "Automated workflow for threat investigation and containment",
            },
            {
              icon: Lock,
              title: "File Analysis",
              description: "Deep malware analysis with SHA-256/SHA-1/MD5 hashing",
            },
            {
              icon: BarChart3,
              title: "Advanced Analytics",
              description: "Comprehensive threat intelligence and trend analysis",
            },
          ].map((feature, idx) => (
            <div
              key={idx}
              className="p-6 rounded-lg border border-border/50 hover:border-accent/50 transition-colors bg-background/50 hover:bg-background/80"
            >
              <feature.icon className="w-8 h-8 text-accent mb-4" />
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-accent/10 to-accent/5">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl font-bold">
            Ready to protect your infrastructure?
          </h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of security professionals using TRINETRA AI
          </p>
          <Button
            size="lg"
            className="bg-accent hover:bg-accent/90 text-background"
            onClick={() => {
              startLogin();
            }}
          >
            Get Started Free <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>&copy; 2026 TRINETRA AI. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
