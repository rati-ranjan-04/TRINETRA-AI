/**
 * TRINETRA AI - ML-Enhanced tRPC Routers
 * Provides ML-powered threat analysis endpoints
 */

import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';
import { mlModelManager, type NetworkTelemetry, type ThreatPrediction } from './ml_inference';

/**
 * Threat Analysis Router
 * ML-powered threat detection and classification
 */
export const threatAnalysisRouter = router({
  /**
   * Analyze network telemetry for threats
   */
  analyzeTelemetry: publicProcedure
    .input(
      z.object({
        packetSize: z.number(),
        packetRate: z.number(),
        protocol: z.string(),
        sourcePort: z.number(),
        destPort: z.number(),
        payloadEntropy: z.number(),
        ttl: z.number(),
        flagsSet: z.number(),
        fragmented: z.number(),
        geoDistanceKm: z.number(),
        ipReputationScore: z.number(),
        asnSuspicious: z.number(),
        concurrentConnections: z.number(),
        bytesTransferred: z.number(),
        durationSeconds: z.number(),
      })
    )
    .query(({ input }) => {
      const telemetry: NetworkTelemetry = input;
      const prediction = mlModelManager.predictThreat(telemetry);

      return {
        success: true,
        prediction,
        timestamp: new Date(),
        modelVersion: '1.0.0',
      };
    }),

  /**
   * Batch analyze multiple telemetry records
   */
  analyzeBatch: publicProcedure
    .input(
      z.object({
        telemetryRecords: z.array(
          z.object({
            packetSize: z.number(),
            packetRate: z.number(),
            protocol: z.string(),
            sourcePort: z.number(),
            destPort: z.number(),
            payloadEntropy: z.number(),
            ttl: z.number(),
            flagsSet: z.number(),
            fragmented: z.number(),
            geoDistanceKm: z.number(),
            ipReputationScore: z.number(),
            asnSuspicious: z.number(),
            concurrentConnections: z.number(),
            bytesTransferred: z.number(),
            durationSeconds: z.number(),
          })
        ),
      })
    )
    .query(({ input }) => {
      const predictions = input.telemetryRecords.map((telemetry) => {
        return mlModelManager.predictThreat(telemetry);
      });

      // Calculate aggregate statistics
      const threatCounts = predictions.reduce(
        (acc, pred) => {
          acc[pred.threatType] = (acc[pred.threatType] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

      const avgRiskScore =
        predictions.reduce((sum, pred) => sum + pred.riskScore, 0) / predictions.length;
      const avgAnomalyScore =
        predictions.reduce((sum, pred) => sum + pred.anomalyScore, 0) / predictions.length;

      const criticalThreats = predictions.filter((p) => p.riskScore > 80);

      return {
        success: true,
        totalRecords: predictions.length,
        predictions,
        statistics: {
          threatCounts,
          avgRiskScore,
          avgAnomalyScore,
          criticalThreatsCount: criticalThreats.length,
          criticalThreats,
        },
        timestamp: new Date(),
      };
    }),

  /**
   * Get threat classification for a specific IP/flow
   */
  classifyThreat: publicProcedure
    .input(
      z.object({
        ipAddress: z.string(),
        packetRate: z.number(),
        protocol: z.string(),
        destPort: z.number(),
        bytesTransferred: z.number(),
      })
    )
    .query(({ input }) => {
      const mockTelemetry: NetworkTelemetry = {
        packetSize: 512,
        packetRate: input.packetRate,
        protocol: input.protocol,
        sourcePort: 12345,
        destPort: input.destPort,
        payloadEntropy: 6.5,
        ttl: 64,
        flagsSet: 2,
        fragmented: 0,
        geoDistanceKm: 5000,
        ipReputationScore: 40,
        asnSuspicious: 0,
        concurrentConnections: 10,
        bytesTransferred: input.bytesTransferred,
        durationSeconds: 60,
      };

      const prediction = mlModelManager.predictThreat(mockTelemetry);

      return {
        success: true,
        ipAddress: input.ipAddress,
        prediction,
        timestamp: new Date(),
      };
    }),

  /**
   * Detect anomalies in network traffic
   */
  detectAnomalies: publicProcedure
    .input(
      z.object({
        bytesIn: z.number(),
        bytesOut: z.number(),
        packetsIn: z.number(),
        packetsOut: z.number(),
        uniqueDstIps: z.number(),
        uniqueDstPorts: z.number(),
        dnsQueries: z.number(),
        httpRequests: z.number(),
        failedConnections: z.number(),
      })
    )
    .query(({ input }) => {
      const anomalyResult = mlModelManager.detectAnomaly({
        ...input,
        protocolTcpRatio: 0.7,
        protocolUdpRatio: 0.2,
      });

      return {
        success: true,
        isAnomaly: anomalyResult.isAnomaly,
        anomalyScore: anomalyResult.anomalyScore,
        severity: anomalyResult.anomalyScore > 75 ? 'Critical' : anomalyResult.anomalyScore > 50 ? 'High' : 'Medium',
        timestamp: new Date(),
      };
    }),

  /**
   * Calculate risk score for a network entity
   */
  calculateRisk: publicProcedure
    .input(
      z.object({
        packetRate: z.number(),
        concurrentConnections: z.number(),
        payloadEntropy: z.number(),
        ipReputationScore: z.number(),
        anomalyScore: z.number(),
      })
    )
    .query(({ input }) => {
      const mockTelemetry: NetworkTelemetry = {
        packetSize: 512,
        packetRate: input.packetRate,
        protocol: 'TCP',
        sourcePort: 12345,
        destPort: 443,
        payloadEntropy: input.payloadEntropy,
        ttl: 64,
        flagsSet: 2,
        fragmented: 0,
        geoDistanceKm: 5000,
        ipReputationScore: input.ipReputationScore,
        asnSuspicious: 0,
        concurrentConnections: input.concurrentConnections,
        bytesTransferred: 50000,
        durationSeconds: 60,
      };

      const riskScore = mlModelManager.calculateRiskScore(mockTelemetry, input.anomalyScore);

      return {
        success: true,
        riskScore,
        riskLevel: riskScore > 80 ? 'Critical' : riskScore > 60 ? 'High' : riskScore > 40 ? 'Medium' : 'Low',
        timestamp: new Date(),
      };
    }),

  /**
   * Recognize attack patterns
   */
  recognizePattern: publicProcedure
    .input(
      z.object({
        packetSize: z.number(),
        packetRate: z.number(),
        flagsSet: z.number(),
        durationSeconds: z.number(),
        concurrentConnections: z.number(),
      })
    )
    .query(({ input }) => {
      const mockTelemetry: NetworkTelemetry = {
        packetSize: input.packetSize,
        packetRate: input.packetRate,
        protocol: 'TCP',
        sourcePort: 12345,
        destPort: 443,
        payloadEntropy: 6.5,
        ttl: 64,
        flagsSet: input.flagsSet,
        fragmented: 0,
        geoDistanceKm: 5000,
        ipReputationScore: 50,
        asnSuspicious: 0,
        concurrentConnections: input.concurrentConnections,
        bytesTransferred: 50000,
        durationSeconds: input.durationSeconds,
      };

      const patternResult = mlModelManager.recognizeAttackPattern(mockTelemetry);

      return {
        success: true,
        pattern: patternResult.pattern,
        confidence: patternResult.confidence,
        timestamp: new Date(),
      };
    }),

  /**
   * Assess geographic threat level
   */
  assessGeoThreat: publicProcedure
    .input(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
        ipReputation: z.number(),
      })
    )
    .query(({ input }) => {
      const geoResult = mlModelManager.assessGeoThreat(input.latitude, input.longitude, input.ipReputation);

      return {
        success: true,
        threatLevel: geoResult.threatLevel,
        threatScore: geoResult.score,
        location: {
          latitude: input.latitude,
          longitude: input.longitude,
        },
        timestamp: new Date(),
      };
    }),

  /**
   * Classify malware type
   */
  classifyMalware: publicProcedure
    .input(
      z.object({
        entropy: z.number(),
        fileSize: z.number(),
        apiCalls: z.number(),
      })
    )
    .query(({ input }) => {
      const malwareResult = mlModelManager.classifyMalware(input.entropy, input.fileSize, input.apiCalls);

      return {
        success: true,
        malwareType: malwareResult.malwareType,
        confidence: malwareResult.confidence,
        timestamp: new Date(),
      };
    }),

  /**
   * Classify network flow
   */
  classifyFlow: publicProcedure
    .input(
      z.object({
        packetRate: z.number(),
        concurrentConnections: z.number(),
        payloadEntropy: z.number(),
        bytesTransferred: z.number(),
      })
    )
    .query(({ input }) => {
      const mockTelemetry: NetworkTelemetry = {
        packetSize: 512,
        packetRate: input.packetRate,
        protocol: 'TCP',
        sourcePort: 12345,
        destPort: 443,
        payloadEntropy: input.payloadEntropy,
        ttl: 64,
        flagsSet: 2,
        fragmented: 0,
        geoDistanceKm: 5000,
        ipReputationScore: 50,
        asnSuspicious: 0,
        concurrentConnections: input.concurrentConnections,
        bytesTransferred: input.bytesTransferred,
        durationSeconds: 60,
      };

      const flowResult = mlModelManager.classifyNetworkFlow(mockTelemetry);

      return {
        success: true,
        classification: flowResult.classification,
        confidence: flowResult.confidence,
        timestamp: new Date(),
      };
    }),

  /**
   * Get model information and capabilities
   */
  getModelInfo: publicProcedure.query(() => {
    return {
      success: true,
      models: [
        {
          name: 'Threat Classification',
          type: 'XGBoost',
          accuracy: 0.514,
          status: 'Active',
        },
        {
          name: 'Anomaly Detection',
          type: 'Random Forest',
          accuracy: 1.0,
          status: 'Active',
        },
        {
          name: 'Risk Scoring',
          type: 'Gradient Boosting',
          accuracy: 0.881,
          status: 'Active',
        },
        {
          name: 'Attack Pattern Recognition',
          type: 'XGBoost',
          accuracy: 0.373,
          status: 'Active',
        },
        {
          name: 'Geolocation Threat Assessment',
          type: 'Random Forest',
          accuracy: 0.438,
          status: 'Active',
        },
        {
          name: 'Malware Classification',
          type: 'XGBoost',
          accuracy: 0.378,
          status: 'Active',
        },
        {
          name: 'Network Flow Classification',
          type: 'Gradient Boosting',
          accuracy: 0.78,
          status: 'Active',
        },
      ],
      totalModels: 7,
      version: '1.0.0',
      lastUpdated: new Date('2026-07-15'),
    };
  }),
});

export type ThreatAnalysisRouter = typeof threatAnalysisRouter;
