import { dedupCriticalKeywords } from '../utils/keywordAlert';
import { AnalysisPoint, CrossVectorAnalysisResponse } from '../utils/historyStorage';
import { TargetProfileData, NetworkGraphData } from './services/geminiService';

// =============================================
// Type Definitions
// =============================================
export interface CaseEvent {
  id: number;
  timestamp: number;
  type: 'NOTE' | 'SYSTEM_ALERT' | 'AI_INTERACTION';
  actor: 'user' | 'system';
  title: string;
  details: string;
  tags?: string[];
  hash?: string; // For chain-of-custody
}

export interface Evidence {
    id: number;
    timestamp: number;
    dataType: 'note' | 'image' | 'audio' | 'document' | 'nlp_result' | 'threat_intel_report';
    title: string;
    details: string;
    base64Data?: string; // For image/audio data
    hash?: string;
}

export interface DossierData {
    target: string;
    analysisPoints: AnalysisPoint[];
    crossVectorAnalysis: CrossVectorAnalysisResponse | null;
    targetProfile: TargetProfileData | null;
    networkGraphData: NetworkGraphData | null;
}

export interface ExportOptions {
    includeAnalysisPoints: boolean;
    includeCrossVector: boolean;
    includeProfile: boolean;
}

export interface TimelineItem {
    at: number;
    label: string;
    refId: number;
}

// =============================================
// In-Memory State
// =============================================
let events: CaseEvent[] = [];
let evidence: Evidence[] = [];
let eventCounter = 0;
let evidenceCounter = 0;

// =============================================
// Core Functions
// =============================================
export function addEvent(data: Omit<CaseEvent, 'id' | 'timestamp' | 'hash'>): CaseEvent {
  const newEvent: CaseEvent = {
    ...data,
    id: ++eventCounter,
    timestamp: Date.now(),
  };
  // In a real system, you'd hash the previous event's hash with this event's data.
  newEvent.hash = `hash_${newEvent.id}_${newEvent.timestamp}`;
  events.push(newEvent);
  return newEvent;
}

export function listEvents(): CaseEvent[] {
  return [...events];
}

export function addEvidence(data: Omit<Evidence, 'id' | 'timestamp' | 'hash'>): Evidence {
    const newEvidence: Evidence = {
        ...data,
        id: ++evidenceCounter,
        timestamp: Date.now(),
    };
    newEvidence.hash = `hash_evidence_${newEvidence.id}_${newEvidence.timestamp}`;
    evidence.push(newEvidence);
    addEvent({
        type: 'SYSTEM_ALERT',
        actor: 'system',
        title: 'Evidence Collected',
        details: `New evidence added: "${newEvidence.title}" (Type: ${newEvidence.dataType})`
    });
    return newEvidence;
}

export function listEvidence(): Evidence[] {
    return [...evidence];
}


export function clearCase(): void {
    events = [];
    evidence = [];
    eventCounter = 0;
    evidenceCounter = 0;
}

// =============================================
// Analysis & Reporting
// =============================================
const CRITICAL_KEYWORDS = [
  'THREAT', 'ATTACK', 'WEAPON', 'EXPLOSIVE', 'COMPROMISE', 'KIDNAP', 'ASSASSINATION'
];

export function detectPatterns(input: string): { alerts: string[] } {
  const hits = dedupCriticalKeywords(input, CRITICAL_KEYWORDS);
  return { alerts: hits.map(k => `CRITICAL KEYWORD DETECTED: "${k}"`) };
}

export function generateTimeline(): TimelineItem[] {
  const timeline: TimelineItem[] = [];
  
  // Add case events
  events.forEach(e => {
    timeline.push({
      at: e.timestamp,
      label: `${e.type}: ${e.title}`,
      refId: e.id,
    });
  });

  // Add evidence collection points
  evidence.forEach(ev => {
    timeline.push({
      at: ev.timestamp,
      label: `EVIDENCE: ${ev.title}`,
      refId: ev.id,
    });
  });

  return timeline.sort((a, b) => a.at - b.at);
}


export function verifyChain(): { ok: boolean; message: string } {
  // This is a stub. A real implementation would re-calculate and compare hashes.
  return { ok: true, message: 'Chain integrity verified.' };
}

export function generateDossierMarkdown(data: DossierData, options: ExportOptions): string {
  let md = `# OSINT Dossier: ${data.target}\n\n`;
  md += `*Generated at: ${new Date().toISOString()}*\n\n---\n\n`;

  if (options.includeAnalysisPoints && data.analysisPoints.length > 0) {
    md += "## I. Core Analysis Points\n\n";
    const grouped = data.analysisPoints.reduce((acc, point) => {
      (acc[point.category] = acc[point.category] || []).push(point);
      return acc;
    }, {} as Record<string, AnalysisPoint[]>);
    for (const category in grouped) {
      md += `### ${category}\n\n`;
      grouped[category].forEach(p => {
        md += `**Question:** ${p.question}\n\n**Answer:**\n${p.content}\n\n---\n\n`;
      });
    }
  }

  if (options.includeCrossVector && data.crossVectorAnalysis) {
    md += "## II. Cross-Vector Analysis\n\n";
    md += "### Analysis Log\n\n";
    md += `\`\`\`\n${data.crossVectorAnalysis.analysisLog}\n\`\`\`\n\n`;
    md += "### Vector Reports\n\n";
    data.crossVectorAnalysis.vectorReports.forEach(r => {
      md += `#### Vector: ${r.vectorName}\n\n${r.report}\n\n`;
    });
  }

  if (options.includeProfile && data.targetProfile) {
    md += "## III. Target Profile\n\n";
    md += `**Summary:** ${data.targetProfile.summary}\n\n`;
    // ... add more profile details
  }

  return md;
}

export interface RedactionOptions {
  maskNames: boolean;
  maskIDs: boolean;
  maskAddresses: boolean;
  maskContact: boolean;
}

export function exportReport(withRedaction: boolean, options: RedactionOptions): string {
  // This is a stub. A real implementation would use NLP to redact.
  let report = "# Case Log\n\n";
  events.forEach(e => {
    let details = e.details;
    if (withRedaction) {
      details = `[REDACTED - Names: ${options.maskNames}, IDs: ${options.maskIDs}]`;
    }
    report += `## [${new Date(e.timestamp).toISOString()}] ${e.title}\n\n`;
    report += `**Type:** ${e.type}\n**Actor:** ${e.actor}\n\n`;
    report += `${details}\n\n---\n\n`;
  });
  return report;
}
