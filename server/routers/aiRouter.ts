import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { orchestrateAIResponse, AIChatInputSchema } from '../services/aiOrchestrator';
import { callGroqWithSystemPrompt } from '../services/groqService';
import { getSystemPrompt } from '../prompts/trinetraSystemPrompt';

export const aiRouter = router({
  /**
   * Main AI chat endpoint
   * Accepts user message and optional context (threat prediction, file analysis, location)
   * Returns orchestrated response with Groq explanation and ML model results
   */
  chat: protectedProcedure
    .input(AIChatInputSchema)
    .mutation(async ({ input }) => {
      try {
        // Orchestrate response through intent detection and routing
        const response = await orchestrateAIResponse(input);

        return {
          success: true,
          answer: response.answer,
          category: response.category,
          confidence: response.confidence,
          evidenceType: response.evidenceType,
          timestamp: response.timestamp,
        };
      } catch (error) {
        console.error('[AI Chat Error]', error);

        // Provide safe fallback response
        return {
          success: false,
          answer:
            'I encountered an error processing your request. Please try again or contact support.',
          category: 'unknown' as const,
          confidence: 0,
          evidenceType: 'general' as const,
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }),

  /**
   * Threat analysis endpoint
   * Accepts threat data and returns detailed analysis with recommendations
   */
  analyzeThreat: protectedProcedure
    .input(
      z.object({
        threatType: z.string(),
        severity: z.enum(['low', 'medium', 'high', 'critical']),
        description: z.string().max(2000),
        context: z.object({
          location: z
            .object({
              latitude: z.number().min(-90).max(90),
              longitude: z.number().min(-180).max(180),
            })
            .optional(),
          affectedSystems: z.array(z.string()).optional(),
        }).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const systemPrompt = getSystemPrompt('threat-analysis');

        const message = `Analyze this threat:
Type: ${input.threatType}
Severity: ${input.severity}
Description: ${input.description}
${input.context?.affectedSystems ? `Affected Systems: ${input.context.affectedSystems.join(', ')}` : ''}`;

        const response = await callGroqWithSystemPrompt(
          message,
          systemPrompt
        );

        return {
          success: true,
          analysis: response.answer,
          recommendations: extractRecommendations(response.answer),
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Threat Analysis Error]', error);
        return {
          success: false,
          analysis:
            'Unable to analyze threat at this time. Please try again later.',
          recommendations: [],
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }),

  /**
   * Incident response endpoint
   * Provides step-by-step incident response guidance
   */
  respondToIncident: protectedProcedure
    .input(
      z.object({
        incidentType: z.string(),
        severity: z.enum(['low', 'medium', 'high', 'critical']),
        description: z.string().max(2000),
        stepsAlreadyTaken: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const systemPrompt = getSystemPrompt('incident-response');

        const message = `Provide incident response guidance:
Type: ${input.incidentType}
Severity: ${input.severity}
Description: ${input.description}
${input.stepsAlreadyTaken ? `Steps Already Taken: ${input.stepsAlreadyTaken.join(', ')}` : ''}`;

        const response = await callGroqWithSystemPrompt(
          message,
          systemPrompt
        );

        return {
          success: true,
          guidance: response.answer,
          nextSteps: extractNextSteps(response.answer),
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Incident Response Error]', error);
        return {
          success: false,
          guidance:
            'Unable to provide incident response guidance at this time. Please contact your security team.',
          nextSteps: [],
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }),

  /**
   * Security guidance endpoint
   * Provides general cybersecurity best practices and guidance
   */
  getSecurityGuidance: protectedProcedure
    .input(
      z.object({
        topic: z.string().max(500),
        context: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const systemPrompt = getSystemPrompt('general-guidance');

        const message = `Provide cybersecurity guidance on: ${input.topic}${input.context ? `\nContext: ${input.context}` : ''}`;

        const response = await callGroqWithSystemPrompt(
          message,
          systemPrompt
        );

        return {
          success: true,
          guidance: response.answer,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Security Guidance Error]', error);
        return {
          success: false,
          guidance:
            'Unable to provide guidance at this time. Please try again later.',
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }),

  /**
   * Health check endpoint
   * Verifies Groq API connectivity
   */
  healthCheck: protectedProcedure.query(async () => {
    try {
      const response = await callGroqWithSystemPrompt(
        'Say "OK" if you can read this.',
        'You are a helpful assistant.'
      );

      return {
        status: 'healthy',
        groqConnected: response.answer.toLowerCase().includes('ok'),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('[Health Check Error]', error);
      return {
        status: 'unhealthy',
        groqConnected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }),
});

/**
 * Helper function to extract recommendations from response
 */
function extractRecommendations(text: string): string[] {
  const recommendations: string[] = [];

  // Look for numbered lists or bullet points
  const lines = text.split('\n');
  for (const line of lines) {
    if (
      /^\d+[\.\)]\s/.test(line) ||
      /^[-•*]\s/.test(line) ||
      line.toLowerCase().includes('recommend')
    ) {
      const cleaned = line.replace(/^[\d\.\)\-•*\s]+/, '').trim();
      if (cleaned.length > 10) {
        recommendations.push(cleaned);
      }
    }
  }

  return recommendations.slice(0, 5); // Limit to 5 recommendations
}

/**
 * Helper function to extract next steps from response
 */
function extractNextSteps(text: string): string[] {
  const steps: string[] = [];

  // Look for action-oriented phrases
  const lines = text.split('\n');
  for (const line of lines) {
    if (
      line.toLowerCase().includes('step') ||
      line.toLowerCase().includes('next') ||
      line.toLowerCase().includes('immediately') ||
      /^\d+[\.\)]\s/.test(line)
    ) {
      const cleaned = line.replace(/^[\d\.\)\-•*\s]+/, '').trim();
      if (cleaned.length > 10) {
        steps.push(cleaned);
      }
    }
  }

  return steps.slice(0, 5); // Limit to 5 steps
}
