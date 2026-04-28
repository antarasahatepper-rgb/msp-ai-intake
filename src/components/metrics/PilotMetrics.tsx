import type { SubmittedTicket, StatusFilter } from '../../types';
import { computeMetrics, computeSummary, type DashboardMetric } from '../../lib/metrics';

interface PilotMetricsProps {
  submittedTickets: SubmittedTicket[];
  onAddSampleData: () => void;
  onClearData: () => void;
  onNavigateToDispatcher: (status?: StatusFilter) => void;
}

const COLOR_CLASSES: Record<string, { bg: string; progress: string; text: string; light: string; border: string }> = {
  indigo: { bg: 'bg-indigo-50', progress: 'bg-indigo-500', text: 'text-indigo-700', light: 'bg-indigo-100', border: 'border-indigo-200' },
  blue: { bg: 'bg-blue-50', progress: 'bg-blue-500', text: 'text-blue-700', light: 'bg-blue-100', border: 'border-blue-200' },
  green: { bg: 'bg-green-50', progress: 'bg-green-500', text: 'text-green-700', light: 'bg-green-100', border: 'border-green-200' },
  amber: { bg: 'bg-amber-50', progress: 'bg-amber-500', text: 'text-amber-700', light: 'bg-amber-100', border: 'border-amber-200' },
  purple: { bg: 'bg-purple-50', progress: 'bg-purple-500', text: 'text-purple-700', light: 'bg-purple-100', border: 'border-purple-200' },
  sky: { bg: 'bg-sky-50', progress: 'bg-sky-400', text: 'text-sky-700', light: 'bg-sky-100', border: 'border-sky-200' },
  rose: { bg: 'bg-rose-50', progress: 'bg-rose-400', text: 'text-rose-700', light: 'bg-rose-100', border: 'border-rose-200' },
};

function StatusBadge({ status, isInformational }: { status: DashboardMetric['status']; isInformational?: boolean }) {
  if (isInformational) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
        ℹ Informational
      </span>
    );
  }
  if (status === 'Needs Data') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">
        — Needs Data
      </span>
    );
  }
  if (status === 'On Track') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 border border-green-200">
        ✓ On Track
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
      ⚡ Watch
    </span>
  );
}

function MetricCard({ metric }: { metric: DashboardMetric }) {
  const colors = COLOR_CLASSES[metric.color] ?? COLOR_CLASSES.indigo;
  const pct = metric.current !== null ? Math.min(Math.round((metric.current / metric.target) * 100), 100) : 0;
  const hasData = metric.current !== null;

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-lg p-4 shadow-sm flex flex-col gap-3`}>
      {/* Name + status */}
      <div className="flex items-start justify-between gap-2">
        <div className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>
          {metric.name}
        </div>
        <StatusBadge status={metric.status} isInformational={metric.isInformational} />
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-2">
        {hasData ? (
          <>
            <span className="text-3xl font-bold text-gray-900">{metric.current}{metric.unit}</span>
            <span className="text-sm text-gray-500">/ {metric.target}{metric.unit} target</span>
          </>
        ) : (
          <span className="text-xl font-medium text-gray-400">No data yet</span>
        )}
      </div>

      {/* Progress bar */}
      <div>
        <div className={`w-full ${colors.light} rounded-full h-2.5`}>
          <div
            className={`${colors.progress} h-2.5 rounded-full transition-all duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-0.5">
          <span>0</span>
          <span className={pct >= 100 ? 'text-green-600 font-medium' : 'text-gray-500'}>
            {hasData ? `${pct}% of target` : '—'}
          </span>
          <span>{metric.target}{metric.unit}</span>
        </div>
        {metric.targetNote && (
          <div className="text-xs text-gray-400 mt-0.5 italic">{metric.targetNote}</div>
        )}
      </div>

      {/* Why it matters */}
      <div className="text-xs text-gray-600 leading-relaxed border-t border-gray-200 pt-3">
        <span className="font-semibold text-gray-700">Why it matters: </span>
        {metric.why}
      </div>

      {/* How calculated */}
      <div className="text-xs text-gray-500 leading-relaxed">
        <span className="font-semibold text-gray-600">Calculated as: </span>
        {metric.calculation}
      </div>
    </div>
  );
}

