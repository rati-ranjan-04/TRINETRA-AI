import { useState, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Copy,
  Download,
  Loader2,
} from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface AnalysisResult {
  fileName: string;
  fileSize: number;
  fileType: string;
  hashes: {
    sha256: string;
    sha1: string;
    md5: string;
  };
  entropy: number;
  status: 'safe' | 'suspicious' | 'dangerous' | 'unknown';
  confidence: number;
  indicators: {
    hasMacros: boolean;
    hasEmbeddedUrls: boolean;
    hasSuspiciousStrings: boolean;
    isPacked: boolean;
  };
  recommendations: string[];
  timestamp: string;
}

export default function FileAnalysisEnhanced() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileAnalysisMutation = trpc.fileAnalysis.analyzeFile.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setAnalysisResult(null);
    }
  };

  const handleAnalyzeFile = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64String = event.target?.result as string;
        const base64Data = base64String.split(',')[1];

        try {
          const response = await fileAnalysisMutation.mutateAsync({
            fileName: selectedFile.name,
            fileType: selectedFile.type || 'unknown',
            fileBuffer: base64Data,
          });

          if (response.success && response.analysis) {
            setAnalysisResult(response.analysis);
            toast.success('File analysis complete');
          } else {
            toast.error(response.error || 'Analysis failed');
          }
        } catch (error) {
          console.error('Analysis error:', error);
          toast.error('Failed to analyze file');
        } finally {
          setIsAnalyzing(false);
        }
      };

      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error('File read error:', error);
      toast.error('Failed to read file');
      setIsAnalyzing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'safe':
        return 'text-green-500';
      case 'suspicious':
        return 'text-yellow-500';
      case 'dangerous':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'safe':
        return 'bg-green-500/10 border-green-500/20';
      case 'suspicious':
        return 'bg-yellow-500/10 border-yellow-500/20';
      case 'dangerous':
        return 'bg-red-500/10 border-red-500/20';
      default:
        return 'bg-gray-500/10 border-gray-500/20';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">File Analysis Centre</h1>
          <p className="text-muted-foreground mt-2">
            Upload files for static analysis including hash calculation, entropy analysis, and threat detection
          </p>
        </div>

        {/* Upload Area */}
        <Card className="border-2 border-dashed border-border/50 p-8">
          <div className="text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Upload File for Analysis</h3>
            <p className="text-muted-foreground mb-4 text-sm">
              Supported formats: PDF, DOCX, PPTX, CSV, JSON, LOG, PCAP, ZIP, and source code files
            </p>
            <p className="text-xs text-muted-foreground mb-4">Maximum file size: 50MB</p>

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isAnalyzing}
            />

            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              className="bg-accent hover:bg-accent/90"
            >
              <Upload className="w-4 h-4 mr-2" />
              Select File
            </Button>

            {selectedFile && (
              <div className="mt-4 p-3 bg-background rounded-lg border border-border/50">
                <p className="text-sm font-medium">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Analyze Button */}
        {selectedFile && !analysisResult && (
          <div className="flex justify-center">
            <Button
              onClick={handleAnalyzeFile}
              disabled={isAnalyzing}
              className="bg-accent hover:bg-accent/90 px-8"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze File'
              )}
            </Button>
          </div>
        )}

        {/* Analysis Results */}
        {analysisResult && (
          <div className="space-y-6">
            {/* Status Card */}
            <Card
              className={`border-2 p-6 ${getStatusBgColor(analysisResult.status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {analysisResult.status === 'safe' && (
                    <CheckCircle className="w-8 h-8 text-green-500 mt-1" />
                  )}
                  {analysisResult.status === 'suspicious' && (
                    <AlertTriangle className="w-8 h-8 text-yellow-500 mt-1" />
                  )}
                  {analysisResult.status === 'dangerous' && (
                    <AlertTriangle className="w-8 h-8 text-red-500 mt-1" />
                  )}
                  {analysisResult.status === 'unknown' && (
                    <HelpCircle className="w-8 h-8 text-gray-500 mt-1" />
                  )}

                  <div className="text-left">
                    <h3 className={`text-xl font-bold ${getStatusColor(analysisResult.status)}`}>
                      {analysisResult.status.toUpperCase()}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Confidence: {(analysisResult.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAnalysisResult(null);
                    setSelectedFile(null);
                  }}
                >
                  Analyze Another
                </Button>
              </div>
            </Card>

            {/* File Information */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">File Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">File Name</p>
                  <p className="font-medium">{analysisResult.fileName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">File Type</p>
                  <p className="font-medium">{analysisResult.fileType || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">File Size</p>
                  <p className="font-medium">
                    {(analysisResult.fileSize / 1024).toFixed(2)} KB
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Entropy</p>
                  <p className="font-medium">{analysisResult.entropy.toFixed(2)}/8.0</p>
                </div>
              </div>
            </Card>

            {/* Hashes */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">File Hashes</h3>
              <div className="space-y-3">
                {[
                  { name: 'SHA-256', value: analysisResult.hashes.sha256 },
                  { name: 'SHA-1', value: analysisResult.hashes.sha1 },
                  { name: 'MD5', value: analysisResult.hashes.md5 },
                ].map((hash) => (
                  <div key={hash.name} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border/50">
                    <div>
                      <p className="text-sm font-medium">{hash.name}</p>
                      <p className="text-xs text-muted-foreground font-mono break-all">
                        {hash.value}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(hash.value)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Indicators */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Threat Indicators</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Macros Detected', value: analysisResult.indicators.hasMacros },
                  { label: 'Embedded URLs', value: analysisResult.indicators.hasEmbeddedUrls },
                  { label: 'Suspicious Strings', value: analysisResult.indicators.hasSuspiciousStrings },
                  { label: 'Packed/Compressed', value: analysisResult.indicators.isPacked },
                ].map((indicator) => (
                  <div
                    key={indicator.label}
                    className={`p-3 rounded-lg border ${
                      indicator.value
                        ? 'bg-red-500/10 border-red-500/20'
                        : 'bg-green-500/10 border-green-500/20'
                    }`}
                  >
                    <p className="text-sm font-medium">{indicator.label}</p>
                    <p className={indicator.value ? 'text-red-500 text-xs' : 'text-green-500 text-xs'}>
                      {indicator.value ? '⚠️ Detected' : '✓ Not detected'}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recommendations */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recommendations</h3>
              <div className="space-y-2">
                {analysisResult.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-background rounded-lg border border-border/50">
                    <span className="text-accent font-bold mt-0.5">•</span>
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Timestamp */}
            <p className="text-xs text-muted-foreground text-center">
              Analysis completed at {new Date(analysisResult.timestamp).toLocaleString()}
            </p>
          </div>
        )}

        {/* Info Box */}
        {!analysisResult && (
          <Card className="p-4 bg-background/50 border-border/50">
            <div className="flex gap-3">
              <HelpCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground">
                <p className="font-medium mb-1">How File Analysis Works</p>
                <p>
                  TRINETRA analyzes files by calculating cryptographic hashes (SHA-256, SHA-1, MD5),
                  measuring entropy to detect compression/encryption, checking for macros, embedded URLs,
                  suspicious strings, and packing indicators. Results are labeled as Safe, Suspicious,
                  Dangerous, or Unknown based on detected threat indicators.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
