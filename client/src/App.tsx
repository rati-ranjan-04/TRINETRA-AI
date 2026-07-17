import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import PublicLanding from "./pages/PublicLanding";
import ThreatMap from "./pages/ThreatMap";
import AIAssistant from "./pages/AIAssistant";
import IncidentResponse from "./pages/IncidentResponse";
import FileAnalysis from "./pages/FileAnalysis";
import Alerts from "./pages/Alerts";
import Profile from "./pages/Profile";
import MLAnalysis from "./pages/MLAnalysis";
import ThreatHeatmap from "./pages/ThreatHeatmap";
import MLToolsDashboard from "./pages/MLToolsDashboard";
import ThreatSimulator from "./pages/ThreatSimulator";
import ThreatSimulatorEnhanced from "./pages/ThreatSimulatorEnhanced";
import FileAnalysisEnhanced from "./pages/FileAnalysisEnhanced";
import PrivacyPermissions from "./pages/PrivacyPermissions";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={PublicLanding} />
      <Route path={"/dashboard"} component={Home} />
      <Route path={"/threat-map"} component={ThreatMap} />
      <Route path={"/ai-assistant"} component={AIAssistant} />
      <Route path={"/incidents"} component={IncidentResponse} />
      <Route path={"/file-analysis"} component={FileAnalysis} />
      <Route path={"/alerts"} component={Alerts} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/ml-analysis"} component={MLAnalysis} />
      <Route path={"/threat-heatmap"} component={ThreatHeatmap} />
      <Route path={"/ml-tools"} component={MLToolsDashboard} />
      <Route path={"/threat-simulator"} component={ThreatSimulator} />
      <Route path={"/threat-simulator-enhanced"} component={ThreatSimulatorEnhanced} />
      <Route path={"/file-analysis-enhanced"} component={FileAnalysisEnhanced} />
      <Route path={"/privacy-permissions"} component={PrivacyPermissions} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
