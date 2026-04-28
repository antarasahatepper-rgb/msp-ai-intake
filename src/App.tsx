import { useState, useEffect } from 'react';
import type { IntakeFormData, AnalysisResult, ClarificationQuestion, SubmittedTicket } from './types';
import { analyzeTicket } from './lib/analyzeTicket';
import { loadTickets, saveTickets, clearTickets, saveDispatcherFilters } from './lib/storage';
import { DEFAULT_FILTERS } from './lib/filterTickets';
import type { StatusFilter } from './types';
import { MOCK_EXISTING_TICKETS, SAMPLE_SUBMITTED_TICKETS } from './lib/mockData';

import Stepper from './components/intake/Stepper';
import IntakeStep from './components/intake/IntakeStep';
import AIAssistStep from './components/intake/AIAssistStep';
import ClarifyStep from './components/intake/ClarifyStep';
import ReviewStep from './components/intake/ReviewStep';
import ConfirmStep from './components/intake/ConfirmStep';
import DispatcherView from './components/dispatcher/DispatcherView';
import PilotMetrics from './components/metrics/PilotMetrics';
type Tab = 'intake' | 'dispatcher' | 'metrics';
type StepName = 'intake' | 'ai-assist' | 'clarify' | 'review' | 'confirm';

const EMPTY_FORM: IntakeFormData = {
  company: '',
  requesterName: '',
  requesterEmail: '',
  description: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('intake');
  const [submittedTickets, setSubmittedTickets] = useState<SubmittedTicket[]>(() => loadTickets());

  // Intake flow state
  const [step, setStep] = useState<StepName>('intake');
  const [formData, setFormData] = useState<IntakeFormData>(EMPTY_FORM);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [updatedAnalysis, setUpdatedAnalysis] = useState<Partial<AnalysisResult>>({});
  const [clarificationAnswers, setClarificationAnswers] = useState<ClarificationQuestion[]>([]);
  const [duplicateDecision, setDuplicateDecision] = useState<'continue' | 'reference' | 'add-note' | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedTicket | null>(null);

  useEffect(() => {
    saveTickets(submittedTickets);
  }, [submittedTickets]);

  const handleAnalyze = () => {
    const result = analyzeTicket(formData, MOCK_EXISTING_TICKETS);
    setAnalysis(result);
    setUpdatedAnalysis({});
    setDuplicateDecision(null);
    setStep('ai-assist');
  };

  const handleAIContinue = (updated: Partial<AnalysisResult>) => {
    setUpdatedAnalysis(updated);
    setStep('clarify');
  };

  const handleClarifyComplete = (answers: ClarificationQuestion[]) => {
    setClarificationAnswers(answers);
    setStep('review');
  };

  const handleSubmit = () => {
    if (!analysis) return;

    const ticketId = `TCK-${1050 + Math.floor(Math.random() * 50)}`;
    const finalAnalysis = { ...analysis, ...updatedAnalysis };

    const ticket: SubmittedTicket = {
      id: ticketId,
      createdAt: new Date().toLocaleString(),
      company: formData.company,
      requesterName: formData.requesterName,
      requesterEmail: formData.requesterEmail,
      rawDescription: formData.description,
      analysis: finalAnalysis,
      clarificationAnswers,
      finalSummary: updatedAnalysis.summary ?? analysis.summary,
      finalCategory: updatedAnalysis.category ?? analysis.category,
      finalPriority: updatedAnalysis.priority ?? analysis.priority,
      finalImpact: updatedAnalysis.impact ?? analysis.impact,
      finalAffectedUserOrDevice: updatedAnalysis.affectedUserOrDevice ?? analysis.affectedUserOrDevice,
      summaryAccepted: !updatedAnalysis.summary,
      categoryAccepted: !updatedAnalysis.category,
      priorityAccepted: !updatedAnalysis.priority,
      duplicateDecision,
      source: 'Portal',
    };

    setSubmittedTicket(ticket);
    setSubmittedTickets((prev) => [ticket, ...prev]);
    setStep('confirm');
  };

  const handleReset = () => {
    setStep('intake');
    setFormData(EMPTY_FORM);
    setAnalysis(null);
    setUpdatedAnalysis({});
    setClarificationAnswers([]);
    setDuplicateDecision(null);
    setSubmittedTicket(null);
  };

  const handleClearDemo = () => {
    clearTickets();
    setSubmittedTickets([]);
    handleReset();
  };

  const handleAddSampleData = () => {
    setSubmittedTickets(SAMPLE_SUBMITTED_TICKETS);
  };

  const handleUpdateTicket = (id: string, updates: Partial<SubmittedTicket>) => {
    setSubmittedTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    );
  };

  const handleViewDispatcher = () => {
    setActiveTab('dispatcher');
  };

  const handleNavigateToDispatcher = (status?: StatusFilter) => {
    saveDispatcherFilters({ ...DEFAULT_FILTERS, status: status ?? 'All' });
    setActiveTab('dispatcher');
  };

  const TABS: { id: Tab; label: string }[] = [
    { id: 'intake', label: '📝 Intake' },
    { id: 'dispatcher', label: '🔀 Dispatcher View' },
    { id: 'metrics', label: '📊 Pilot Metrics' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header
        style={{ backgroundColor: '#1e2a4a' }}
        className="text-white px-6 py-4 shadow-lg"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              <h1 className="text-xl font-bold tracking-tight">MSPbots AI Ticket Intake</h1>
            </div>
            <p className="text-xs text-blue-200 mt-0.5 ml-9">
              Powered by real MSP ticket intelligence
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded transition-colors border border-white/20"
            >
              Reset Demo
            </button>
            <button
              onClick={handleClearDemo}
              className="text-xs bg-white/10 hover:bg-red-500/60 text-white px-3 py-1.5 rounded transition-colors border border-white/20"
            >
              Clear Saved Demo
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div style={{ backgroundColor: '#1e2a4a' }} className="border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex gap-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'text-white border-indigo-400 bg-white/5'
                    : 'text-blue-200 border-transparent hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-6">
        {/* Intake Tab */}
        {activeTab === 'intake' && (
          <div className="max-w-2xl mx-auto">
            <Stepper current={step} />

            {step === 'intake' && (
              <IntakeStep
                formData={formData}
                onChange={setFormData}
                onAnalyze={handleAnalyze}
              />
            )}

            {step === 'ai-assist' && analysis && (
              <AIAssistStep
                formData={formData}
                analysis={analysis}
                onContinue={handleAIContinue}
                onDuplicateDecision={setDuplicateDecision}
                duplicateDecision={duplicateDecision}
              />
            )}

            {step === 'clarify' && analysis && (
              <ClarifyStep
                questions={analysis.clarificationQuestions}
                onContinue={handleClarifyComplete}
              />
            )}

            {step === 'review' && analysis && (
              <ReviewStep
                formData={formData}
                analysis={analysis}
                updatedAnalysis={updatedAnalysis}
                clarificationAnswers={clarificationAnswers}
                duplicateDecision={duplicateDecision}
                onSubmit={handleSubmit}
              />
            )}

            {step === 'confirm' && submittedTicket && (
              <ConfirmStep
                ticket={submittedTicket}
                onViewDispatcher={handleViewDispatcher}
                onReset={handleReset}
              />
            )}
          </div>
        )}

        {/* Dispatcher Tab */}
        {activeTab === 'dispatcher' && (
          <DispatcherView
            submittedTickets={submittedTickets}
            onUpdateTicket={handleUpdateTicket}
          />
        )}

        {/* Metrics Tab */}
        {activeTab === 'metrics' && (
          <PilotMetrics
            submittedTickets={submittedTickets}
            onAddSampleData={handleAddSampleData}
            onClearData={handleClearDemo}
            onNavigateToDispatcher={handleNavigateToDispatcher}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-8 py-4 text-center text-xs text-gray-400">
        MSPbots AI Ticket Intake — PM Candidate Demo Prototype · All data stored in localStorage only · Not connected to any live system
      </footer>
    </div>
  );
}
