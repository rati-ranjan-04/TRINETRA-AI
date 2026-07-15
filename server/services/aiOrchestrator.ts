import { z } from 'zod';
import { callGroqWithSystemPrompt } from './groqService';

export type IntentCategory =
  | 'cybersecurity_prediction'
  | 'cybersecurity_guidance'
  | 'threat_analysis'
  | 'incident_response'
  | 'file_analysis'
  | 'programming'
  | 'development'
  | 'ai_ml'
  | 'indian_cyber_law'
  | 'general_knowledge'
  | 'current_affairs'
  | 'medical_biological'
  | 'unknown';

export interface IntentDetectionResult {
  category: IntentCategory;
  confidence: number;
  keywords: string[];
  requiresMLModel: boolean;
  requiresGroq: boolean;
}

export interface AIOrchestrationContext {
  threatPrediction?: {
    threatType: string;
    confidence: number;
    riskScore: number;
  };
  fileAnalysis?: {
    fileName: string;
    hashes: {
      sha256: string;
      sha1: string;
      md5: string;
    };
    entropy: number;
    status: string;
  };
  deviceSecurity?: {
    riskScore: number;
    threats: number;
  };
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
}

/**
 * Detect user intent from message
 */
export async function detectIntent(message: string): Promise<IntentDetectionResult> {
  const lowerMessage = message.toLowerCase();

  // Cybersecurity prediction keywords
  if (
    lowerMessage.includes('ddos') ||
    lowerMessage.includes('malware') ||
    lowerMessage.includes('threat') ||
    lowerMessage.includes('attack') ||
    lowerMessage.includes('vulnerability') ||
    lowerMessage.includes('exploit') ||
    lowerMessage.includes('suspicious') ||
    lowerMessage.includes('dangerous')
  ) {
    return {
      category: 'cybersecurity_prediction',
      confidence: 0.9,
      keywords: ['threat', 'attack', 'malware', 'vulnerability'],
      requiresMLModel: true,
      requiresGroq: true,
    };
  }

  // Threat analysis keywords
  if (
    lowerMessage.includes('analyze') ||
    lowerMessage.includes('assessment') ||
    lowerMessage.includes('risk') ||
    lowerMessage.includes('severity')
  ) {
    return {
      category: 'threat_analysis',
      confidence: 0.85,
      keywords: ['analyze', 'assessment', 'risk'],
      requiresMLModel: true,
      requiresGroq: true,
    };
  }

  // Incident response keywords
  if (
    lowerMessage.includes('incident') ||
    lowerMessage.includes('breach') ||
    lowerMessage.includes('compromise') ||
    lowerMessage.includes('respond') ||
    lowerMessage.includes('contain')
  ) {
    return {
      category: 'incident_response',
      confidence: 0.9,
      keywords: ['incident', 'breach', 'respond'],
      requiresMLModel: false,
      requiresGroq: true,
    };
  }

  // File analysis keywords
  if (
    lowerMessage.includes('file') ||
    lowerMessage.includes('hash') ||
    lowerMessage.includes('malware') ||
    lowerMessage.includes('scan')
  ) {
    return {
      category: 'file_analysis',
      confidence: 0.85,
      keywords: ['file', 'hash', 'scan'],
      requiresMLModel: true,
      requiresGroq: true,
    };
  }

  // Programming keywords
  if (
    lowerMessage.includes('code') ||
    lowerMessage.includes('function') ||
    lowerMessage.includes('algorithm') ||
    lowerMessage.includes('syntax') ||
    lowerMessage.includes('debug')
  ) {
    return {
      category: 'programming',
      confidence: 0.85,
      keywords: ['code', 'function', 'algorithm'],
      requiresMLModel: false,
      requiresGroq: true,
    };
  }

  // Indian cyber law keywords
  if (
    lowerMessage.includes('it act') ||
    lowerMessage.includes('cyber law') ||
    lowerMessage.includes('legal') ||
    lowerMessage.includes('india')
  ) {
    return {
      category: 'indian_cyber_law',
      confidence: 0.8,
      keywords: ['legal', 'law', 'india'],
      requiresMLModel: false,
      requiresGroq: true,
    };
  }

  // General cybersecurity guidance
  if (
    lowerMessage.includes('how') ||
    lowerMessage.includes('best practice') ||
    lowerMessage.includes('protect') ||
    lowerMessage.includes('secure')
  ) {
    return {
      category: 'cybersecurity_guidance',
      confidence: 0.75,
      keywords: ['how', 'best practice', 'protect'],
      requiresMLModel: false,
      requiresGroq: true,
    };
  }

  // Default to general knowledge
  return {
    category: 'general_knowledge',
    confidence: 0.5,
    keywords: [],
    requiresMLModel: false,
    requiresGroq: true,
  };
}

/**
 * Build context-aware prompt for Groq
 */
