import { useEffect, useRef, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Send, Mic, Volume2, VolumeX, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  category?: string;
  confidence?: number;
  evidenceType?: 'general' | 'model_prediction' | 'verified' | 'simulated';
  timestamp: Date;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        "Hello! I'm TRINETRA Universal AI Assistant, powered by Groq and advanced ML models. I can help you with threat analysis, incident response, file analysis, and cybersecurity questions. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // tRPC mutation for AI chat
  const aiChatMutation = trpc.ai.chat.useMutation();

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Handle sending message
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Call AI chat endpoint
      const response = await aiChatMutation.mutateAsync({
        message: input,
      });

      // Add assistant message
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        category: response.category,
        confidence: response.confidence,
        evidenceType: response.evidenceType,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Optionally speak the response
      if (response.answer) {
        speakText(response.answer);
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content:
          'Sorry, I encountered an error processing your request. Please try again or contact support.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle voice input
  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  // Handle text-to-speech
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Handle stop speaking
  const handleStopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // Get evidence badge color
  const getEvidenceBadgeColor = (
    evidenceType?: 'general' | 'model_prediction' | 'verified' | 'simulated'
  ) => {
    switch (evidenceType) {
      case 'verified':
        return 'bg-green-500/20 text-green-700 border border-green-500/30';
      case 'model_prediction':
        return 'bg-blue-500/20 text-blue-700 border border-blue-500/30';
      case 'simulated':
        return 'bg-yellow-500/20 text-yellow-700 border border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-700 border border-gray-500/30';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 h-full flex flex-col">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">TRINETRA Universal AI Assistant</h1>
          <p className="text-muted-foreground mt-2">
            Powered by Groq API and trained ML models for intelligent cybersecurity analysis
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
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-2xl px-4 py-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-accent text-accent-foreground rounded-br-none'
                        : 'bg-background border border-border/50 text-foreground rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>

                    {/* Evidence badge */}
                    {message.evidenceType && message.role === 'assistant' && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span
                          className={`text-xs px-2 py-1 rounded ${getEvidenceBadgeColor(
                            message.evidenceType
                          )}`}
                        >
                          {message.evidenceType === 'model_prediction' &&
                            `Model Prediction (${(message.confidence || 0) * 100}%)`}
                          {message.evidenceType === 'verified' && 'Verified'}
                          {message.evidenceType === 'simulated' && 'Simulated'}
                          {message.evidenceType === 'general' && 'General Info'}
                        </span>
                        {message.category && (
                          <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground border border-border/50">
                            {message.category.replace(/_/g, ' ')}
                          </span>
                        )}
                      </div>
                    )}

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
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask about threats, incidents, file analysis, or cybersecurity..."
                className="flex-1 bg-background border-border/50"
                disabled={isLoading}
              />

              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={handleVoiceInput}
                disabled={isLoading}
                className={`border-border/50 ${
                  isListening ? 'bg-accent/20 border-accent' : ''
                }`}
              >
                <Mic className="w-4 h-4" />
              </Button>

              {isSpeaking ? (
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={handleStopSpeaking}
                  className="border-red-500/50 bg-red-500/10"
                >
                  <VolumeX className="w-4 h-4 text-red-500" />
                </Button>
              ) : (
                <Button
                  size="icon"
                  variant="outline"
                  className="border-border/50"
                  disabled={isLoading}
                >
                  <Volume2 className="w-4 h-4" />
                </Button>
              )}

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
                TRINETRA AI uses Groq for natural language processing and local ML models for threat
                predictions. Responses are labeled as General Info, Model Prediction, Verified, or
                Simulated. All data is encrypted and subject to your privacy settings.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
