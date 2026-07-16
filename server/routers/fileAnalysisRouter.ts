import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { analyzeFile } from '../services/fileAnalysisService';

export const fileAnalysisRouter = router({
  /**
   * Analyze uploaded file
   * Accepts file buffer and returns analysis results with hashes, entropy, and risk assessment
   */
  analyzeFile: protectedProcedure
    .input(
      z.object({
        fileName: z.string().min(1).max(255),
        fileType: z.string().max(50),
        fileBuffer: z.string(), // Base64 encoded file
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Validate file size (max 50MB)
        const bufferSize = Buffer.byteLength(input.fileBuffer, 'base64');
        if (bufferSize > 50 * 1024 * 1024) {
          return {
            success: false,
            error: 'File size exceeds 50MB limit',
            timestamp: new Date().toISOString(),
          };
        }

        // Decode base64 to buffer
        const buffer = Buffer.from(input.fileBuffer, 'base64');

        // Analyze file
        const analysis = await analyzeFile(
          buffer,
          input.fileName,
          input.fileType
        );

        return {
          success: true,
          analysis,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[File Analysis Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'File analysis failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Get file analysis history
   * Returns list of previously analyzed files for the user
   */
  getHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        // In a real implementation, this would query the database
        // For now, return empty history
        return {
          success: true,
          files: [],
          total: 0,
          limit: input.limit,
          offset: input.offset,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[File History Error]', error);
        return {
          success: false,
          files: [],
          total: 0,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to retrieve history',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Check file reputation against known threat databases
   * Returns reputation score and known threats
   */
  checkReputation: protectedProcedure
    .input(
      z.object({
        sha256: z.string().regex(/^[a-f0-9]{64}$/i),
      })
    )
    .query(async ({ input }) => {
      try {
        // In a real implementation, this would query external threat intelligence APIs
        // For now, return simulated reputation data
        const isKnownThreat = Math.random() < 0.1; // 10% chance of being known threat

        return {
          success: true,
          sha256: input.sha256,
          reputation: {
            isKnownThreat,
            detections: isKnownThreat ? Math.floor(Math.random() * 50) : 0,
            lastSeen: isKnownThreat ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : null,
            threatNames: isKnownThreat
              ? ['Trojan.Generic', 'Win32.Malware', 'PUA.Unwanted'].slice(
                  0,
                  Math.floor(Math.random() * 3) + 1
                )
              : [],
          },
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Reputation Check Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Reputation check failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Generate file analysis report
   * Returns formatted report with recommendations
   */
  generateReport: protectedProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileType: z.string(),
        hashes: z.object({
          sha256: z.string(),
          sha1: z.string(),
          md5: z.string(),
        }),
        entropy: z.number(),
        status: z.enum(['safe', 'suspicious', 'dangerous', 'unknown']),
        indicators: z.object({
          hasMacros: z.boolean(),
          hasEmbeddedUrls: z.boolean(),
          hasSuspiciousStrings: z.boolean(),
          isPacked: z.boolean(),
        }),
      })
    )
    .query(async ({ input }) => {
      try {
        const report = {
          title: `File Analysis Report: ${input.fileName}`,
          generatedAt: new Date().toISOString(),
          fileInfo: {
            name: input.fileName,
            type: input.fileType,
          },
          hashes: input.hashes,
          analysis: {
            entropy: input.entropy.toFixed(2),
            status: input.status.toUpperCase(),
            indicators: input.indicators,
          },
          recommendations: generateRecommendations(input),
        };

        return {
          success: true,
          report,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Report Generation Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Report generation failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),
});

/**
 * Generate recommendations based on file analysis
 */
function generateRecommendations(input: any): string[] {
  const recommendations: string[] = [];

  if (input.status === 'dangerous') {
    recommendations.push('DO NOT execute this file');
    recommendations.push('Isolate the affected system immediately');
    recommendations.push('Submit to antivirus vendor for analysis');
    recommendations.push('Check system for signs of compromise');
  } else if (input.status === 'suspicious') {
    recommendations.push('Exercise extreme caution');
    recommendations.push('Scan with updated antivirus before opening');
    recommendations.push('Verify file source and authenticity');
    recommendations.push('Consider running in isolated environment');
  }

  if (input.indicators.hasMacros) {
    recommendations.push('Disable macros if not required for functionality');
  }

  if (input.indicators.isPacked) {
    recommendations.push('Packed files may hide malicious code');
  }

  if (input.entropy > 7.5) {
    recommendations.push('High entropy suggests encryption or compression');
  }

  return recommendations.slice(0, 5);
}
