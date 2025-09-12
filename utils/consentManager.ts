
// =============================================
// utils/consentManager.ts (client-side stub)
// =============================================

export interface ConsentRecord {
  id: string;
  subject: string; // whose data is this (e.g., "self")
  grantedBy: string; // user ID or name
  scope: string[]; // e.g., ["notes", "uploaded_files"]
  expiresAt?: number;
  createdAt: number;
}

const consents: ConsentRecord[] = [];

export function grantConsent(subject: string, grantedBy: string, scope: string[], expiresAt?: number) {
  const rec: ConsentRecord = {
    id: `cons_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    subject,
    grantedBy,
    scope,
    createdAt: Date.now(),
    expiresAt,
  };
  consents.push(rec);
  return rec;
}

export function hasConsent(scope: string): boolean {
  const now = Date.now();
  return consents.some((c) => (!c.expiresAt || c.expiresAt > now) && c.scope.includes(scope));
}

export function listConsent(): ConsentRecord[] { return [...consents]; }