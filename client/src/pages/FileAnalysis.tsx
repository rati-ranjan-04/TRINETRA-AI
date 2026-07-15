import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";

interface FileAnalysisResult {
  id: number;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
  sha256: string;
  sha1: string;
  md5: string;
  entropy: number;
  riskScore: number;
  status: "safe" | "suspicious" | "malicious" | "unknown";
  details: {
    macros: boolean;
    embeddedUrls: string[];
    suspiciousStrings: string[];
    packedIndicators: boolean;
  };
}

const mockAnalyses: FileAnalysisResult[] = [
  {
    id: 1,
    fileName: "document.pdf",
    fileSize: 2048000,
    mimeType: "application/pdf",
    uploadedAt: new Date("2026-07-15T10:00:00"),
    sha256: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2",
    sha1: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    md5: "a1b2c3d4e5f6g7h8",
    entropy: 7.2,
    riskScore: 15,
    status: "safe",
    details: {
      macros: false,
      embeddedUrls: [],
      suspiciousStrings: [],
      packedIndicators: false,
    },
  },
  {
    id: 2,
    fileName: "spreadsheet.xlsx",
    fileSize: 512000,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    uploadedAt: new Date("2026-07-15T09:30:00"),
    sha256: "b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3",
    sha1: "b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7",
    md5: "b2c3d4e5f6g7h8i9",
    entropy: 6.8,
    riskScore: 45,
    status: "suspicious",
    details: {
      macros: true,
      embeddedUrls: ["http://suspicious-domain.com"],
      suspiciousStrings: ["powershell", "cmd.exe"],
      packedIndicators: false,
    },
  },
  {
    id: 3,
    fileName: "image.jpg",
    fileSize: 1024000,
    mimeType: "image/jpeg",
    uploadedAt: new Date("2026-07-15T08:00:00"),
    sha256: "c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4",
    sha1: "c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8",
    md5: "c3d4e5f6g7h8i9j0k1",
    entropy: 7.9,
    riskScore: 10,
    status: "safe",
    details: {
      macros: false,
      embeddedUrls: [],
      suspiciousStrings: [],
      packedIndicators: false,
    },
  },
];

