import { useState } from 'react';
import type { ClarificationQuestion } from '../../types';

interface ClarifyStepProps {
  questions: ClarificationQuestion[];
  onContinue: (answers: ClarificationQuestion[]) => void;
}

export default function ClarifyStep({ questions, onContinue }: ClarifyStepProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(
    Object.fromEntries(questions.map((q) => [q.id, q.answer]))
  );
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});

  const answeredCount = questions.filter(
    (q) => (answers[q.id]?.trim().length ?? 0) > 0 || skipped[q.id]
  ).length;

  const canContinue = answeredCount >= Math.ceil(questions.length / 2);

  const handleContinue = () => {
    const updated: ClarificationQuestion[] = questions.map((q) => ({
      ...q,
      answer: skipped[q.id] ? '(skipped)' : (answers[q.id] || ''),
    }));
    onContinue(updated);
  };

  if (questions.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
        <div className="text-4xl mb-3">✅</div>
        <div className="text-sm font-semibold text-gray-900">No clarification needed</div>
        <div className="text-xs text-gray-500 mt-1 mb-4">The AI has enough information to proceed.</div>
        <button
          onClick={() => onContinue([])}
          className="px-6 py-2 bg-indigo-600 text-white rounded-md text-sm font-semibold hover:bg-indigo-700 transition-colors"
        >
          Continue to Review →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">
            Clarification Questions
          </h3>
          <span className="text-xs text-gray-500">
            {answeredCount} / {questions.length} answered
            {!canContinue && ` (need at least ${Math.ceil(questions.length / 2)})`}
          </span>
        </div>

        <div className="space-y-4">
          {questions.map((q, index) => (
            <div
              key={q.id}
              className={`border rounded-lg p-4 ${skipped[q.id] ? 'border-gray-200 bg-gray-50 opacity-60' : 'border-gray-200 bg-white'}`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <label className="text-sm font-medium text-gray-800">
                  <span className="text-gray-400 mr-1">{index + 1}.</span>
                  {q.question}
                </label>
                <button
                  onClick={() => setSkipped((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="text-xs text-gray-400 hover:text-gray-600 whitespace-nowrap underline"
                >
                  {skipped[q.id] ? 'Unskip' : 'Skip'}
                </button>
              </div>
              {!skipped[q.id] && (
                <input
                  type="text"
                  placeholder="Type your answer here…"
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              )}
              {skipped[q.id] && (
                <div className="text-xs text-gray-400 italic">Skipped</div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Answer at least {Math.ceil(questions.length / 2)} question{Math.ceil(questions.length / 2) !== 1 ? 's' : ''} to continue.
          </p>
          <button
            onClick={handleContinue}
            disabled={!canContinue}
            className={`px-6 py-2 rounded-md text-sm font-semibold transition-colors ${
              canContinue
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            Continue to Review →
          </button>
        </div>
      </div>
    </div>
  );
}