export function buildContextPrompt(
  userMessage: string,
  context: AIOrchestrationContext,
  intent: IntentDetectionResult
): string {
  let prompt = userMessage;

  if (context.threatPrediction) {
    prompt += `\n\n[ML Model Prediction]\nThreat Type: ${context.threatPrediction.threatType}\nConfidence: ${(context.threatPrediction.confidence * 100).toFixed(1)}%\nRisk Score: ${context.threatPrediction.riskScore}/100`;
  }

  if (context.fileAnalysis) {
    prompt += `\n\n[File Analysis Result]\nFile: ${context.fileAnalysis.fileName}\nStatus: ${context.fileAnalysis.status}\nEntropy: ${context.fileAnalysis.entropy.toFixed(2)}\nSHA-256: ${context.fileAnalysis.hashes.sha256}`;
  }

  if (context.deviceSecurity) {
    prompt += `\n\n[Device Security Status]\nRisk Score: ${context.deviceSecurity.riskScore}/100\nActive Threats: ${context.deviceSecurity.threats}`;
  }

  if (context.location) {
    prompt += `\n\n[User Location]\nLatitude: ${context.location.latitude}\nLongitude: ${context.location.longitude}\nAccuracy: ${context.location.accuracy}m`;
  }

  return prompt;
}

/**
 * Get system prompt based on intent
 */
export function getSystemPromptForIntent(intent: IntentCategory): string {
  const basePrompt = `You are TRINETRA, an advanced cybersecurity assistant. Respond to the user's question accurately and helpfully.`;

  switch (intent) {
    case 'cybersecurity_prediction':
      return (
        basePrompt +
        ` You are analyzing a cybersecurity threat prediction. Explain the ML model's assessment, confidence level, and recommended defensive actions. Always label this as a model-based assessment, not a verified incident.`
      );

    case 'threat_analysis':
      return (
        basePrompt +
        ` You are helping analyze a security threat. Provide assessment, evidence, confidence level, immediate actions, short-term actions, long-term prevention, and limitations.`
      );

    case 'incident_response':
      return (
        basePrompt +
        ` You are helping respond to a security incident. Focus on immediate containment, evidence preservation, communication, and post-incident analysis.`
      );

    case 'file_analysis':
      return (
        basePrompt +
        ` You are explaining file analysis results. Describe what the analysis found, what it means, and recommended next steps. Never declare a file fully safe.`
      );

    case 'programming':
      return (
        basePrompt +
        ` You are helping with programming questions. Provide technically accurate explanations, code examples, and security implications.`
      );

    case 'indian_cyber_law':
      return (
        basePrompt +
        ` You are providing general information about Indian cyber law. Always state that this is general legal information, not formal legal advice. Recommend consulting qualified legal professionals.`
      );

    case 'medical_biological':
      return (
        basePrompt +
        ` You are providing educational information about medical or biological topics. Do not claim confirmed diagnosis. Recommend consultation with qualified professionals.`
      );

    case 'general_knowledge':
      return basePrompt + ` Provide accurate, helpful information.`;

    default:
      return basePrompt;
  }
}

/**
 * Validate AI chat input
 */
export const AIChatInputSchema = z.object({
  message: z.string().min(1).max(4000),
  conversationId: z.string().optional(),
  context: z
    .object({
      location: z
        .object({
          latitude: z.number().min(-90).max(90),
          longitude: z.number().min(-180).max(180),
          accuracy: z.number().min(0),
        })
        .optional(),
      threatPrediction: z
        .object({
          threatType: z.string(),
          confidence: z.number().min(0).max(1),
          riskScore: z.number().min(0).max(100),
        })
        .optional(),
      fileAnalysis: z
        .object({
          fileName: z.string(),
          hashes: z.object({
            sha256: z.string(),
            sha1: z.string(),
            md5: z.string(),
          }),
          entropy: z.number().min(0).max(8),
          status: z.string(),
        })
        .optional(),
      deviceSecurity: z
        .object({
          riskScore: z.number().min(0).max(100),
          threats: z.number().min(0),
        })
        .optional(),
    })
    .optional(),
});

export type AIChatInput = z.infer<typeof AIChatInputSchema>;

/**
 * Orchestrate AI response
 */
export async function orchestrateAIResponse(input: AIChatInput): Promise<{
  answer: string;
  category: IntentCategory;
  confidence: number;
  evidenceType: 'general' | 'model_prediction' | 'verified' | 'simulated';
  recommendations?: string[];
  timestamp: string;
}> {
  // Detect intent
  const intent = await detectIntent(input.message);

  // Build context prompt
  const contextPrompt = buildContextPrompt(
    input.message,
    input.context || {},
    intent
  );

  // Get appropriate system prompt
  const systemPrompt = getSystemPromptForIntent(intent.category);

  // Call Groq
  const response = await callGroqWithSystemPrompt(
    contextPrompt,
    systemPrompt
  );

  // Determine evidence type
  let evidenceType: 'general' | 'model_prediction' | 'verified' | 'simulated' = 'general';
  if (input.context?.threatPrediction) {
    evidenceType = 'model_prediction';
  }
  if (input.context?.fileAnalysis) {
    evidenceType = 'verified';
  }

  return {
    answer: response.answer,
    category: intent.category,
    confidence: intent.confidence,
    evidenceType,
    timestamp: new Date().toISOString(),
  };
}