const statusColors = {
  safe: "bg-green-500/20 text-green-400 border-green-500/30",
  suspicious: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  malicious: "bg-red-500/20 text-red-400 border-red-500/30",
  unknown: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const statusIcons = {
  safe: CheckCircle,
  suspicious: AlertTriangle,
  malicious: AlertTriangle,
  unknown: FileText,
};

export default function FileAnalysis() {
  const [analyses, setAnalyses] = useState<FileAnalysisResult[]>(mockAnalyses);
  const [selectedFile, setSelectedFile] = useState<FileAnalysisResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      // Simulate file upload and analysis
      setTimeout(() => {
        const newAnalysis: FileAnalysisResult = {
          id: analyses.length + 1,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          uploadedAt: new Date(),
          sha256: "d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4i5",
          sha1: "d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9",
          md5: "d4e5f6g7h8i9j0k1l2",
          entropy: 7.1,
          riskScore: 20,
          status: "safe",
          details: {
            macros: false,
            embeddedUrls: [],
            suspiciousStrings: [],
            packedIndicators: false,
          },
        };
        setAnalyses((prev) => [newAnalysis, ...prev]);
        setIsUploading(false);
      }, 2000);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">File Analysis Centre</h1>
          <p className="text-muted-foreground mt-2">
            Static malware analysis and file reputation checking
          </p>
        </div>

        {/* Upload Section */}
        <Card className="bg-card border-border/50 p-8 border-2 border-dashed border-accent/30 hover:border-accent/50 transition-colors">
          <div className="flex flex-col items-center justify-center">
            <Upload className="w-12 h-12 text-accent mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload File for Analysis</h3>
            <p className="text-muted-foreground text-sm mb-4 text-center">
              Supported formats: PDF, DOCX, PPTX, CSV, JSON, LOG, PCAP, ZIP, and source code files
            </p>
            <label>
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.docx,.pptx,.csv,.json,.log,.pcap,.zip,.txt,.py,.js,.java,.cpp,.c,.go,.rs"
              />
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90 cursor-pointer">
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Choose File
                  </>
                )}
              </Button>
            </label>
          </div>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Total Files Analyzed</p>
            <p className="text-3xl font-bold mt-2">{analyses.length}</p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Safe Files</p>
            <p className="text-3xl font-bold mt-2 text-green-400">
              {analyses.filter((a) => a.status === "safe").length}
            </p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Suspicious</p>
            <p className="text-3xl font-bold mt-2 text-yellow-400">
              {analyses.filter((a) => a.status === "suspicious").length}
            </p>
          </Card>
          <Card className="bg-card border-border/50 p-6">
            <p className="text-muted-foreground text-sm">Malicious</p>
            <p className="text-3xl font-bold mt-2 text-red-400">
              {analyses.filter((a) => a.status === "malicious").length}
            </p>
          </Card>
        </div>

        {/* Analysis History */}
        <Card className="bg-card border-border/50 p-6">
          <h3 className="text-lg font-semibold mb-4">Analysis History</h3>
          <div className="space-y-3">
            {analyses.map((analysis) => {
              const StatusIcon = statusIcons[analysis.status];
              return (
                <div
                  key={analysis.id}
                  className="p-4 bg-background rounded-lg border border-border/50 hover:border-accent/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedFile(analysis)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <h4 className="font-semibold">{analysis.fileName}</h4>
                        <Badge className={`${statusColors[analysis.status]}`}>
                          {analysis.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Size: {(analysis.fileSize / 1024).toFixed(2)} KB</span>
                        <span>Type: {analysis.mimeType}</span>
                        <span>Risk Score: {analysis.riskScore}/100</span>
                        <span>Analyzed: {analysis.uploadedAt.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <StatusIcon className="w-6 h-6 text-accent" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* File Details Modal */}
        {selectedFile && (
          <Card className="bg-card border-border/50 p-6 mt-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">{selectedFile.fileName} - Detailed Analysis</h3>
              <button onClick={() => setSelectedFile(null)} className="text-muted-foreground hover:text-foreground">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* File Info */}
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">File Name</p>
                  <p className="mt-1">{selectedFile.fileName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">File Size</p>
                  <p className="mt-1">{(selectedFile.fileSize / 1024).toFixed(2)} KB</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">MIME Type</p>
                  <p className="mt-1">{selectedFile.mimeType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Risk Score</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className="bg-accent h-2 rounded-full"
                        style={{ width: `${selectedFile.riskScore}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold">{selectedFile.riskScore}/100</span>
                  </div>
                </div>
              </div>

              {/* Hashes */}
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">SHA-256</p>
                  <p className="mt-1 text-xs font-mono break-all">{selectedFile.sha256}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">SHA-1</p>
                  <p className="mt-1 text-xs font-mono break-all">{selectedFile.sha1}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">MD5</p>
                  <p className="mt-1 text-xs font-mono break-all">{selectedFile.md5}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Entropy</p>
                  <p className="mt-1">{selectedFile.entropy.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Analysis Details */}
            <div className="mt-6 pt-6 border-t border-border/50 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-background rounded border border-border/50">
                  <p className="text-xs text-muted-foreground">Macros Detected</p>
                  <p className="mt-1 font-semibold">
                    {selectedFile.details.macros ? "Yes" : "No"}
                  </p>
                </div>
                <div className="p-3 bg-background rounded border border-border/50">
                  <p className="text-xs text-muted-foreground">Packed Indicators</p>
                  <p className="mt-1 font-semibold">
                    {selectedFile.details.packedIndicators ? "Yes" : "No"}
                  </p>
                </div>
                <div className="p-3 bg-background rounded border border-border/50">
                  <p className="text-xs text-muted-foreground">Embedded URLs</p>
                  <p className="mt-1 font-semibold">{selectedFile.details.embeddedUrls.length}</p>
                </div>
                <div className="p-3 bg-background rounded border border-border/50">
                  <p className="text-xs text-muted-foreground">Suspicious Strings</p>
                  <p className="mt-1 font-semibold">
                    {selectedFile.details.suspiciousStrings.length}
                  </p>
                </div>
              </div>

              {selectedFile.details.embeddedUrls.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Embedded URLs</p>
                  <div className="space-y-1">
                    {selectedFile.details.embeddedUrls.map((url, idx) => (
                      <p key={idx} className="text-xs text-yellow-400 break-all">
                        {url}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {selectedFile.details.suspiciousStrings.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Suspicious Strings</p>
                  <div className="space-y-1">
                    {selectedFile.details.suspiciousStrings.map((str, idx) => (
                      <p key={idx} className="text-xs text-orange-400 font-mono">
                        {str}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
