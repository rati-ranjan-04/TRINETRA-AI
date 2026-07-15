import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Send,
  Paperclip,
  Mic,
  Image,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  type?: "text" | "file" | "image";
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm TRINETRA Universal AI Assistant, your intelligent cybersecurity companion. I can help you with threat analysis, incident response, file analysis, and answer questions about cybersecurity, technology, and more. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: generateMockResponse(input),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const generateMockResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes("threat") || lowerQuery.includes("attack")) {
      return "Based on current threat intelligence, I can see elevated DDoS activity in your region. The primary attack vectors are targeting port 443 and DNS services. I recommend: 1) Enable DDoS protection on your firewall, 2) Implement rate limiting on critical services, 3) Monitor network traffic for anomalies. Would you like specific mitigation strategies?";
    }

    if (lowerQuery.includes("file") || lowerQuery.includes("malware")) {
      return "I can help analyze files for security threats. Please upload the file and I'll perform static analysis including hash calculation (SHA-256, SHA-1, MD5), entropy analysis, and reputation checking against threat intelligence databases. What file would you like analyzed?";
    }

    if (lowerQuery.includes("incident") || lowerQuery.includes("response")) {
      return "For incident response, I recommend following the NIST framework: 1) Preparation, 2) Detection & Analysis, 3) Containment, 4) Eradication, 5) Recovery, 6) Post-Incident Activities. What specific incident are you responding to?";
    }

    if (lowerQuery.includes("vulnerability") || lowerQuery.includes("cve")) {
      return "I can help you stay updated on the latest CVEs and vulnerabilities. Currently, there are several critical vulnerabilities affecting common infrastructure. The most impactful ones are CVE-2024-XXXXX affecting Apache servers and CVE-2024-YYYYY affecting Windows systems. Would you like recommendations for patching?";
    }

    return "I understand your question about cybersecurity. Based on best practices and current threat landscape, here are my recommendations: 1) Implement defense-in-depth strategy, 2) Regular security audits and penetration testing, 3) Employee security awareness training, 4) Continuous monitoring and threat intelligence integration. What specific area would you like to focus on?";
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: `Uploaded file: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`,
        timestamp: new Date(),
        type: "file",
      };
      setMessages((prev) => [...prev, userMessage]);

      // Simulate file analysis
      setTimeout(() => {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `File analysis complete for ${file.name}:\n\n**File Details:**\n- Size: ${(file.size / 1024).toFixed(2)} KB\n- Type: ${file.type || "Unknown"}\n- SHA-256: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6\n- MD5: a1b2c3d4e5f6g7h8\n\n**Analysis Result:** No malicious signatures detected. File appears safe.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setSelectedFile(null);
      }, 2000);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 h-full flex flex-col">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">TRINETRA Universal AI Assistant</h1>
          <p className="text-muted-foreground mt-2">
            Intelligent cybersecurity guidance powered by multimodal AI
          </p>
        </div>

        {/* Chat Container */}
        <Card className="bg-card border-border/50 flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-2xl px-4 py-3 rounded-lg ${
                      message.role === "user"
                        ? "bg-accent text-accent-foreground rounded-br-none"
                        : "bg-background border border-border/50 text-foreground rounded-bl-none"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <p className="text-xs mt-2 opacity-70">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-background border border-border/50 px-4 py-3 rounded-lg rounded-bl-none">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-accent" />
                      <span className="text-sm text-muted-foreground">
                        TRINETRA is thinking...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t border-border/50 p-6 space-y-4">
            {selectedFile && (
              <div className="flex items-center gap-2 p-3 bg-background rounded-lg border border-border/50">
                <FileText className="w-4 h-4 text-accent" />
                <span className="text-sm flex-1">{selectedFile.name}</span>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask about threats, vulnerabilities, incident response, or upload files for analysis..."
                className="flex-1 bg-background border-border/50"
              />

              <Button
                size="icon"
                variant="outline"
                className="border-border/50"
                disabled={isLoading}
              >
                <label className="cursor-pointer">
                  <Paperclip className="w-4 h-4" />
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.docx,.pptx,.csv,.json,.log,.pcap,.zip,.txt,.py,.js,.java,.cpp"
                  />
                </label>
              </Button>

              <Button
                size="icon"
                variant="outline"
                className="border-border/50"
                disabled={isLoading}
              >
                <Mic className="w-4 h-4" />
              </Button>

              <Button
                size="icon"
                variant="outline"
                className="border-border/50"
                disabled={isLoading}
              >
                <Image className="w-4 h-4" />
              </Button>

              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            {/* Info */}
            <div className="flex items-start gap-2 p-3 bg-background rounded-lg border border-border/50 text-xs text-muted-foreground">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p>
                TRINETRA AI can analyze threats, provide incident response guidance, answer
                cybersecurity questions, and analyze uploaded files. All data is encrypted and
                subject to your privacy settings.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
