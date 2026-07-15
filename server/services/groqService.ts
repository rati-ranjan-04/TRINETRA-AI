import Groq from 'groq-sdk';
import { ENV } from '../_core/env';

let groqClient: Groq | null = null;

export function getGroqClient(): Groq {
  if (!groqClient) {
    if (!ENV.groqApiKey) {
      throw new Error('GROQ_API_KEY is not configured');
    }
    groqClient = new Groq({
      apiKey: ENV.groqApiKey,
    });
  }
  return groqClient;
}

export interface GroqChatOptions {
  message: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface GroqChatResponse {
  answer: string;
  tokensUsed?: {
    prompt: number;
    completion: number;
    total: number;
  };
  model: string;
}

/**
 * Call Groq API with safety checks and error handling
 */
export async function callGroq(options: GroqChatOptions): Promise<GroqChatResponse> {
  const {
    message,
    systemPrompt,
    temperature = 0.7,
    maxTokens = 1024,
    conversationHistory = [],
  } = options;

  // Validate input
  if (!message || message.trim().length === 0) {
    throw new Error('Message cannot be empty');
  }

  if (message.length > 4000) {
    throw new Error('Message exceeds maximum length of 4000 characters');
  }

  const client = getGroqClient();
  const model = ENV.groqModel || 'mixtral-8x7b-32768';

  try {
    // Build messages array
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [
      ...conversationHistory,
      { role: 'user', content: message },
    ];

    // Add system prompt if provided
    const systemMessages = systemPrompt ? [{ role: 'user' as const, content: `System: ${systemPrompt}` }] : [];

    const response = await client.chat.completions.create({
      model,
      messages: [...systemMessages, ...messages] as any,
      temperature,
      max_tokens: Math.min(maxTokens, 2048),
      top_p: 1,
    });

    const answer = response.choices[0]?.message?.content || '';

    if (!answer) {
      throw new Error('Empty response from Groq API');
    }

    return {
      answer,
      tokensUsed: response.usage ? {
        prompt: response.usage.prompt_tokens,
        completion: response.usage.completion_tokens,
        total: response.usage.total_tokens,
      } : undefined,
      model,
    };
  } catch (error) {
    if (error instanceof Error) {
      console.error('[Groq Error]', error.message);
      throw new Error(`Groq API error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Call Groq with a structured system prompt
 */
export async function callGroqWithSystemPrompt(
  userMessage: string,
  systemPrompt: string,
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<GroqChatResponse> {
  return callGroq({
    message: userMessage,
    systemPrompt,
    conversationHistory,
  });
}

/**
 * Test Groq connectivity
 */
export async function testGroqConnection(): Promise<boolean> {
  try {
    const response = await callGroq({
      message: 'Say "OK" if you can read this.',
      maxTokens: 10,
    });
    return response.answer.toLowerCase().includes('ok');
  } catch (error) {
    console.error('[Groq Connection Test Failed]', error);
    return false;
  }
}
