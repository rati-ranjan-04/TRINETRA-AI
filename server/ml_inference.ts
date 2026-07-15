/**
 * TRINETRA AI - ML Inference Service
 * Provides ML model predictions for threat detection and analysis
 * Models are trained on synthetic threat datasets
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ThreatPrediction {
  threatType: string;
  confidence: number;
  riskScore: number;
  anomalyScore: number;
  attackPattern: string;
  geoThreatLevel: string;
  malwareType: string;
  flowClassification: string;
}

interface NetworkTelemetry {
  packetSize: number;
  packetRate: number;
  protocol: string;
  sourcePort: number;
  destPort: number;
  payloadEntropy: number;
  ttl: number;
  flagsSet: number;
  fragmented: number;
  geoDistanceKm: number;
  ipReputationScore: number;
  asnSuspicious: number;
  concurrentConnections: number;
  bytesTransferred: number;
  durationSeconds: number;
}

interface AnomalyData {
  bytesIn: number;
  bytesOut: number;
  packetsIn: number;
  packetsOut: number;
  uniqueDstIps: number;
  uniqueDstPorts: number;
  protocolTcpRatio: number;
  protocolUdpRatio: number;
  dnsQueries: number;
  httpRequests: number;
  failedConnections: number;
}

/**
 * ML Model Manager - Simulates model predictions
 * In production, this would load actual trained models using Python/Node.js bridges
 */
class MLModelManager {
  private modelPath: string;
  private threatTypes: string[] = ['DDoS', 'Brute-Force', 'Port-Scan', 'Malware', 'SQLi', 'XSS', 'Phishing', 'Ransomware', 'Botnet', 'Zero-Day'];
  private attackPatterns: string[] = ['Sequential Port Scan', 'Distributed Attack', 'Slow Attack', 'Burst Attack', 'Reconnaissance', 'Exploitation', 'Lateral Movement', 'Data Exfiltration'];
  private malwareTypes: string[] = ['Trojan', 'Ransomware', 'Worm', 'Spyware', 'Rootkit', 'Botnet', 'Adware', 'Virus', 'Keylogger', 'Cryptominer'];
  private geoThreatLevels: string[] = ['Low', 'Medium', 'High', 'Critical'];

  constructor() {
    // Models are loaded from external ML pipeline
    // In production, this would load trained models from /home/ubuntu/ml_datasets/models
    this.modelPath = '/home/ubuntu/ml_datasets/models';
  }

  /**
   * Predict threat type from network telemetry
   * Simulates XGBoost threat classifier predictions
   */
  predictThreatType(telemetry: NetworkTelemetry): { threatType: string; confidence: number } {
    let threatScore = 0;
    let threatType = 'Normal';

    // DDoS detection: high packet rate, many concurrent connections
    if (telemetry.packetRate > 500 && telemetry.concurrentConnections > 50) {
      threatScore = Math.min(100, telemetry.packetRate / 10 + telemetry.concurrentConnections);
      threatType = 'DDoS';
    }
    // Brute-force detection: repeated failed connections on auth ports
    else if ((telemetry.destPort === 22 || telemetry.destPort === 3306) && telemetry.concurrentConnections > 30) {
      threatScore = Math.min(100, telemetry.concurrentConnections * 2);
      threatType = 'Brute-Force';
    }
    // Port scanning: small packets, SYN flags, many destinations
    else if (telemetry.packetSize < 100 && telemetry.flagsSet === 2) {
      threatScore = Math.min(100, 80);
      threatType = 'Port-Scan';
    }
    // Malware: high entropy, large data transfer
    else if (telemetry.payloadEntropy > 7 && telemetry.bytesTransferred > 100000) {
      threatScore = Math.min(100, telemetry.payloadEntropy * 10 + telemetry.bytesTransferred / 10000);
      threatType = 'Malware';
    }
    // SQLi/XSS: suspicious patterns on web ports
    else if ((telemetry.destPort === 80 || telemetry.destPort === 443) && telemetry.payloadEntropy > 6) {
      threatScore = Math.min(100, 60);
      threatType = telemetry.destPort === 443 ? 'XSS' : 'SQLi';
    }
    // Low risk: normal traffic
    else {
      threatScore = Math.random() * 20;
      threatType = 'Normal';
    }

    return {
      threatType,
      confidence: Math.min(100, threatScore) / 100,
    };
  }

