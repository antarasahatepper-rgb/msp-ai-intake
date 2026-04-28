import type { SubmittedTicket } from '../../types';
import Badge from '../Badge';

interface ConfirmStepProps {
  ticket: SubmittedTicket;
  onViewDispatcher: () => void;
  onReset: () => void;
}

export default function ConfirmStep({ ticket, onViewDispatcher, onReset }: ConfirmStepProps) {
  const confidencePercent =
    ticket.analysis.confidence === 'High' ? 92 :
    ticket.analysis.confidence === 'Medium' ? 68 : 40;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-green-200 rounded-lg shadow-sm p-6 text-center">
        <div className="text-6xl mb-3">✅</div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Ticket Submitted Successfully</h2>
        <div className="text-2xl font-mono font-bold text-indigo-700 mb-1">{ticket.id}</div>
        <div className="text-xs text-gray-500 mb-4">{ticket.createdAt}</div>

        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 text-left mb-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Company</span>
              <span className="font-medium text-gray-900">{ticket.company}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Requester</span>
              <span className="font-medium text-gray-900">{ticket.requesterName}</span>
            </div>
            <div className="flex justify-between items-start text-sm">
              <span className="text-gray-500 shrink-0">Summary</span>
              <span className="font-medium text-gray-900 text-right ml-4">{ticket.finalSummary}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Category</span>
              <Badge type={ticket.finalCategory} />
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Priority</span>
              <Badge type={ticket.finalPriority} />
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">SLA Risk</span>
              <Badge type={ticket.analysis.slaRisk === 'High' ? 'SLA Risk' : ticket.analysis.slaRisk} />
            </div>
          </div>
        </div>

        <div className="bg-indigo-50 rounded-lg border border-indigo-100 p-3 mb-4">
          <div className="text-sm font-semibold text-indigo-800">
            AI Confidence: {ticket.analysis.confidence} ({confidencePercent}%)
          </div>
          <div className="w-full bg-indigo-100 rounded-full h-2 mt-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all"
              style={{ width: `${confidencePercent}%` }}
            />
          </div>
          <div className="text-xs text-indigo-600 mt-1">
            Completeness: {ticket.analysis.completenessBefore}% → {ticket.analysis.completenessAfter}%
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onViewDispatcher}
            className="flex-1 py-2.5 px-4 bg-indigo-600 text-white rounded-md text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            View in Dispatcher →
          </button>
          <button
            onClick={onReset}
            className="flex-1 py-2.5 px-4 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            Submit Another Ticket
          </button>
        </div>
      </div>
    </div>
  );
}
