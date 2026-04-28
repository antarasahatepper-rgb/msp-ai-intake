export default function ProductNotes() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Product Notes</h2>
        <p className="text-sm text-gray-500 mt-1">
          Design decisions, scope boundaries, and roadmap for the AI-assisted MSP ticket intake prototype.
        </p>
      </div>

      {/* AI Boundaries */}
      <div className="bg-red-50 border-l-4 border-red-500 rounded-r-lg p-4">
        <div className="text-sm font-bold text-red-800 mb-2">⚠️ AI Boundaries — What This System Will Not Do</div>
        <ul className="text-xs text-red-700 space-y-1.5">
          <li className="flex items-start gap-1.5"><span className="mt-0.5">•</span> <strong>Auto-approve access requests.</strong> Every access change requires human confirmation from an approver.</li>
          <li className="flex items-start gap-1.5"><span className="mt-0.5">•</span> <strong>Auto-resolve any ticket.</strong> AI assists triage and routing only — technicians resolve issues.</li>
          <li className="flex items-start gap-1.5"><span className="mt-0.5">•</span> <strong>Auto-close security incidents.</strong> Security-flagged tickets require human security review before any action.</li>
          <li className="flex items-start gap-1.5"><span className="mt-0.5">•</span> <strong>Guarantee accuracy.</strong> All AI suggestions should be reviewed. Confidence scores indicate, not certify.</li>
          <li className="flex items-start gap-1.5"><span className="mt-0.5">•</span> <strong>Replace the dispatcher.</strong> AI reduces dispatcher workload, not headcount. Dispatchers remain in the loop for all routing decisions.</li>
          <li className="flex items-start gap-1.5"><span className="mt-0.5">•</span> <strong>Make billing or financial decisions.</strong> Out of scope for V1 and V2.</li>
        </ul>
      </div>

      {/* V1 Scope */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="text-sm font-bold text-gray-900 mb-3">✅ V1 Scope (This Prototype)</div>
        <ul className="text-xs text-gray-700 space-y-1.5">
          {[
            'Portal-based ticket intake form with required field validation',
            'AI-generated suggestions: summary, category, priority, impact, affected device',
            'Confidence score and completeness before/after comparison',
            'Dynamic clarification question prompts for incomplete tickets',
            'Duplicate detection with 3-way decision flow (new / reference / add note)',
            'Human Review Required flag for security and access tickets',
            'SLA risk assessment based on category and priority',
            'Editable AI fields with change tracking (AI Suggested → Edited)',
            'Human confirmation checkbox before submission',
            'Dispatcher view with filter tabs',
            'Completeness score visualization (before → after)',
            'Pilot metrics dashboard with 5 KPIs',
            'localStorage persistence (demo only)',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="text-green-500 mt-0.5 shrink-0">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Out of Scope */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="text-sm font-bold text-gray-900 mb-3">🚫 Out of Scope (V1)</div>
        <ul className="text-xs text-gray-700 space-y-1.5">
          {[
            'Real PSA integration (ConnectWise, Autotask, Halo PSA, Syncro)',
            'Real LLM or AI API — this uses deterministic keyword logic',
            'Authentication or role-based access control',
            'Database or backend — localStorage only',
            'Email, Teams, or Slack intake channels',
            'Billing integration or contract-aware routing',
            'Auto-assignment to technicians',
            'Auto-resolution or automated workflows',
            'SLA timer tracking or breach notifications',
            'Client-specific custom fields',
            'Learning from dispatcher corrections',
            'Multi-language support',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="text-red-400 mt-0.5 shrink-0">✗</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* V2+ Roadmap */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="text-sm font-bold text-gray-900 mb-3">🗺️ V2+ Roadmap</div>
        <div className="space-y-3">
          {[
            {
              phase: 'V2 (Post-Pilot)',
              items: [
                'PSA writeback — push completed tickets to ConnectWise/Autotask',
                'Email intake — parse incoming support@company.com emails through AI',
                'Teams/Slack intake — bot-guided ticket submission in chat',
                'Admin panel — manage companies, categories, SLA policies',
                'Dispatcher corrections feed AI training data pipeline',
              ],
            },
            {
              phase: 'V3 (Growth)',
              items: [
                'Auto-routing recommendations — "Route to John (Network team)"',
                'KB article suggestions — surface relevant knowledge base articles',
                'Client-specific custom fields per company',
                'Analytics dashboard — dispatcher productivity, AI accuracy trends',
                'Multi-company tenant management',
              ],
            },
            {
              phase: 'V4 (Scale)',
              items: [
                'Real LLM integration (Claude/GPT) replacing keyword rules',
                'Model fine-tuning on MSP-specific ticket data',
                'Predictive SLA breach alerts',
                'Auto-assignment based on technician skills and availability',
                'Client satisfaction scoring integration',
              ],
            },
          ].map((phase) => (
            <div key={phase.phase}>
              <div className="text-xs font-semibold text-indigo-700 mb-1">{phase.phase}</div>
              <ul className="text-xs text-gray-700 space-y-1">
                {phase.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-indigo-400 mt-0.5 shrink-0">→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Pilot Readiness Checklist */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="text-sm font-bold text-gray-900 mb-3">📋 Pilot Readiness Checklist</div>
        <div className="space-y-2">
          {[
            { done: true, item: 'Define 5 pilot KPIs with targets and measurement approach' },
            { done: true, item: 'Map 8 common ticket scenarios to AI logic rules' },
            { done: true, item: 'Implement human review guardrails for security and access tickets' },
            { done: true, item: 'Build duplicate detection for common repeat patterns' },
            { done: true, item: 'Create dispatcher view with filters' },
            { done: true, item: 'Show before/after completeness comparison for PM demo' },
            { done: false, item: 'Recruit 1-2 MSP clients for 60-day pilot' },
            { done: false, item: 'Integrate with at least one PSA (ConnectWise preferred)' },
            { done: false, item: 'Set up analytics pipeline to track KPIs automatically' },
            { done: false, item: 'Conduct dispatcher onboarding session (30 min)' },
            { done: false, item: 'Establish feedback loop: dispatcher corrections → product team' },
            { done: false, item: 'Define pilot success criteria for V2 investment decision' },
          ].map((check, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                check.done ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 bg-white'
              }`}>
                {check.done && <span className="text-xs leading-none">✓</span>}
              </div>
              <span className={`text-xs ${check.done ? 'text-gray-600' : 'text-gray-500'}`}>
                {check.item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
