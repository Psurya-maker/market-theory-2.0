/**
 * Pure zero-dependency PDF 1.4 generator for Personal Risk Report (R3.4).
 * Generates a valid, downloadable application/pdf Blob with zero private PII
 * (no email, UID, or passwords) and clear educational disclaimers.
 */

import type { MarketCrashSimulationResult, RiskProfileResult } from '../../shared/riskEducation';

export interface PersonalRiskReportInput {
  generatedAtIso: string;
  portfolioSourceLabel: string;
  riskProfile: RiskProfileResult;
  crashSimulation: MarketCrashSimulationResult;
}

function sanitizePdfText(text: string): string {
  // Strip non-ASCII characters (e.g. ₹ -> INR) and escape PDF string literals
  return text
    .replace(/₹/g, 'INR ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!w) continue;
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = w;
    } else {
      current = current ? `${current} ${w}` : w;
    }
  }
  if (current) lines.push(current.trim());
  return lines.length > 0 ? lines : [''];
}

export function buildRiskReportLines(input: PersonalRiskReportInput): string[] {
  const { riskProfile, crashSimulation } = input;
  const lines: string[] = [
    'MARKET THEORY — PERSONAL EDUCATIONAL RISK REPORT',
    `Generated: ${input.generatedAtIso.slice(0, 10)} | Portfolio Source: ${input.portfolioSourceLabel}`,
    '------------------------------------------------------------------------------------',
    `1. RISK PROFILE CLASSIFICATION: ${riskProfile.category.toUpperCase()} (${riskProfile.totalScore}/${riskProfile.maxScore})`,
    ...wrapLine(riskProfile.explanation),
    ...wrapLine(`Limitations: ${riskProfile.limitations}`),
    '',
    '2. PORTFOLIO EXPOSURE & HYPOTHETICAL 20% MARKET CRASH SIMULATION',
    `Scenario: ${crashSimulation.scenarioLabel}`,
    `Cash Buffer: INR ${crashSimulation.cashBalance.toLocaleString('en-IN')}`,
    `Before Crash: Equity INR ${crashSimulation.beforeInvestedValue.toLocaleString('en-IN')} | Total INR ${crashSimulation.beforePortfolioValue.toLocaleString('en-IN')}`,
    `After -${crashSimulation.fallPercent}% Fall: Equity INR ${crashSimulation.afterInvestedValue.toLocaleString('en-IN')} | Total INR ${crashSimulation.afterPortfolioValue.toLocaleString('en-IN')}`,
    `Hypothetical Portfolio Impact: -INR ${crashSimulation.totalPortfolioLoss.toLocaleString('en-IN')} (-${crashSimulation.totalPortfolioLossPercent}%)`,
    '',
    'Holdings Breakdown:',
  ];

  if (crashSimulation.holdingImpacts.length === 0) {
    lines.push('  No priced equity holdings in selected portfolio (100% cash or prices unavailable).');
  } else {
    for (const h of crashSimulation.holdingImpacts.slice(0, 12)) {
      lines.push(
        `  - ${h.symbol} (${h.shares} sh @ INR ${h.referencePrice}): INR ${h.beforeValue.toLocaleString('en-IN')} -> INR ${h.afterValue.toLocaleString('en-IN')} (-INR ${h.lossAmount.toLocaleString('en-IN')})`
      );
    }
  }

  lines.push('', '3. EDUCATIONAL RISK HABITS & RECOMMENDATIONS');
  for (const rec of riskProfile.educationalRecommendations) {
    lines.push(...wrapLine(`  * ${rec}`));
  }

  lines.push(
    '',
    '------------------------------------------------------------------------------------',
    'DISCLAIMER: Strictly for financial education. Not SEBI-registered investment advice,',
    'no guaranteed returns, and no private account identifiers (email/UID) are included.'
  );

  return lines;
}

export function generateRiskReportPdfBytes(input: PersonalRiskReportInput): Uint8Array {
  const lines = buildRiskReportLines(input).slice(0, 48);

  const streamOps: string[] = ['BT', '/F1 10 Tf', '48 760 Td', '14 TL'];
  lines.forEach((line, idx) => {
    const safe = sanitizePdfText(line);
    if (idx === 0) {
      streamOps.push(`(${safe}) Tj`);
    } else {
      streamOps.push(`T* (${safe}) Tj`);
    }
  });
  streamOps.push('ET');
  const streamContent = streamOps.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export function generateRiskReportPdfBlob(input: PersonalRiskReportInput): Blob {
  const bytes = generateRiskReportPdfBytes(input);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'application/pdf' });
}