export default function PilotMetrics({ submittedTickets, onAddSampleData, onClearData, onNavigateToDispatcher }: PilotMetricsProps) {
  const metrics = computeMetrics(submittedTickets);
  const summary = computeSummary(submittedTickets);
  const hasData = submittedTickets.length > 0;

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Pilot Metrics Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">
            Live metrics calculated from submitted demo tickets. Targets reflect a 60-day MSP pilot.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!hasData && (
            <button
              onClick={onAddSampleData}
              className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded font-medium transition-colors"
            >
              Use sample demo data
            </button>
          )}
          {hasData && (
            <>
              <button
                onClick={onAddSampleData}
                className="text-xs bg-white border border-gray-300 text-gray-600 px-3 py-1.5 rounded font-medium hover:bg-gray-50 transition-colors"
              >
                Load sample data
              </button>
              <button
                onClick={onClearData}
                className="text-xs bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded font-medium hover:bg-red-50 transition-colors"
              >
                Reset data
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary row */}
      {hasData ? (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {(
            [
              { label: 'Total Submitted', value: summary.total, color: 'text-gray-900', bg: 'bg-white', hover: 'hover:bg-gray-50', status: undefined },
              { label: 'Ready for Triage', value: summary.readyForTriage, color: 'text-green-700', bg: 'bg-green-50', hover: 'hover:bg-green-100', status: 'Ready for Triage' as StatusFilter },
              { label: 'Needs Review', value: summary.needsReview, color: 'text-yellow-700', bg: 'bg-yellow-50', hover: 'hover:bg-yellow-100', status: 'Needs Review' as StatusFilter },
              { label: 'Possible Duplicates', value: summary.possibleDuplicates, color: 'text-blue-700', bg: 'bg-blue-50', hover: 'hover:bg-blue-100', status: 'Possible Duplicate' as StatusFilter },
              { label: 'Human Review', value: summary.humanReview, color: 'text-red-700', bg: 'bg-red-50', hover: 'hover:bg-red-100', status: 'Human Review Required' as StatusFilter },
            ] as const
          ).map((stat) => (
            <button
              key={stat.label}
              onClick={() => onNavigateToDispatcher(stat.status)}
              className={`${stat.bg} ${stat.hover} border border-gray-200 rounded-lg p-3 text-center shadow-sm transition-colors cursor-pointer group w-full`}
              title={stat.status ? `View ${stat.label} in Dispatcher` : 'View all tickets in Dispatcher'}
            >
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-gray-500 mt-0.5 leading-tight">{stat.label}</div>
              <div className="text-xs text-gray-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                View in Dispatcher →
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* Empty state */
        <div className="text-center py-12 bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="text-5xl mb-4">📊</div>
          <div className="text-base font-semibold text-gray-700 mb-1">No submitted tickets yet</div>
          <div className="text-sm text-gray-500 max-w-sm mx-auto mb-5">
            Run and submit a few scenarios from the Intake tab to populate live pilot metrics, or load sample demo data to see the dashboard in action.
          </div>
          <button
            onClick={onAddSampleData}
            className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded font-medium transition-colors"
          >
            Use sample demo data
          </button>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* Measurement approach */}
      <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="text-sm font-semibold text-gray-700 mb-2">Measurement Approach</div>
        <ul className="text-xs text-gray-600 space-y-1">
          <li className="flex items-start gap-1.5"><span className="text-gray-400 mt-0.5">•</span> Adoption Rate: portal-submitted tickets ÷ total visible tickets × 100</li>
          <li className="flex items-start gap-1.5"><span className="text-gray-400 mt-0.5">•</span> Field Completion: tickets with all required fields non-empty and non-"Needs Review" category ÷ submitted</li>
          <li className="flex items-start gap-1.5"><span className="text-gray-400 mt-0.5">•</span> Clarification Reduction: tickets where AI collected at least one answered clarification ÷ submitted</li>
          <li className="flex items-start gap-1.5"><span className="text-gray-400 mt-0.5">•</span> Triage Readiness: median improvement score across submitted tickets (30% Ready, 15% Needs Review, 10% Missing Info)</li>
          <li className="flex items-start gap-1.5"><span className="text-gray-400 mt-0.5">•</span> AI Acceptance: tickets where dispatcher kept AI summary unchanged ÷ submitted</li>
          <li className="flex items-start gap-1.5"><span className="text-gray-400 mt-0.5">•</span> Duplicate Detection, Human Review: informational counts ÷ submitted (no pass/fail)</li>
        </ul>
      </div>
    </div>
  );
}
