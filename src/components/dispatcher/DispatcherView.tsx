import { useState, useEffect, useMemo } from 'react';
import type { SubmittedTicket, Flag, DispatcherFilterState, Category, Priority } from '../../types';
import { MOCK_EXISTING_TICKETS } from '../../lib/mockData';
import {
  filterAndSortTickets,
  shouldShowMockTickets,
  hasActiveFilters,
  countActiveFilters,
  DEFAULT_FILTERS,
} from '../../lib/filterTickets';
import { loadDispatcherFilters, saveDispatcherFilters } from '../../lib/storage';
import Badge from '../Badge';

interface DispatcherViewProps {
  submittedTickets: SubmittedTicket[];
  onUpdateTicket: (id: string, updates: Partial<SubmittedTicket>) => void;
}

const CATEGORIES: Category[] = [
  'Email', 'Network', 'Hardware', 'Software', 'Access',
  'Security', 'Backup', 'Server', 'Managed Service Alert', 'Needs Review',
];
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

const SORT_LABELS: Record<DispatcherFilterState['sortBy'], string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  'priority-high': 'Priority: High → Low',
  'sla-high': 'SLA Risk: High → Low',
  'completeness-low': 'Completeness: Low → High',
  'confidence-low': 'Confidence: Low → High',
  'company-az': 'Company: A → Z',
};

const duplicateDecisionLabel: Record<string, string> = {
  continue: 'Continue as New Ticket',
  reference: 'Reference Existing',
  'add-note': 'Add Note to Existing',
};

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-xs font-medium border border-indigo-200">
      {label}
      <button onClick={onRemove} className="hover:text-indigo-600 leading-none ml-0.5" aria-label="Remove filter">
        ×
      </button>
    </span>
  );
}

