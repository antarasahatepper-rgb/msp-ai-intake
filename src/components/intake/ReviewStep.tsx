import { useState } from 'react';
import type { AnalysisResult, ClarificationQuestion, IntakeFormData } from '../../types';
import Badge from '../Badge';

interface ReviewStepProps {
  formData: IntakeFormData;
  analysis: AnalysisResult;
  updatedAnalysis: Partial<AnalysisResult>;
  clarificationAnswers: ClarificationQuestion[];
  duplicateDecision: 'continue' | 'reference' | 'add-note' | null;
  onSubmit: () => void;
}

export default function ReviewStep({
  formData,
  analysis,
  updatedAnalysis,
  clarificationAnswers,
  duplicateDecision,
  onSubmit,
}: ReviewStepProps) {
  const [confirmed, setConfirmed] = useState(false);

  const finalSummary = updatedAnalysis.summary ?? analysis.summary;
  const finalCategory = updatedAnalysis.category ?? analysis.category;
  const finalPriority = updatedAnalysis.priority ?? analysis.priority;
  const finalImpact = updatedAnalysis.impact ?? analysis.impact;
  const finalDevice = updatedAnalysis.affectedUserOrDevice ?? analysis.affectedUserOrDevice;

  const duplicateDecisionLabel: Record<string, string> = {
    continue: 'Continue as New Ticket',
    reference: 'Reference Existing Ticket',
    'add-note': 'Add Note to Existing Ticket',
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Review Before Submission</h3>

        {/* Raw Request */}
        <section className="mb-4">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Raw Request</h4>
          <div className="bg-gray-50 rounded p-3 border border-gray-200">
            <div className="text-xs text-gray-500 mb-1">
              {formData.company} · {formData.requesterName} · {formData.requesterEmail}
            </div>
            <div className="text-sm text-gray-900 italic">"{formData.description}"</div>
          </div>
        </section>

        {/* Before → After Comparison */}
        <section className="mb-4">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">AI Enhancement</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-50 rounded p-3 border border-red-100">
              <div className="text-xs font-semibold text-red-700 mb-2">Before AI</div>
              <div className="space-y-1 text-xs text-gray-700">
                <div><span className="text-gray-400">Summary:</span> (none)</div>
                <div><span className="text-gray-400">Category:</span> (unknown)</div>
                <div><span className="text-gray-400">Priority:</span> (unknown)</div>
                <div><span className="text-gray-400">Impact:</span> (unknown)</div>
                <div className="text-orange-600 font-medium mt-2">
                  Completeness: {analysis.completenessBefore}%
                </div>
              </div>
            </div>
            <div className="bg-green-50 rounded p-3 border border-green-100">
              <div className="text-xs font-semibold text-green-700 mb-2">After AI</div>
              <div className="space-y-1 text-xs text-gray-700">
                <div><span className="text-gray-400">Summary:</span> {finalSummary.slice(0, 60)}…</div>
                <div><span className="text-gray-400">Category:</span> <Badge type={finalCategory} /></div>
                <div><span className="text-gray-400">Priority:</span> <Badge type={finalPriority} /></div>
                <div><span className="text-gray-400">Impact:</span> {finalImpact.slice(0, 50)}…</div>
                <div className="text-green-600 font-medium mt-2">
                  Completeness: {analysis.completenessAfter}%
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final Values */}
        <section className="mb-4">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Final Ticket Fields</h4>
          <div className="space-y-2">
            <div className="flex gap-2 items-start">
              <span className="text-xs text-gray-500 w-32 shrink-0">Summary</span>
              <span className="text-xs text-gray-900">{finalSummary}</span>
            </div>
            <div className="flex gap-2 items-center">
              <span className="text-xs text-gray-500 w-32 shrink-0">Category</span>
              <Badge type={finalCategory} />
            </div>
            <div className="flex gap-2 items-center">
              <span className="text-xs text-gray-500 w-32 shrink-0">Priority</span>
              <Badge type={finalPriority} />
            </div>
            <div className="flex gap-2 items-start">
              <span className="text-xs text-gray-500 w-32 shrink-0">Impact</span>
              <span className="text-xs text-gray-900">{finalImpact}</span>
            </div>
            <div className="flex gap-2 items-start">
              <span className="text-xs text-gray-500 w-32 shrink-0">Affected Device</span>
              <span className="text-xs text-gray-900">{finalDevice}</span>
            </div>
          </div>
        </section>

        {/* Clarification Q&A */}
        {clarificationAnswers.filter((q) => q.answer && q.answer !== '(skipped)').length > 0 && (
          <section className="mb-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Clarification Answers</h4>
            <div className="space-y-2">
              {clarificationAnswers.filter((q) => q.answer && q.answer !== '(skipped)').map((q) => (
                <div key={q.id} className="bg-gray-50 rounded p-2 border border-gray-200">
                  <div className="text-xs text-gray-500">{q.question}</div>
                  <div className="text-xs font-medium text-gray-900 mt-0.5">{q.answer}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Duplicate Decision */}
        {analysis.duplicateWarning && duplicateDecision && (
          <section className="mb-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Duplicate Decision</h4>
            <div className="bg-blue-50 rounded p-2 border border-blue-100 text-xs text-blue-800">
              Re: <strong>{analysis.duplicateWarning.ticketId}</strong> — {duplicateDecisionLabel[duplicateDecision]}
            </div>
          </section>
        )}

        {/* Flags + SLA */}
        <section className="mb-4">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Flags &amp; Risk</h4>
          <div className="flex flex-wrap gap-1 mb-2">
            {analysis.flags.map((f) => <Badge key={f} type={f} />)}
          </div>
          <div className="text-xs text-gray-600">
            SLA Risk: <Badge type={analysis.slaRisk === 'High' ? 'SLA Risk' : analysis.slaRisk} />
            <span className="ml-2">Confidence: {analysis.confidence}</span>
          </div>
        </section>

        {/* Confirm + Submit */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <label className="flex items-start gap-3 cursor-pointer mb-4">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 text-indigo-600 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">
              I confirm this ticket is ready for submission and the information above is accurate.
            </span>
          </label>
          <button
            onClick={onSubmit}
            disabled={!confirmed}
            className={`w-full py-2.5 px-4 rounded-md text-sm font-semibold transition-colors ${
              confirmed
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            Submit Ticket ✓
          </button>
        </div>
      </div>
    </div>
  );
}
