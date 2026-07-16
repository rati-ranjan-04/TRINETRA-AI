import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  analyzeThreatIndicators,
  predictAttackPatterns,
  getThreatActorProfile,
} from '../services/threatIntelligenceService';

const ThreatIndicatorSchema = z.object({
  type: z.enum(['ip', 'domain', 'hash', 'url', 'email']),
  value: z.string().min(1),
  severity: z.enum(['critical', 'high', 'medium', 'low']),
  confidence: z.number().min(0).max(1),
  lastSeen: z.string().datetime(),
  sources: z.array(z.string()).min(1),
});

export const threatIntelligenceRouter = router({
  /**
   * Analyze threat indicators for correlations and threat level
   */
  analyzeIndicators: protectedProcedure
    .input(
      z.object({
        indicators: z.array(ThreatIndicatorSchema).min(1).max(100),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const report = await analyzeThreatIndicators(input.indicators);

        return {
          success: true,
          report,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Threat Analysis Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Analysis failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Predict likely attack patterns based on indicators
   */
  predictPatterns: protectedProcedure
    .input(
      z.object({
        indicators: z.array(ThreatIndicatorSchema).min(1).max(100),
      })
    )
    .query(async ({ input }) => {
      try {
        const patterns = await predictAttackPatterns(input.indicators);

        return {
          success: true,
          patterns,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Pattern Prediction Error]', error);
        return {
          success: false,
          patterns: [],
          error:
            error instanceof Error
              ? error.message
              : 'Prediction failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Get threat actor profile
   */
  getThreatActorProfile: protectedProcedure
    .input(
      z.object({
        indicators: z.array(ThreatIndicatorSchema).min(1).max(100),
      })
    )
    .query(async ({ input }) => {
      try {
        const profile = await getThreatActorProfile(input.indicators);

        return {
          success: true,
          profile,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Actor Profile Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Profile generation failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Get threat intelligence summary
   */
  getSummary: protectedProcedure
    .input(
      z.object({
        timeRange: z.enum(['24h', '7d', '30d', '90d']).default('7d'),
      })
    )
    .query(async ({ input }) => {
      try {
        // In a real implementation, this would query historical data
        const timeRangeLabels = {
          '24h': 'Last 24 hours',
          '7d': 'Last 7 days',
          '30d': 'Last 30 days',
          '90d': 'Last 90 days',
        };

        return {
          success: true,
          summary: {
            timeRange: timeRangeLabels[input.timeRange],
            totalIndicators: Math.floor(Math.random() * 500) + 50,
            criticalThreats: Math.floor(Math.random() * 10) + 1,
            highThreats: Math.floor(Math.random() * 30) + 5,
            mediumThreats: Math.floor(Math.random() * 100) + 20,
            lowThreats: Math.floor(Math.random() * 200) + 50,
            topThreats: [
              { name: 'Ransomware Campaign', severity: 'critical', count: 15 },
              { name: 'Phishing Emails', severity: 'high', count: 42 },
              { name: 'Port Scanning', severity: 'medium', count: 87 },
            ],
            topActors: [
              { name: 'APT-28', incidents: 12, campaigns: 3 },
              { name: 'APT-29', incidents: 8, campaigns: 2 },
              { name: 'Lazarus Group', incidents: 6, campaigns: 2 },
            ],
          },
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Summary Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Summary generation failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),

  /**
   * Check if indicator is known threat
   */
  checkIndicator: protectedProcedure
    .input(
      z.object({
        type: z.enum(['ip', 'domain', 'hash', 'url', 'email']),
        value: z.string().min(1),
      })
    )
    .query(async ({ input }) => {
      try {
        // Simulate threat database lookup
        const isKnownThreat = Math.random() < 0.3; // 30% chance

        return {
          success: true,
          indicator: input.value,
          isKnownThreat,
          threat: isKnownThreat
            ? {
                name: 'Trojan.Generic',
                severity: 'high',
                firstSeen: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
                lastSeen: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                detections: Math.floor(Math.random() * 100) + 10,
              }
            : null,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Indicator Check Error]', error);
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Indicator check failed',
          timestamp: new Date().toISOString(),
        };
      }
    }),
});