function TicketCard({
  ticket,
  onUpdateTicket,
}: {
  ticket: SubmittedTicket;
  onUpdateTicket: (id: string, updates: Partial<SubmittedTicket>) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const effectiveStatus = ticket.dispatcherStatus ?? null;
  const displayFlags: Flag[] = effectiveStatus
    ? ([
        effectiveStatus === 'Ready for Triage' ? 'Ready for Triage' : null,
        effectiveStatus === 'Needs Review' ? 'Needs Review' : null,
        effectiveStatus === 'Flagged as Duplicate' ? 'Possible Duplicate' : null,
        ...ticket.analysis.flags.filter(
          (f) => f !== 'Ready for Triage' && f !== 'Needs Review' && f !== 'Possible Duplicate',
        ),
      ].filter(Boolean) as Flag[])
    : ticket.analysis.flags;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      {/* Card header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono text-sm font-bold text-indigo-700">{ticket.id}</span>
              <Badge type={ticket.source} />
              <Badge type={ticket.finalPriority} />
              <Badge type={ticket.finalCategory} />
              {ticket.analysis.slaRisk === 'High' && <Badge type="SLA Risk" />}
            </div>
            <div className="text-xs text-gray-500 truncate">
              {ticket.company} · {ticket.requesterName} · {ticket.requesterEmail}
              <span className="ml-2 text-gray-400">{ticket.createdAt}</span>
            </div>
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs text-indigo-600 hover:text-indigo-800 whitespace-nowrap shrink-0"
          >
            {expanded ? 'Collapse ▲' : 'Expand ▼'}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="p-4 space-y-3">
        <div>
          <div className="text-xs text-gray-500 mb-1">Raw Request</div>
          <div className="text-sm text-gray-900 bg-gray-50 rounded p-2 border border-gray-200 italic">
            "{ticket.rawDescription}"
          </div>
        </div>

        <div>
          <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
            AI Summary <Badge type="AI Suggested" />
            {!ticket.summaryAccepted && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                ✏️ Edited
              </span>
            )}
          </div>
          <div className="text-sm text-gray-900">{ticket.finalSummary}</div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <div className="text-gray-400 mb-0.5">Impact</div>
            <div className="text-gray-700 line-clamp-2">{ticket.finalImpact}</div>
          </div>
          <div>
            <div className="text-gray-400 mb-0.5">Affected Device</div>
            <div className="text-gray-700">{ticket.finalAffectedUserOrDevice}</div>
          </div>
          <div>
            <div className="text-gray-400 mb-0.5">Confidence</div>
            <div className="font-medium text-gray-800">{ticket.analysis.confidence}</div>
          </div>
          <div>
            <div className="text-gray-400 mb-0.5">Completeness</div>
            <div className="font-medium text-gray-800">
              {ticket.analysis.completenessBefore}% → {ticket.analysis.completenessAfter}%
            </div>
          </div>
        </div>

        {/* Completeness bars */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-red-400 h-1.5 rounded-full"
              style={{ width: `${ticket.analysis.completenessBefore}%` }}
            />
          </div>
          <span className="text-xs text-gray-400 shrink-0">→</span>
          <div className="flex-1 bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-green-500 h-1.5 rounded-full"
              style={{ width: `${ticket.analysis.completenessAfter}%` }}
            />
          </div>
        </div>

        {/* Clarification count */}
        {ticket.clarificationAnswers.length > 0 && (
          <div className="text-xs text-gray-500">
            💬 {ticket.clarificationAnswers.filter((q) => q.answer && q.answer !== '(skipped)').length}/{ticket.clarificationAnswers.length} clarification answers collected
          </div>
        )}

        {/* Flags */}
        {displayFlags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {displayFlags.map((f: Flag) => <Badge key={f} type={f} />)}
          </div>
        )}

        {/* Quick actions */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-gray-100">
          <span className="text-xs text-gray-400 self-center">Quick action:</span>
          {(['Ready for Triage', 'Needs Review', 'Flagged as Duplicate'] as const).map((action) => (
            <button
              key={action}
              onClick={() =>
                onUpdateTicket(ticket.id, {
                  dispatcherStatus: ticket.dispatcherStatus === action ? null : action,
                })
              }
              className={`text-xs px-2 py-1 rounded border transition-colors ${
                ticket.dispatcherStatus === action
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {action}
            </button>
          ))}
          {ticket.dispatcherStatus && (
            <button
              onClick={() => onUpdateTicket(ticket.id, { dispatcherStatus: null })}
              className="text-xs px-2 py-1 rounded border border-gray-300 bg-white text-red-600 hover:bg-red-50 transition-colors"
            >
              Clear flag
            </button>
          )}
        </div>
      </div>

      {/* Expanded section */}
      {expanded && (
        <div className="border-t border-gray-100 p-4 bg-gray-50 space-y-3">
          {/* Before / After */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-50 rounded p-3 border border-red-100">
              <div className="text-xs font-semibold text-red-700 mb-1">Before AI</div>
              <div className="text-xs text-gray-600 space-y-1">
                <div>Summary: (none)</div>
                <div>Category: unknown</div>
                <div>Priority: unknown</div>
                <div className="font-medium text-orange-600">Completeness: {ticket.analysis.completenessBefore}%</div>
              </div>
            </div>
            <div className="bg-green-50 rounded p-3 border border-green-100">
              <div className="text-xs font-semibold text-green-700 mb-1">After AI</div>
              <div className="text-xs text-gray-600 space-y-1">
                <div>Category: {ticket.finalCategory}</div>
                <div>Priority: {ticket.finalPriority}</div>
                <div>SLA Risk: {ticket.analysis.slaRisk}</div>
                <div className="font-medium text-green-600">Completeness: {ticket.analysis.completenessAfter}%</div>
              </div>
            </div>
          </div>

          {/* AI acceptance signals */}
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">AI Acceptance</div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Summary', accepted: ticket.summaryAccepted },
                { label: 'Category', accepted: ticket.categoryAccepted },
                { label: 'Priority', accepted: ticket.priorityAccepted },
              ].map(({ label, accepted }) => (
                <span
                  key={label}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${
                    accepted
                      ? 'bg-green-100 text-green-800 border-green-200'
                      : 'bg-amber-100 text-amber-800 border-amber-200'
                  }`}
                >
                  {accepted ? '✓' : '✏️'} {label} {accepted ? 'accepted' : 'edited'}
                </span>
              ))}
            </div>
          </div>

          {/* Clarification Q&A */}
          {ticket.clarificationAnswers.filter((q) => q.answer && q.answer !== '(skipped)').length > 0 && (
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Clarification History
              </div>
              <div className="space-y-2">
                {ticket.clarificationAnswers
                  .filter((q) => q.answer && q.answer !== '(skipped)')
                  .map((q) => (
                    <div key={q.id} className="text-xs bg-white rounded p-2 border border-gray-200">
                      <div className="text-gray-500">Q: {q.question}</div>
                      <div className="font-medium text-gray-900 mt-0.5">A: {q.answer}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Duplicate decision */}
          {ticket.analysis.duplicateWarning && ticket.duplicateDecision && (
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Duplicate Decision
              </div>
              <div className="text-xs bg-blue-50 rounded p-2 border border-blue-100 text-blue-800">
                Re: <strong>{ticket.analysis.duplicateWarning.ticketId}</strong> —{' '}
                {duplicateDecisionLabel[ticket.duplicateDecision]}
              </div>
            </div>
          )}

          {/* Suggested next action */}
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Suggested Next Action
            </div>
            <div className="text-xs text-gray-700 bg-white rounded p-2 border border-gray-200">
              {ticket.analysis.suggestedNextAction}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DispatcherView({ submittedTickets, onUpdateTicket }: DispatcherViewProps) {
  const [filters, setFilters] = useState<DispatcherFilterState>(() => loadDispatcherFilters());
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    saveDispatcherFilters(filters);
  }, [filters]);

  const setFilter = <K extends keyof DispatcherFilterState>(key: K, value: DispatcherFilterState[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => setFilters(DEFAULT_FILTERS);

  const filteredSubmitted = useMemo(
    () => filterAndSortTickets(submittedTickets, filters),
    [submittedTickets, filters],
  );

  const showMock = shouldShowMockTickets(filters);
  const searchedMock = showMock
    ? MOCK_EXISTING_TICKETS.filter((t) => {
        if (!filters.search.trim()) return true;
        const q = filters.search.toLowerCase();
        return (
          t.id.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.company.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.priority.toLowerCase().includes(q)
        );
      })
    : [];

  const totalShowing = filteredSubmitted.length + searchedMock.length;
  const totalAll = submittedTickets.length + MOCK_EXISTING_TICKETS.length;
  const activeCount = countActiveFilters(filters);
  const isFiltered = hasActiveFilters(filters);

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Dispatcher View</h2>
          <p className="text-sm text-gray-500">
            {submittedTickets.length} submitted via portal · {MOCK_EXISTING_TICKETS.length} existing mock tickets
          </p>
        </div>
        <div className="text-sm text-gray-500 whitespace-nowrap shrink-0 pt-1">
          Showing <strong className="text-gray-900">{totalShowing}</strong> of {totalAll} tickets
        </div>
      </div>

      {/* Search + sort + filter toggle */}
      <div className="flex gap-2 mb-2">
        <div className="relative flex-1">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span>
          <input
            type="text"
            placeholder="Search by ID, company, requester, summary, category, flags…"
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {filters.search && (
            <button
              onClick={() => setFilter('search', '')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>

        <select
          value={filters.sortBy}
          onChange={(e) => setFilter('sortBy', e.target.value as DispatcherFilterState['sortBy'])}
          className="text-sm border border-gray-300 rounded-md px-2 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
        >
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <button
          onClick={() => setFiltersOpen((v) => !v)}
          className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-md border font-medium transition-colors shrink-0 ${
            filtersOpen || activeCount > 0
              ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
              : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          ⚙ Filters
          {activeCount > 0 && (
            <span className="inline-flex items-center justify-center w-4 h-4 text-xs bg-indigo-600 text-white rounded-full font-bold">
              {activeCount}
            </span>
          )}
        </button>

        {isFiltered && (
          <button
            onClick={clearAllFilters}
            className="text-sm px-3 py-2 rounded-md border border-gray-300 bg-white text-red-600 hover:bg-red-50 font-medium transition-colors shrink-0"
          >
            Clear
          </button>
        )}
      </div>

      {/* Active filter chips */}
      {isFiltered && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {filters.search && (
            <FilterChip label={`Search: "${filters.search}"`} onRemove={() => setFilter('search', '')} />
          )}
          {filters.status !== 'All' && (
            <FilterChip label={`Status: ${filters.status}`} onRemove={() => setFilter('status', 'All')} />
          )}
          {filters.category !== 'All' && (
            <FilterChip label={`Category: ${filters.category}`} onRemove={() => setFilter('category', 'All')} />
          )}
          {filters.priority !== 'All' && (
            <FilterChip label={`Priority: ${filters.priority}`} onRemove={() => setFilter('priority', 'All')} />
          )}
          {filters.slaRisk !== 'All' && (
            <FilterChip label={`SLA Risk: ${filters.slaRisk}`} onRemove={() => setFilter('slaRisk', 'All')} />
          )}
          {filters.source !== 'All' && (
            <FilterChip label={`Source: ${filters.source}`} onRemove={() => setFilter('source', 'All')} />
          )}
          {filters.completeness !== 'All' && (
            <FilterChip label={`Completeness: ${filters.completeness}`} onRemove={() => setFilter('completeness', 'All')} />
          )}
          {filters.sortBy !== 'newest' && (
            <FilterChip label={`Sort: ${SORT_LABELS[filters.sortBy]}`} onRemove={() => setFilter('sortBy', 'newest')} />
          )}
        </div>
      )}

      {/* Collapsible filter panel */}
      {filtersOpen && (
        <div className="mb-4 bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status / Readiness</label>
              <select
                value={filters.status}
                onChange={(e) => setFilter('status', e.target.value as DispatcherFilterState['status'])}
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {['All', 'Ready for Triage', 'Needs Review', 'Human Review Required', 'Possible Duplicate'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilter('category', e.target.value as DispatcherFilterState['category'])}
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="All">All</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilter('priority', e.target.value as DispatcherFilterState['priority'])}
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="All">All</option>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">SLA Risk</label>
              <select
                value={filters.slaRisk}
                onChange={(e) => setFilter('slaRisk', e.target.value as DispatcherFilterState['slaRisk'])}
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {['All', 'High', 'Medium', 'Low'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Source</label>
              <select
                value={filters.source}
                onChange={(e) => setFilter('source', e.target.value as DispatcherFilterState['source'])}
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {['All', 'Portal', 'Mock Existing'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Completeness</label>
              <select
                value={filters.completeness}
                onChange={(e) => setFilter('completeness', e.target.value as DispatcherFilterState['completeness'])}
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {['All', 'Complete', 'Incomplete', 'Below 80%'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Submitted tickets section */}
      {filteredSubmitted.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Portal Submissions ({filteredSubmitted.length})
          </h3>
          <div className="space-y-4">
            {filteredSubmitted.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} onUpdateTicket={onUpdateTicket} />
            ))}
          </div>
        </div>
      )}

      {/* Mock existing tickets section */}
      {searchedMock.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Existing Tickets — Mock ({searchedMock.length})
          </h3>
          <div className="space-y-2">
            {searchedMock.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3"
              >
                <span className="font-mono text-sm font-bold text-gray-500 w-20 shrink-0">{ticket.id}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-900 truncate">{ticket.title}</div>
                  <div className="text-xs text-gray-500">{ticket.company} · {ticket.reportedAt}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge type={ticket.status} />
                  <Badge type={ticket.category} />
                  <Badge type={ticket.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state — no matches */}
      {filteredSubmitted.length === 0 && searchedMock.length === 0 && isFiltered && (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-lg">
          <div className="text-4xl mb-3">🔍</div>
          <div className="text-sm font-medium text-gray-700">No tickets match the current filters</div>
          <div className="text-xs text-gray-500 mt-1 mb-4">Clear filters or adjust your search</div>
          <button
            onClick={clearAllFilters}
            className="text-xs bg-indigo-600 text-white px-4 py-2 rounded font-medium hover:bg-indigo-700 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Empty state — no submissions at all */}
      {!isFiltered && submittedTickets.length === 0 && (
        <div className="mt-4 bg-indigo-50 border border-indigo-200 rounded-lg p-4 text-sm text-indigo-700">
          💡 No portal submissions yet. Use the <strong>Intake</strong> tab to submit a ticket and see it appear here.
        </div>
      )}
    </div>
  );
}
