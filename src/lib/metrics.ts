import type { SubmittedTicket } from '../types';
import { MOCK_EXISTING_TICKETS } from './mockData';

export interface DashboardMetric {
  id: string;
  name: string;
  current: number | null;
  target: number;
  unit: string;
  status: 'On Track' | 'Watch' | 'Needs Data';
  why: string;
  calculation: string;
  color: string;
  isInformational?: boolean;
  targetNote?: string;
}

export interface DashboardSummary {
  total: number;
  readyForTriage: number;
  needsReview: number;
  possibleDuplicates: number;
  humanReview: number;
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function triageImprovementScore(ticket: SubmittedTicket): number {
  const flags = ticket.analysis.flags;
  if (flags.includes('Ready for Triage') && !flags.includes('Missing Info')) return 30;
  if (flags.includes('Ready for Triage')) return 20;
  if (flags.includes('Needs Review') || flags.includes('Low Confidence')) return 15;
  if (flags.includes('Missing Info') || flags.includes('Human Review Required')) return 10;
  return 5;
}

function statusFor(
  current: number | null,
  target: number,
  isInformational = false,
): DashboardMetric['status'] {
  if (current === null) return 'Needs Data';
  if (isInformational) return 'On Track';
  if (current >= target * 0.8) return 'On Track';
  return 'Watch';
}

export function computeMetrics(submitted: SubmittedTicket[]): DashboardMetric[] {
  const total = submitted.length;
  const totalVisible = total + MOCK_EXISTING_TICKETS.length;

  // 1. Intake Adoption Rate
  const adoptionCurrent = totalVisible > 0 ? Math.round((total / totalVisible) * 100) : null;

  // 2. Required Field Completion Rate
  const completeTickets = submitted.filter(
    (t) =>
      t.company.trim() &&
      t.requesterName.trim() &&
      t.requesterEmail.trim() &&
      t.rawDescription.trim().split(/\s+/).length >= 5 &&
      t.finalCategory !== 'Needs Review' &&
      t.finalImpact.trim() &&
      t.finalAffectedUserOrDevice.trim(),
  );
  const completionCurrent = total > 0 ? Math.round((completeTickets.length / total) * 100) : null;

  // 3. Clarification Reduction
  const withClarification = submitted.filter((t) =>
    t.clarificationAnswers.some((a) => a.answer && a.answer !== '(skipped)'),
  );
  const clarificationCurrent = total > 0 ? Math.round((withClarification.length / total) * 100) : null;

  // 4. Median Triage Improvement
  const triageScores = submitted.map(triageImprovementScore);
  const triageCurrent = total > 0 ? Math.round(median(triageScores)) : null;

  // 5. AI Summary Acceptance Rate
  const summaryAcceptedCount = submitted.filter((t) => t.summaryAccepted !== false).length;
  const acceptanceCurrent = total > 0 ? Math.round((summaryAcceptedCount / total) * 100) : null;

  // 6. Duplicate Detection Rate
  const withDuplicate = submitted.filter((t) => t.analysis.duplicateWarning !== null);
  const duplicateCurrent = total > 0 ? Math.round((withDuplicate.length / total) * 100) : null;

  // 7. Human Review Rate
  const humanReviewTickets = submitted.filter((t) =>
    t.analysis.flags.includes('Human Review Required'),
  );
  const humanReviewCurrent =
    total > 0 ? Math.round((humanReviewTickets.length / total) * 100) : null;

  return [
    {
      id: 'adoption',
      name: 'Intake Adoption Rate',
      current: adoptionCurrent,
      target: 30,
      unit: '%',
      status: statusFor(adoptionCurrent, 30),
      color: 'indigo',
      why: 'Measures whether users prefer the portal over emailing or calling directly. Low adoption signals friction in the form, poor discoverability, or lack of user incentive.',
      calculation: 'Portal-submitted tickets ÷ (portal tickets + all existing mock tickets) × 100',
    },
    {
      id: 'completion',
      name: 'Required Field Completion',
      current: completionCurrent,
      target: 85,
      unit: '%',
      status: statusFor(completionCurrent, 85),
      color: 'blue',
      why: 'Tracks whether AI prompts result in tickets that arrive with all required fields filled. Higher rates directly reduce dispatcher time spent chasing information.',
      calculation:
        'Tickets with company, requester, email, 5+ word description, non-"Needs Review" category, impact, and affected device ÷ submitted tickets × 100',
    },
    {
      id: 'clarification',
      name: 'Clarification Round-trip Reduction',
      current: clarificationCurrent,
      target: 25,
      unit: '%',
      status: statusFor(clarificationCurrent, 25),
      color: 'green',
      why: 'Each clarification email costs ~5–10 minutes of dispatcher time plus user delay. AI-guided clarification during intake eliminates back-and-forth follow-up loops.',
      calculation: 'Tickets where AI collected at least one clarification answer in-portal ÷ submitted tickets × 100',
    },
    {
      id: 'triage',
      name: 'Triage Readiness Estimate',
      current: triageCurrent,
      target: 25,
      unit: '%',
      status: statusFor(triageCurrent, 25),
      color: 'amber',
      why: 'Estimates dispatcher time saved through AI pre-classification. Tickets flagged "Ready for Triage" can skip the triage step entirely — dispatchers route directly.',
      calculation:
        'Median improvement score: Ready for Triage = 30%, Needs Review = 15%, Missing Info = 10%, Low Confidence = 5%',
    },
    {
      id: 'acceptance',
      name: 'AI Summary Acceptance Rate',
      current: acceptanceCurrent,
      target: 60,
      unit: '%',
      status: statusFor(acceptanceCurrent, 60),
      color: 'purple',
      why: 'Tracks how often dispatchers accept AI-generated summaries and categories without changes. High acceptance means AI is adding value, not noise. Low acceptance signals the model needs tuning.',
      calculation: 'Tickets where AI summary was kept unchanged ÷ submitted tickets × 100',
    },
    {
      id: 'duplicate',
      name: 'Duplicate Detection Rate',
      current: duplicateCurrent,
      target: 15,
      unit: '%',
      status: statusFor(duplicateCurrent, 15, true),
      color: 'sky',
      why: 'Informational metric. Target range is 10–20%. Too low may mean the detector is missing patterns; too high may indicate false positives that create noise for dispatchers.',
      calculation: 'Tickets where AI detected a possible duplicate ÷ submitted tickets × 100',
      isInformational: true,
      targetNote: 'Target range: 10–20%',
    },
    {
      id: 'human-review',
      name: 'Human Review Rate',
      current: humanReviewCurrent,
      target: 20,
      unit: '%',
      status: statusFor(humanReviewCurrent, 20, true),
      color: 'rose',
      why: 'Safety guardrail metric — not a success/failure indicator. Security and access tickets always require human review. This shows the percentage of tickets where the guardrail fired correctly.',
      calculation: 'Tickets flagged Human Review Required ÷ submitted tickets × 100',
      isInformational: true,
      targetNote: 'Guardrail metric — higher is not worse',
    },
  ];
}

export function computeSummary(submitted: SubmittedTicket[]): DashboardSummary {
  return {
    total: submitted.length,
    readyForTriage: submitted.filter((t) => t.analysis.flags.includes('Ready for Triage')).length,
    needsReview: submitted.filter(
      (t) =>
        t.analysis.flags.includes('Needs Review') || t.analysis.flags.includes('Low Confidence'),
    ).length,
    possibleDuplicates: submitted.filter((t) => t.analysis.duplicateWarning !== null).length,
    humanReview: submitted.filter((t) => t.analysis.flags.includes('Human Review Required')).length,
  };
}