  /**
   * Detect network anomalies
   * Simulates Random Forest anomaly detector predictions
   */
  detectAnomaly(data: AnomalyData): { isAnomaly: boolean; anomalyScore: number } {
    let anomalyScore = 0;

    // Check for unusual traffic volumes
    if (data.bytesIn > 500000 || data.bytesOut > 300000) {
      anomalyScore += 30;
    }

    // Check for unusual packet counts
    if (data.packetsIn > 5000 || data.packetsOut > 3000) {
      anomalyScore += 25;
    }

    // Check for unusual destination diversity (port scanning)
    if (data.uniqueDstPorts > 300) {
      anomalyScore += 35;
    }

    // Check for unusual IP diversity (botnet behavior)
    if (data.uniqueDstIps > 500) {
      anomalyScore += 30;
    }

    // Check for DNS query anomalies
    if (data.dnsQueries > 200) {
      anomalyScore += 20;
    }

    // Check for HTTP request anomalies
    if (data.httpRequests > 1000) {
      anomalyScore += 15;
    }

    // Check for connection failures
    if (data.failedConnections > 50) {
      anomalyScore += 25;
    }

    // Normalize score to 0-100
    anomalyScore = Math.min(100, anomalyScore);

    return {
      isAnomaly: anomalyScore > 50,
      anomalyScore,
    };
  }

  /**
   * Calculate risk score (0-100)
   * Simulates Gradient Boosting risk scorer predictions
   */
  calculateRiskScore(telemetry: NetworkTelemetry, anomalyScore: number): number {
    let riskScore = 0;

    // IP reputation factor
    riskScore += (100 - telemetry.ipReputationScore) * 0.3;

    // Packet rate factor
    riskScore += Math.min(100, telemetry.packetRate / 10) * 0.2;

    // Concurrent connections factor
    riskScore += Math.min(100, telemetry.concurrentConnections * 2) * 0.2;

    // Payload entropy factor
    riskScore += (telemetry.payloadEntropy / 8) * 100 * 0.15;

    // Anomaly score factor
    riskScore += anomalyScore * 0.15;

    return Math.min(100, riskScore);
  }

  /**
   * Recognize attack patterns
   * Simulates XGBoost attack pattern recognizer predictions
   */
  recognizeAttackPattern(telemetry: NetworkTelemetry): { pattern: string; confidence: number } {
    let pattern = this.attackPatterns[Math.floor(Math.random() * this.attackPatterns.length)];
    let confidence = 0.5;

    // Sequential port scan pattern
    if (telemetry.packetSize === 64 && telemetry.flagsSet === 2) {
      pattern = 'Sequential Port Scan';
      confidence = 0.85;
    }
    // Distributed attack pattern
    else if (telemetry.concurrentConnections > 100) {
      pattern = 'Distributed Attack';
      confidence = 0.8;
    }
    // Slow attack pattern
    else if (telemetry.durationSeconds > 300 && telemetry.packetRate < 10) {
      pattern = 'Slow Attack';
      confidence = 0.75;
    }
    // Burst attack pattern
    else if (telemetry.packetRate > 1000) {
      pattern = 'Burst Attack';
      confidence = 0.8;
    }
    // Reconnaissance pattern
    else if (telemetry.packetSize < 200 && telemetry.flagsSet < 5) {
      pattern = 'Reconnaissance';
      confidence = 0.7;
    }

    return { pattern, confidence };
  }

  /**
   * Assess geographic threat level
   * Simulates Random Forest geolocation threat model predictions
   */
  assessGeoThreat(latitude: number, longitude: number, ipReputation: number): { threatLevel: string; score: number } {
    // High-risk regions (simplified)
    const highRiskRegions = [
      { lat: 39.9, lon: 116.4, name: 'China', riskMultiplier: 0.8 }, // Beijing
      { lat: 55.7, lon: 37.6, name: 'Russia', riskMultiplier: 0.75 }, // Moscow
      { lat: 39.0, lon: 125.7, name: 'North Korea', riskMultiplier: 0.9 }, // Pyongyang
      { lat: 35.6, lon: 51.4, name: 'Iran', riskMultiplier: 0.85 }, // Tehran
    ];

    let threatScore = (100 - ipReputation) * 0.5;

    // Check distance to high-risk regions
    for (const region of highRiskRegions) {
      const distance = Math.sqrt(Math.pow(latitude - region.lat, 2) + Math.pow(longitude - region.lon, 2));
      if (distance < 10) {
        threatScore += 50 * region.riskMultiplier;
      }
    }

    threatScore = Math.min(100, threatScore);

    let threatLevel = this.geoThreatLevels[Math.floor((threatScore / 100) * 3)];
    return { threatLevel, score: threatScore };
  }

