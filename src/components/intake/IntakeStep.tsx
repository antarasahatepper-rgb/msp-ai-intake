import { useState, useEffect, useRef } from 'react';
import type { IntakeFormData } from '../../types';
import { COMPANIES } from '../../lib/mockData';
import DemoGuide from './DemoGuide';

// ── AI inline suggestion engine ────────────────────────────────────────────
function buildSuggestion(text: string): string | null {
  const l = text.toLowerCase().trim();
  const words = l.split(/\s+/).filter(Boolean);
  if (words.length < 3) return null;

  if ((l.includes('outlook') || l.includes('email')) && (l.includes('password') || l.includes('asking') || l.includes('prompting')))
    return 'My Outlook client keeps prompting me to re-enter my password and I am unable to send or receive emails from my laptop.';

  if (l.includes('suspicious') || (l.includes('clicked') && l.includes('link')) || l.includes('phish'))
    return 'I may have clicked a suspicious or phishing email link and potentially entered my credentials. I need immediate security assistance.';

  if (l.includes('access') && (l.includes('give') || l.includes('grant') || l.includes('folder') || l.includes('finance') || l.includes('sarah')))
    return 'I am requesting that access be provisioned for a named user to a specific shared folder or resource. Manager approval will be provided upon request.';

  if ((l.includes('backup') || l.includes('veeam')) && (l.includes('fail') || l.includes('error') || l.includes('last night') || l.includes('server')))
    return 'The backup job for our file server failed last night. Data protection may be at risk and the issue needs immediate investigation and remediation.';

  if ((l.includes('c drive') || l.includes('c:') || l.includes('free space') || l.includes('disk space')) && (l.includes('server') || l.includes('below') || l.includes('%')))
    return 'The server C drive free space has dropped below 5%. This is a critical threshold that may cause service disruption if not addressed immediately.';

  if (l.includes('printer') && (l.includes('jam') || l.includes('3rd') || l.includes('floor') || l.includes('again')))
    return 'The printer on the 3rd floor is jammed again and not processing any print jobs. Physical inspection or a device reset is needed to restore service.';

  if (l.includes('printer') || l.includes('print') || l.includes('scanner'))
    return 'The printer or scanner is not responding. It may be offline, jammed, or showing an error light. I need assistance to restore printing functionality.';

  if (l.includes('vpn') || (l.includes('network') && !l.includes('backup')) || l.includes('internet') || l.includes('wifi') || l.includes('connectivity'))
    return 'I am experiencing a network or connectivity issue. I cannot connect to ' + (l.includes('vpn') ? 'the VPN' : 'the internet or internal network resources') + ', which is preventing me from working.';

  if (l.includes('outlook') || l.includes('email') || l.includes('mail'))
    return 'I am experiencing an issue with Outlook or email. The application is not functioning as expected and is affecting my ability to send and receive messages.';

  if (l.includes('server') && (l.includes('space') || l.includes('disk') || l.includes('cpu') || l.includes('memory') || l.includes('performance')))
    return 'A server resource alert has been detected. The server may be running low on disk space, memory, or CPU, which could cause service degradation if not addressed.';

  if (l.includes("doesn't work") || l.includes('not working') || l.includes('broken') || (l.includes('computer') && words.length < 6) || l.includes('everything'))
    return 'My computer or a key system is not functioning correctly. I need technical assistance to diagnose and resolve the issue so I can resume normal work.';

  // Generic: append a standard closing sentence so the submission has more context
  const trimmed = text.trim();
  const endsWithPunct = /[.!?]$/.test(trimmed);
  const base = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return base + (endsWithPunct ? ' ' : '. ') + 'This is affecting my ability to complete my work and I need technical assistance as soon as possible.';
}

interface IntakeStepProps {
  formData: IntakeFormData;
  onChange: (data: IntakeFormData) => void;
  onAnalyze: () => void;
}

export default function IntakeStep({ formData, onChange, onAnalyze }: IntakeStepProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const debRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isValid =
    formData.company.trim() !== '' &&
    formData.requesterName.trim() !== '' &&
    formData.requesterEmail.trim() !== '' &&
    formData.description.trim().split(/\s+/).filter(Boolean).length >= 3;

  // Regenerate suggestion whenever description changes (debounced 400 ms)
  useEffect(() => {
    setDismissed(false);
    if (debRef.current) clearTimeout(debRef.current);
    debRef.current = setTimeout(() => {
      setSuggestion(buildSuggestion(formData.description));
    }, 400);
    return () => { if (debRef.current) clearTimeout(debRef.current); };
  }, [formData.description]);

  const acceptSuggestion = () => {
    if (!suggestion) return;
    onChange({ ...formData, description: suggestion });
    setSuggestion(null);
    setDismissed(true);
    textareaRef.current?.focus();
  };

  // Tab key inside the textarea accepts the suggestion
  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && suggestion && !dismissed) {
      e.preventDefault();
      acceptSuggestion();
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    const delay = 800 + Math.random() * 400;
    await new Promise((r) => setTimeout(r, delay));
    setAnalyzing(false);
    onAnalyze();
  };

  const handleSelectScenario = (description: string) => {
    onChange({
      ...formData,
      description,
      company: formData.company || 'Company 001',
      requesterName: formData.requesterName || 'Demo User',
      requesterEmail: formData.requesterEmail || 'demo@company001.com',
    });
  };

  return (
    <div>
      <DemoGuide onSelectScenario={handleSelectScenario} />

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Submit a Support Request</h2>

        <div className="space-y-4">
          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.company}
              onChange={(e) => onChange({ ...formData, company: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select company…</option>
              {COMPANIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Requester Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Full name"
              value={formData.requesterName}
              onChange={(e) => onChange({ ...formData, requesterName: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Requester Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              placeholder="name@company.com"
              value={formData.requesterEmail}
              onChange={(e) => onChange({ ...formData, requesterEmail: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Describe your issue <span className="text-red-500">*</span>
            </label>
            <textarea
              ref={textareaRef}
              placeholder="Describe what's happening in as much detail as possible…"
              rows={4}
              value={formData.description}
              onChange={(e) => { onChange({ ...formData, description: e.target.value }); setDismissed(false); }}
              onKeyDown={handleTextareaKeyDown}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />

            {/* AI inline suggestion */}
            {suggestion && !dismissed && formData.description.trim().split(/\s+/).filter(Boolean).length >= 3 && (
              <div className="mt-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 uppercase tracking-wide">
                    🤖 AI Suggestion
                  </span>
                  <button
                    type="button"
                    onClick={() => { setSuggestion(null); setDismissed(true); }}
                    className="text-indigo-300 hover:text-indigo-600 text-xs leading-none"
                    aria-label="Dismiss suggestion"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-indigo-800 leading-relaxed">{suggestion}</p>
                <button
                  type="button"
                  onClick={acceptSuggestion}
                  className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-2"
                >
                  Accept suggestion
                </button>
                <span className="ml-2 text-[11px] text-indigo-400">(or press Tab ↹)</span>
              </div>
            )}

            <p className="text-xs text-gray-400 mt-1">
              {formData.description.trim().split(/\s+/).filter(Boolean).length} / 3 words minimum
            </p>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!isValid || analyzing}
            className={`w-full py-2.5 px-4 rounded-md text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
              isValid && !analyzing
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {analyzing ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing with AI…
              </>
            ) : (
              <>🤖 Analyze with AI</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
