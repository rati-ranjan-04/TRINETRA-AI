import { createHash } from 'crypto';
import { z } from 'zod';

export interface FileAnalysisResult {
  fileName: string;
  fileSize: number;
  fileType: string;
  hashes: {
    sha256: string;
    sha1: string;
    md5: string;
  };
  entropy: number;
  status: 'safe' | 'suspicious' | 'dangerous' | 'unknown';
  confidence: number;
  indicators: {
    hasMacros: boolean;
    hasEmbeddedUrls: boolean;
    hasSuspiciousStrings: boolean;
    isPacked: boolean;
  };
  recommendations: string[];
  timestamp: string;
}

/**
 * Calculate entropy of a buffer
 * Entropy is a measure of randomness/compression
 * High entropy (close to 8) may indicate encryption or packing
 */
export function calculateEntropy(buffer: Buffer): number {
  const frequencies = new Array(256).fill(0);

  // Count byte frequencies
  for (let i = 0; i < buffer.length; i++) {
    frequencies[buffer[i]]++;
  }

  // Calculate entropy using Shannon entropy formula
  let entropy = 0;
  const length = buffer.length;

  for (const freq of frequencies) {
    if (freq > 0) {
      const probability = freq / length;
      entropy -= probability * Math.log2(probability);
    }
  }

  return entropy;
}

/**
 * Calculate file hashes (SHA-256, SHA-1, MD5)
 */
export function calculateHashes(buffer: Buffer): {
  sha256: string;
  sha1: string;
  md5: string;
} {
  return {
    sha256: createHash('sha256').update(buffer).digest('hex'),
    sha1: createHash('sha1').update(buffer).digest('hex'),
    md5: createHash('md5').update(buffer).digest('hex'),
  };
}

/**
 * Detect macros in Office documents (basic detection)
 */
export function detectMacros(buffer: Buffer, fileName: string): boolean {
  const lowerName = fileName.toLowerCase();

  // Check file extensions
  if (!lowerName.endsWith('.docm') && !lowerName.endsWith('.xlsm') && !lowerName.endsWith('.pptm')) {
    return false;
  }

  // Look for VBA signature in Office files
  const vbaSignatures = [
    Buffer.from([0xD0, 0xCF, 0x11, 0xE0]), // OLE header
    Buffer.from('VBA'),
    Buffer.from('_VBA_PROJECT'),
  ];

  for (const sig of vbaSignatures) {
    if (buffer.includes(sig)) {
      return true;
    }
  }

  return false;
}

/**
 * Extract embedded URLs from file
 */
export function extractEmbeddedUrls(buffer: Buffer): string[] {
  const urls: string[] = [];

  // Convert buffer to string for URL detection
  const text = buffer.toString('utf8', 0, Math.min(buffer.length, 100000));

  // Simple URL regex
  const urlRegex = /(https?:\/\/[^\s<>"{}|\\^`\[\]]*)/gi;
  const matches = text.match(urlRegex);

  if (matches) {
    urls.push(...matches.filter((url, index, self) => self.indexOf(url) === index));
  }

  return urls.slice(0, 10); // Limit to 10 URLs
}

/**
 * Detect suspicious strings in file
 */
export function detectSuspiciousStrings(buffer: Buffer): string[] {
  const suspiciousStrings: string[] = [];

  const text = buffer.toString('utf8', 0, Math.min(buffer.length, 100000));

  // Common malware-related strings
  const indicators = [
    'cmd.exe',
    'powershell',
    'rundll32',
    'wscript',
    'cscript',
    'regsvr32',
    'mshta',
    'certutil',
    'bitsadmin',
    'whoami',
    'ipconfig',
    'tasklist',
    'systeminfo',
    'net user',
    'reg add',
    'del /s /q',
  ];

  for (const indicator of indicators) {
    if (text.toLowerCase().includes(indicator)) {
      suspiciousStrings.push(indicator);
    }
  }

  return Array.from(new Set(suspiciousStrings)); // Remove duplicates
}

/**
 * Detect if file is likely packed
 */
export function detectPacked(buffer: Buffer, entropy: number): boolean {
  // High entropy often indicates compression or encryption
  if (entropy > 7.5) {
    return true;
  }

  // Check for common packer signatures
  const packerSignatures = [
    Buffer.from('UPX'),
    Buffer.from('PEiD'),
    Buffer.from('!This program cannot be run'),
  ];

  for (const sig of packerSignatures) {
    if (buffer.includes(sig)) {
      return true;
    }
  }

  return false;
}

/**
 * Analyze uploaded file
 */
export async function analyzeFile(
  buffer: Buffer,
  fileName: string,
  fileType: string
): Promise<FileAnalysisResult> {
  // Validate file size (max 50MB)
  if (buffer.length > 50 * 1024 * 1024) {
    throw new Error('File size exceeds 50MB limit');
  }

  // Calculate hashes
  const hashes = calculateHashes(buffer);

  // Calculate entropy
  const entropy = calculateEntropy(buffer);

  // Detect indicators
  const hasMacros = detectMacros(buffer, fileName);
  const embeddedUrls = extractEmbeddedUrls(buffer);
  const suspiciousStrings = detectSuspiciousStrings(buffer);
  const isPacked = detectPacked(buffer, entropy);

  // Determine status and confidence
  let status: 'safe' | 'suspicious' | 'dangerous' | 'unknown' = 'unknown';
  let confidence = 0.5;
  const recommendations: string[] = [];

  // Risk assessment
  const riskFactors = [
    hasMacros ? 1 : 0,
    embeddedUrls.length > 0 ? 1 : 0,
    suspiciousStrings.length > 0 ? 2 : 0,
    isPacked ? 1 : 0,
  ];

  const totalRisk = riskFactors.reduce((a, b) => a + b, 0);

  if (totalRisk >= 4) {
    status = 'dangerous';
    confidence = 0.9;
    recommendations.push('⚠️ Do not execute this file');
    recommendations.push('Submit to antivirus for analysis');
    recommendations.push('Check file origin and legitimacy');
  } else if (totalRisk >= 2) {
    status = 'suspicious';
    confidence = 0.75;
    recommendations.push('⚠️ Exercise caution with this file');
    recommendations.push('Scan with antivirus before opening');
    recommendations.push('Verify file source');
  } else if (totalRisk === 0) {
    status = 'safe';
    confidence = 0.8;
    recommendations.push('✓ No obvious malicious indicators detected');
    recommendations.push('Standard security practices still recommended');
  }

  // Add specific recommendations
  if (hasMacros) {
    recommendations.push('⚠️ File contains macros - disable if not needed');
  }

  if (embeddedUrls.length > 0) {
    recommendations.push(`⚠️ File contains ${embeddedUrls.length} embedded URL(s)`);
  }

  if (isPacked) {
    recommendations.push('⚠️ File appears to be packed or compressed');
  }

  if (entropy > 7.5) {
    recommendations.push('⚠️ High entropy detected - possible encryption');
  }

  return {
    fileName,
    fileSize: buffer.length,
    fileType,
    hashes,
    entropy,
    status,
    confidence,
    indicators: {
      hasMacros,
      hasEmbeddedUrls: embeddedUrls.length > 0,
      hasSuspiciousStrings: suspiciousStrings.length > 0,
      isPacked,
    },
    recommendations: recommendations.slice(0, 5), // Limit to 5 recommendations
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validate file analysis input
 */
export const FileAnalysisInputSchema = z.object({
  fileName: z.string().min(1).max(255),
  fileType: z.string().max(50),
  fileBuffer: z.instanceof(Buffer),
});

export type FileAnalysisInput = z.infer<typeof FileAnalysisInputSchema>;
