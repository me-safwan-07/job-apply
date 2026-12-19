import { GoogleGenAI } from '@google/genai';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export class GeminiService {
  private client: GoogleGenAI | null = null;
  private apiKey: string | null = null;
  private defaultModel: string;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || null;
    this.defaultModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    if (this.apiKey) {
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }
  }

  public isConfigured(): boolean {
    return !!this.apiKey && this.apiKey.trim().length > 0;
  }

  public async generateStructured<T>(params: {
    operation: string;
    prompt: string;
    schema: z.ZodType<T>;
    userId?: string;
    model?: string;
    cacheKey?: string;
    fallbackGenerator?: () => T;
  }): Promise<{ data: T; cached: boolean; provider: string; tokensUsed: number }> {
    const { operation, prompt, schema, userId, model = this.defaultModel, fallbackGenerator } = params;

    // 1. If Gemini client is available, call Gemini API
    if (this.client && this.apiKey) {
      try {
        const response = await this.client.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const rawText = response.text || '{}';
        const parsedJson = JSON.parse(rawText);
        const validated = schema.parse(parsedJson);

        // Record AI Usage
        const promptTokens = prompt.length / 4;
        const completionTokens = rawText.length / 4;
        await this.logUsage({
          userId,
          operation,
          model,
          promptTokens: Math.round(promptTokens),
          completionTokens: Math.round(completionTokens),
          totalTokens: Math.round(promptTokens + completionTokens),
          cached: false,
        });

        return {
          data: validated,
          cached: false,
          provider: 'gemini',
          tokensUsed: Math.round(promptTokens + completionTokens),
        };
      } catch (err) {
        console.warn(`[GeminiService] API error during ${operation}, falling back to deterministic engine:`, err);
      }
    }

    // 2. High-fidelity deterministic heuristic fallback engine
    // Ensures the app works completely and smoothly even if no external API key is provided
    if (fallbackGenerator) {
      const fallbackData = fallbackGenerator();
      const validated = schema.parse(fallbackData);

      if (userId) {
        await this.logUsage({
          userId,
          operation,
          model: 'offline-heuristic-engine',
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          cached: true,
        });
      }

      return {
        data: validated,
        cached: true,
        provider: 'offline-heuristic-engine',
        tokensUsed: 0,
      };
    }

    throw new Error(`Gemini API is not configured and no fallback generator was provided for operation: ${operation}`);
  }

  private async logUsage(params: {
    userId?: string;
    operation: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    cached: boolean;
  }) {
    try {
      await prisma.aIUsage.create({
        data: {
          userId: params.userId || null,
          provider: 'gemini',
          model: params.model,
          operation: params.operation,
          promptTokens: params.promptTokens,
          completionTokens: params.completionTokens,
          totalTokens: params.totalTokens,
          cached: params.cached,
        },
      });
    } catch (e) {
      // Don't break execution if usage logging fails
      console.error('[GeminiService] Failed to record usage:', e);
    }
  }
}

export const geminiService = new GeminiService();
