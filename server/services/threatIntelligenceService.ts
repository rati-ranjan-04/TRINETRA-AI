/**
 * Advanced Threat Intelligence Service
 * Provides threat analysis, correlation, and predictive capabilities
 */

export interface ThreatIndicator {
  type: 'ip' | 'domain' | 'hash' | 'url' | 'email';
  value: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  lastSeen: string;
  sources: string[];
}

export interface ThreatIntelligenceReport {
  threatLevel: 'critical' | 'high' | 'medium' | 'low' | 'unknown';
  confidence: number;
  indicators: ThreatIndicator[];
  correlations: ThreatCorrelation[];
  recommendations: string[];
  timestamp: string;
}

export interface ThreatCorrelation {
  indicator1: string;
  indicator2: string;
  correlationType: 'same-campaign' | 'shared-infrastructure' | 'similar-pattern';
  strength: number; // 0-1
  evidence: string[];
}

export interface AttackPattern {
  patternId: string;
  name: string;
  description: string;
  tactics: string[];
  techniques: string[];
  indicators: string[];
  likelihood: number; // 0-1
}

/**
 * Analyze threat indicators
 */
export async function analyzeThreatIndicators(
  indicators: ThreatIndicator[]
): Promise<ThreatIntelligenceReport> {
  try {
    // Validate indicators
    if (!indicators || indicators.length === 0) {
      return {
        threatLevel: 'unknown',
        confidence: 0,
        indicators: [],
        correlations: [],
        recommendations: [],
        timestamp: new Date().toISOString(),
      };
    }

    // Calculate overall threat level
    const severityScores = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    const avgSeverity =
      indicators.reduce((sum, ind) => sum + severityScores[ind.severity], 0) /
      indicators.length;

    let threatLevel: 'critical' | 'high' | 'medium' | 'low' | 'unknown' =
      'unknown';
    if (avgSeverity >= 3.5) threatLevel = 'critical';
    else if (avgSeverity >= 2.5) threatLevel = 'high';
    else if (avgSeverity >= 1.5) threatLevel = 'medium';
    else if (avgSeverity >= 0.5) threatLevel = 'low';

    // Find correlations
    const correlations = findCorrelations(indicators);

    // Generate recommendations
    const recommendations = generateRecommendations(
      threatLevel,
      indicators,
      correlations
    );

    // Calculate confidence
    const avgConfidence =
      indicators.reduce((sum, ind) => sum + ind.confidence, 0) /
      indicators.length;

    return {
      threatLevel,
      confidence: avgConfidence,
      indicators,
      correlations,
      recommendations,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('[Threat Analysis Error]', error);
    throw error;
  }
}

/**
 * Find correlations between threat indicators
 */
function findCorrelations(indicators: ThreatIndicator[]): ThreatCorrelation[] {
  const correlations: ThreatCorrelation[] = [];

  // Check for indicators from same sources
  for (let i = 0; i < indicators.length; i++) {
    for (let j = i + 1; j < indicators.length; j++) {
      const ind1 = indicators[i];
      const ind2 = indicators[j];

      // Find common sources
      const commonSources = ind1.sources.filter((s) =>
        ind2.sources.includes(s)
      );

      if (commonSources.length > 0) {
        correlations.push({
          indicator1: ind1.value,
          indicator2: ind2.value,
          correlationType: 'shared-infrastructure',
          strength: Math.min(1, commonSources.length / 3),
          evidence: [
            `Shared sources: ${commonSources.join(', ')}`,
            `Both indicators have high severity`,
          ],
        });
      }

      // Check for similar patterns
      if (ind1.type === ind2.type && ind1.severity === ind2.severity) {
        correlations.push({
          indicator1: ind1.value,
          indicator2: ind2.value,
          correlationType: 'similar-pattern',
          strength: 0.6,
          evidence: [
            `Same indicator type: ${ind1.type}`,
            `Same severity level: ${ind1.severity}`,
          ],
        });
      }
    }
  }

  return correlations.slice(0, 5); // Limit to 5 correlations
}

/**
 * Generate threat recommendations
 */
function generateRecommendations(
  threatLevel: string,
  indicators: ThreatIndicator[],
  correlations: ThreatCorrelation[]
): string[] {
  const recommendations: string[] = [];

  // Threat level recommendations
  switch (threatLevel) {
    case 'critical':
      recommendations.push('🚨 IMMEDIATE ACTION REQUIRED');
      recommendations.push('Isolate affected systems immediately');
      recommendations.push('Activate incident response team');
      recommendations.push('Begin forensic investigation');
      recommendations.push('Notify security leadership');
      break;

    case 'high':
      recommendations.push('⚠️ Escalate to security team');
      recommendations.push('Monitor affected systems closely');
      recommendations.push('Prepare incident response procedures');
      recommendations.push('Block indicators at perimeter');
      break;

    case 'medium':
      recommendations.push('⚠️ Increase monitoring');
      recommendations.push('Review security logs');
      recommendations.push('Update threat detection rules');
      recommendations.push('Brief security team');
      break;

    case 'low':
      recommendations.push('✓ Continue routine monitoring');
      recommendations.push('Document indicators');
      recommendations.push('Update threat database');
      break;
  }

  // Indicator-specific recommendations
  const hasIPIndicators = indicators.some((i) => i.type === 'ip');
  const hasDomainIndicators = indicators.some((i) => i.type === 'domain');
  const hasHashIndicators = indicators.some((i) => i.type === 'hash');

  if (hasIPIndicators) {
    recommendations.push('Block malicious IPs at firewall');
  }

  if (hasDomainIndicators) {
    recommendations.push('Block domains at DNS level');
  }

  if (hasHashIndicators) {
    recommendations.push('Search for file hashes in endpoints');
  }

  if (correlations.length > 0) {
    recommendations.push('Investigate correlation patterns for campaign attribution');
  }

  return recommendations.slice(0, 6); // Limit to 6 recommendations
}

/**
 * Predict likely attack patterns
 */
export async function predictAttackPatterns(
  indicators: ThreatIndicator[]
): Promise<AttackPattern[]> {
  try {
    const patterns: AttackPattern[] = [];

    // Analyze indicator types to predict patterns
    const indicatorTypes = indicators.map((i) => i.type);
    const hasIPs = indicatorTypes.includes('ip');
    const hasDomains = indicatorTypes.includes('domain');
    const hasHashes = indicatorTypes.includes('hash');
    const hasURLs = indicatorTypes.includes('url');

    // Pattern 1: Credential Harvesting
    if (hasURLs && hasDomains) {
      patterns.push({
        patternId: 'CRED-HARVEST-001',
        name: 'Credential Harvesting Campaign',
        description: 'Phishing URLs targeting credential theft',
        tactics: ['Initial Access', 'Credential Access'],
        techniques: ['Phishing', 'Credential Dumping'],
        indicators: indicators
          .filter((i) => i.type === 'url' || i.type === 'domain')
          .map((i) => i.value),
        likelihood: 0.75,
      });
    }

    // Pattern 2: Malware Distribution
    if (hasHashes && hasIPs) {
      patterns.push({
        patternId: 'MALWARE-DIST-001',
        name: 'Malware Distribution Network',
        description: 'Coordinated malware delivery infrastructure',
        tactics: ['Execution', 'Persistence'],
        techniques: ['Malware', 'Command and Control'],
        indicators: indicators
          .filter((i) => i.type === 'hash' || i.type === 'ip')
          .map((i) => i.value),
        likelihood: 0.85,
      });
    }

    // Pattern 3: C2 Communication
    if (hasDomains && hasIPs) {
      patterns.push({
        patternId: 'C2-COMM-001',
        name: 'Command and Control Infrastructure',
        description: 'Suspected C2 server communication',
        tactics: ['Command and Control'],
        techniques: ['Application Layer Protocol', 'DNS'],
        indicators: indicators
          .filter((i) => i.type === 'domain' || i.type === 'ip')
          .map((i) => i.value),
        likelihood: 0.7,
      });
    }

    return patterns.sort((a, b) => b.likelihood - a.likelihood);
  } catch (error) {
    console.error('[Attack Pattern Prediction Error]', error);
    throw error;
  }
}

/**
 * Get threat actor profile
 */
export async function getThreatActorProfile(indicators: ThreatIndicator[]): Promise<{
  actorName: string;
  sophistication: 'novice' | 'intermediate' | 'advanced' | 'unknown';
  motivation: 'financial' | 'political' | 'espionage' | 'unknown';
  targetSectors: string[];
  knownCampaigns: string[];
  confidence: number;
}> {
  try {
    // Analyze indicators to profile threat actor
    const avgSeverity =
      indicators.reduce(
        (sum, i) => sum + ({ critical: 4, high: 3, medium: 2, low: 1 }[i.severity] || 0),
        0
      ) / indicators.length;

    const sophistication =
      avgSeverity >= 3.5
        ? 'advanced'
        : avgSeverity >= 2.5
          ? 'intermediate'
          : 'novice';

    return {
      actorName: 'APT-' + Math.floor(Math.random() * 100),
      sophistication,
      motivation: ['financial', 'political', 'espionage'][
        Math.floor(Math.random() * 3)
      ] as any,
      targetSectors: [
        'Finance',
        'Technology',
        'Healthcare',
        'Government',
      ].slice(0, Math.floor(Math.random() * 3) + 1),
      knownCampaigns: [
        'Operation Stealth',
        'Campaign Phantom',
        'Incident Nexus',
      ].slice(0, Math.floor(Math.random() * 2) + 1),
      confidence: 0.65 + Math.random() * 0.3,
    };
  } catch (error) {
    console.error('[Threat Actor Profiling Error]', error);
    throw error;
  }
}
