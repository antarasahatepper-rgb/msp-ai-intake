import { useState } from 'react';
import type { AnalysisResult, Category, Priority, IntakeFormData } from '../../types';
import Badge from '../Badge';

interface AIAssistStepProps {
  formData: IntakeFormData;
  analysis: AnalysisResult;
  onContinue: (updated: Partial<AnalysisResult>) => void;
  onDuplicateDecision: (decision: 'continue' | 'reference' | 'add-note') => void;
  duplicateDecision: 'continue' | 'reference' | 'add-note' | null;
}

interface EditState {
  summary: boolean;
  category: boolean;
  priority: boolean;
  impact: boolean;
  affectedUserOrDevice: boolean;
}

export default function AIAssistStep({
  formData,
  analysis,
  onContinue,
  onDuplicateDecision,
  duplicateDecision,
}: AIAssistStepProps) {
  const [editMode, setEditMode] = useState<EditState>({
    summary: false,
    category: false,
    priority: false,
    impact: false,
    affectedUserOrDevice: false,
  });
  const [editedValues, setEditedValues] = useState({
    summary: analysis.summary,
    category: analysis.category,
    priority: analysis.priority,
    impact: analysis.impact,
    affectedUserOrDevice: analysis.affectedUserOrDevice,
  });
  const [edited, setEdited] = useState<Record<string, boolean>>({});
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});

  const requiresHumanReview = analysis.flags.includes('Human Review Required');

  const toggleExplanation = (field: string) => {
    setExpandedExplanations((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const startEdit = (field: keyof EditState) => {
    setEditMode((prev) => ({ ...prev, [field]: true }));
  };

  const saveEdit = (field: keyof EditState) => {
    setEditMode((prev) => ({ ...prev, [field]: false }));
    setEdited((prev) => ({ ...prev, [field]: true }));
  };

  const handleContinue = () => {
    onContinue({
      summary: editedValues.summary,
      category: editedValues.category as Category,
      priority: editedValues.priority as Priority,
      impact: editedValues.impact,
      affectedUserOrDevice: editedValues.affectedUserOrDevice,
    });
  };

  const CATEGORIES: Category[] = ['Email', 'Network', 'Hardware', 'Software', 'Access', 'Security', 'Backup', 'Server', 'Managed Service Alert', 'Needs Review'];
  const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];

  const fieldCard = (
    label: string,
    field: keyof typeof editedValues,
    explanation: string,
    isSelect?: 'category' | 'priority'
  ) => (
    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
          {edited[field] ? (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
              ✏️ Edited
            </span>
          ) : (
            <Badge type="AI Suggested" />
          )}
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => toggleExplanation(field)}
            className="text-xs text-indigo-600 hover:text-indigo-800 underline whitespace-nowrap"
          >
            {expandedExplanations[field] ? 'Hide' : 'Why?'}
          </button>
          {!editMode[field as keyof EditState] && (
            <button
              onClick={() => startEdit(field as keyof EditState)}
              className="text-xs bg-white border border-gray-300 text-gray-600 px-2 py-0.5 rounded hover:bg-gray-50 ml-1"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      {editMode[field as keyof EditState] ? (
        <div className="flex gap-2 items-end">
          {isSelect === 'category' ? (
            <select
              value={editedValues[field]}
              onChange={(e) => setEditedValues((v) => ({ ...v, [field]: e.target.value }))}
              className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          ) : isSelect === 'priority' ? (
            <select
              value={editedValues[field]}
              onChange={(e) => setEditedValues((v) => ({ ...v, [field]: e.target.value }))}
              className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
            >
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          ) : (
            <textarea
              value={editedValues[field]}
              onChange={(e) => setEditedValues((v) => ({ ...v, [field]: e.target.value }))}
              rows={2}
              className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm resize-none"
            />
          )}
          <button
            onClick={() => saveEdit(field as keyof EditState)}
            className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700"
          >
            Save
          </button>
        </div>
      ) : (
        <div className="text-sm text-gray-900 font-medium">
          {field === 'category' || field === 'priority' ? (
            <Badge type={editedValues[field]} />
          ) : (
            editedValues[field]
          )}
        </div>
      )}

      {expandedExplanations[field] && (
        <div className="mt-2 p-2 bg-indigo-50 rounded text-xs text-indigo-800 border border-indigo-100">
          💡 {explanation}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Confidence banner */}
      <div className={`rounded-lg p-3 flex items-center gap-3 ${
        analysis.confidence === 'High' ? 'bg-green-50 border border-green-200' :
        analysis.confidence === 'Medium' ? 'bg-yellow-50 border border-yellow-200' :
        'bg-red-50 border border-red-200'
      }`}>
        <span className="text-lg">{analysis.confidence === 'High' ? '✅' : analysis.confidence === 'Medium' ? '⚠️' : '❌'}</span>
        <div>
          <div className="text-sm font-semibold text-gray-900">
            AI Confidence: {analysis.confidence}
          </div>
          <div className="text-xs text-gray-600">
            Completeness: {analysis.completenessBefore}% → {analysis.completenessAfter}% after AI suggestions
          </div>
        </div>
        <div className="ml-auto flex flex-wrap gap-1 justify-end">
          {analysis.flags.map((flag) => (
            <Badge key={flag} type={flag} />
          ))}
        </div>
      </div>

      {/* Human Review Warning */}
      {requiresHumanReview && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex gap-2">
            <span className="text-red-600 text-lg">⚠️</span>
            <div>
              <div className="font-semibold text-red-800 text-sm">Human Review Required</div>
              <div className="text-xs text-red-700 mt-1">
                This ticket has been flagged for mandatory human review before routing or action. AI suggestions are provided but a dispatcher must confirm before proceeding.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Warning */}
      {analysis.duplicateWarning && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-2 mb-3">
            <span className="text-blue-600">🔁</span>
            <div className="flex-1">
              <div className="text-sm font-semibold text-blue-900">Possible Duplicate Detected</div>
              <div className="text-xs text-blue-700 mt-1">
                <strong>{analysis.duplicateWarning.ticketId}</strong>: {analysis.duplicateWarning.title}
                <br />
                Status: <Badge type={analysis.duplicateWarning.status} /> · {analysis.duplicateWarning.reportedAt}
                <br />
                <span className="text-blue-600 mt-1 block">{analysis.duplicateWarning.similarity}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onDuplicateDecision('continue')}
              className={`text-xs px-3 py-1.5 rounded border transition-colors ${
                duplicateDecision === 'continue'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
              }`}
            >
              Continue as New Ticket
            </button>
            <button
              onClick={() => onDuplicateDecision('reference')}
              className={`text-xs px-3 py-1.5 rounded border transition-colors ${
                duplicateDecision === 'reference'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
              }`}
            >
              Reference Existing
            </button>
            <button
              onClick={() => onDuplicateDecision('add-note')}
              className={`text-xs px-3 py-1.5 rounded border transition-colors ${
                duplicateDecision === 'add-note'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
              }`}
            >
              Add Note to Existing
            </button>
          </div>
        </div>
      )}

      {/* AI Suggestion Cards */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">AI Analysis Results</h3>
        <div className="space-y-3">
          {fieldCard('Summary', 'summary', analysis.explanations.summary)}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {fieldCard('Category', 'category', analysis.explanations.category, 'category')}
            {fieldCard('Priority', 'priority', analysis.explanations.priority, 'priority')}
          </div>
          {fieldCard('Impact', 'impact', analysis.explanations.impact)}
          {fieldCard('Affected User / Device', 'affectedUserOrDevice', `Extracted from the description: "${formData.description.slice(0, 80)}…"`)}
        </div>
      </div>

      {/* Missing Fields */}
      {analysis.missingFields.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="text-sm font-semibold text-orange-800 mb-2">
            ⚠️ Missing Information ({analysis.missingFields.length} fields)
          </div>
          <ul className="space-y-1">
            {analysis.missingFields.map((f, i) => (
              <li key={i} className="text-xs text-orange-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-orange-400 rounded-full inline-block" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* SLA Risk */}
      <div className={`rounded-lg p-3 border ${
        analysis.slaRisk === 'High' ? 'bg-red-50 border-red-200' :
        analysis.slaRisk === 'Medium' ? 'bg-yellow-50 border-yellow-200' :
        'bg-green-50 border-green-200'
      }`}>
        <div className="text-xs font-semibold text-gray-700">
          SLA Risk: <Badge type={analysis.slaRisk === 'High' ? 'SLA Risk' : analysis.slaRisk} />
        </div>
        <div className="text-xs text-gray-600 mt-1">{analysis.suggestedNextAction}</div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        className="w-full py-2.5 px-4 bg-indigo-600 text-white rounded-md text-sm font-semibold hover:bg-indigo-700 transition-colors"
      >
        Continue to Clarification →
      </button>
    </div>
  );
}
