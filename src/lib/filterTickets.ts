import type { SubmittedTicket, DispatcherFilterState, Priority, SLARisk } from '../types';

const PRIORITY_ORDER: Record<Priority, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
const SLA_ORDER: Record<SLARisk, number> = { High: 3, Medium: 2, Low: 1 };
const CONFIDENCE_ORDER: Record<string, number> = { Low: 1, Medium: 2, High: 3 };

export const DEFAULT_FILTERS: DispatcherFilterState = {
  search: '',
  status: 'All',
  category: 'All',
  priority: 'All',
  slaRisk: 'All',
  source: 'All',
  completeness: 'All',
  sortBy: 'newest',
};

function matchesSearch(ticket: SubmittedTicket, search: string): boolean {
  if (!search.trim()) return true;
  const q = search.toLowerCase();
  return (
    ticket.id.toLowerCase().includes(q) ||
    ticket.company.toLowerCase().includes(q) ||
    ticket.requesterName.toLowerCase().includes(q) ||
    ticket.requesterEmail.toLowerCase().includes(q) ||
    ticket.rawDescription.toLowerCase().includes(q) ||
    ticket.finalSummary.toLowerCase().includes(q) ||
    ticket.finalCategory.toLowerCase().includes(q) ||
    ticket.finalPriority.toLowerCase().includes(q) ||
    ticket.analysis.flags.some((f) => f.toLowerCase().includes(q)) ||
    ticket.analysis.suggestedNextAction.toLowerCase().includes(q)
  );
}

function matchesStatus(ticket: SubmittedTicket, status: DispatcherFilterState['status']): boolean {
  if (status === 'All') return true;
  const effectiveStatus = ticket.dispatcherStatus ?? null;
  if (effectiveStatus) {
    if (status === 'Ready for Triage') return effectiveStatus === 'Ready for Triage';
    if (status === 'Needs Review') return effectiveStatus === 'Needs Review';
    if (status === 'Possible Duplicate') return effectiveStatus === 'Flagged as Duplicate';
  }
  if (status === 'Ready for Triage') return ticket.analysis.flags.includes('Ready for Triage');
  if (status === 'Needs Review')
    return ticket.analysis.flags.includes('Needs Review') || ticket.analysis.flags.includes('Low Confidence');
  if (status === 'Human Review Required') return ticket.analysis.flags.includes('Human Review Required');
  if (status === 'Possible Duplicate')
    return ticket.analysis.flags.includes('Possible Duplicate') || ticket.analysis.duplicateWarning !== null;
  return true;
}

function matchesCompleteness(ticket: SubmittedTicket, filter: DispatcherFilterState['completeness']): boolean {
  if (filter === 'All') return true;
  const score = ticket.analysis.completenessAfter;
  if (filter === 'Complete') return score >= 90;
  if (filter === 'Incomplete') return score < 70;
  if (filter === 'Below 80%') return score < 80;
  return true;
}

export function filterAndSortTickets(
  tickets: SubmittedTicket[],
  filters: DispatcherFilterState,
): SubmittedTicket[] {
  const result = tickets.filter((t) => {
    if (filters.source === 'Mock Existing') return false;
    if (!matchesSearch(t, filters.search)) return false;
    if (!matchesStatus(t, filters.status)) return false;
    if (filters.category !== 'All' && t.finalCategory !== filters.category) return false;
    if (filters.priority !== 'All' && t.finalPriority !== filters.priority) return false;
    if (filters.slaRisk !== 'All' && t.analysis.slaRisk !== filters.slaRisk) return false;
    if (!matchesCompleteness(t, filters.completeness)) return false;
    return true;
  });

  return [...result].sort((a, b) => {
    switch (filters.sortBy) {
      case 'oldest':
        return a.id.localeCompare(b.id);
      case 'priority-high':
        return PRIORITY_ORDER[b.finalPriority] - PRIORITY_ORDER[a.finalPriority];
      case 'sla-high':
        return SLA_ORDER[b.analysis.slaRisk] - SLA_ORDER[a.analysis.slaRisk];
      case 'completeness-low':
        return a.analysis.completenessAfter - b.analysis.completenessAfter;
      case 'confidence-low':
        return CONFIDENCE_ORDER[a.analysis.confidence] - CONFIDENCE_ORDER[b.analysis.confidence];
      case 'company-az':
        return a.company.localeCompare(b.company);
      case 'newest':
      default:
        return b.id.localeCompare(a.id);
    }
  });
}

export function shouldShowMockTickets(filters: DispatcherFilterState): boolean {
  return filters.source === 'All' || filters.source === 'Mock Existing';
}

export function hasActiveFilters(filters: DispatcherFilterState): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.category !== 'All' ||
    filters.priority !== 'All' ||
    filters.slaRisk !== 'All' ||
    filters.source !== 'All' ||
    filters.completeness !== 'All' ||
    filters.sortBy !== 'newest'
  );
}

export function countActiveFilters(filters: DispatcherFilterState): number {
  let count = 0;
  if (filters.search.trim()) count++;
  if (filters.status !== 'All') count++;
  if (filters.category !== 'All') count++;
  if (filters.priority !== 'All') count++;
  if (filters.slaRisk !== 'All') count++;
  if (filters.source !== 'All') count++;
  if (filters.completeness !== 'All') count++;
  if (filters.sortBy !== 'newest') count++;
  return count;
}