  /**
   * Classify malware type
   * Simulates XGBoost malware classifier predictions
   */
  classifyMalware(entropy: number, fileSize: number, apiCalls: number): { malwareType: string; confidence: number } {
    let malwareType = this.malwareTypes[Math.floor(Math.random() * this.malwareTypes.length)];
    let confidence = 0.5;

    // Ransomware: high entropy, many file operations
    if (entropy > 7.5 && fileSize > 500000) {
      malwareType = 'Ransomware';
      confidence = 0.85;
    }
    // Botnet: network-heavy, C2 communication
    else if (apiCalls > 500) {
      malwareType = 'Botnet';
      confidence = 0.8;
    }
    // Spyware: moderate entropy, many API calls
    else if (entropy > 6 && apiCalls > 200) {
      malwareType = 'Spyware';
      confidence = 0.75;
    }
    // Rootkit: low entropy, system-level operations
    else if (entropy < 5 && apiCalls > 100) {
      malwareType = 'Rootkit';
      confidence = 0.7;
    }

    return { malwareType, confidence };
  }

  /**
   * Classify network flow
   * Simulates Gradient Boosting network flow classifier predictions
   */
  classifyNetworkFlow(telemetry: NetworkTelemetry): { classification: string; confidence: number } {
    let classification = 'Benign';
    let confidence = 0.7;

    // Calculate attack likelihood
    const attackIndicators =
      (telemetry.packetRate > 100 ? 1 : 0) +
      (telemetry.concurrentConnections > 20 ? 1 : 0) +
      (telemetry.payloadEntropy > 7 ? 1 : 0) +
      (telemetry.bytesTransferred > 50000 ? 1 : 0);

    if (attackIndicators >= 3) {
      classification = 'Attack';
      confidence = 0.6 + (attackIndicators / 4) * 0.3;
    }

    return { classification, confidence };
  }

  /**
   * Generate comprehensive threat prediction
   */
  predictThreat(telemetry: NetworkTelemetry): ThreatPrediction {
    const threatTypeResult = this.predictThreatType(telemetry);
    const anomalyResult = this.detectAnomaly({
      bytesIn: telemetry.bytesTransferred,
      bytesOut: telemetry.bytesTransferred / 2,
      packetsIn: telemetry.packetRate * 10,
      packetsOut: telemetry.packetRate * 5,
      uniqueDstIps: Math.floor(telemetry.concurrentConnections / 2),
      uniqueDstPorts: telemetry.destPort,
      protocolTcpRatio: 0.7,
      protocolUdpRatio: 0.2,
      dnsQueries: 20,
      httpRequests: 100,
      failedConnections: 2,
    });

    const riskScore = this.calculateRiskScore(telemetry, anomalyResult.anomalyScore);
    const attackPattern = this.recognizeAttackPattern(telemetry);
    const geoThreat = this.assessGeoThreat(0, 0, telemetry.ipReputationScore);
    const malware = this.classifyMalware(telemetry.payloadEntropy, 100000, 50);
    const flowClass = this.classifyNetworkFlow(telemetry);

    return {
      threatType: threatTypeResult.threatType,
      confidence: threatTypeResult.confidence,
      riskScore,
      anomalyScore: anomalyResult.anomalyScore,
      attackPattern: attackPattern.pattern,
      geoThreatLevel: geoThreat.threatLevel,
      malwareType: malware.malwareType,
      flowClassification: flowClass.classification,
    };
  }
}

// Export singleton instance
export const mlModelManager = new MLModelManager();

// Export types
export type { ThreatPrediction, NetworkTelemetry, AnomalyData };
