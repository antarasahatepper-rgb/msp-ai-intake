import { DEMO_SCENARIOS } from '../../lib/mockData';

interface DemoGuideProps {
  onSelectScenario: (description: string) => void;
}

export default function DemoGuide({ onSelectScenario }: DemoGuideProps) {
  const handleSelect = (description: string) => {
    onSelectScenario(description);
  };

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🎯</span>
        <h3 className="font-semibold text-indigo-900 text-sm">Demo Scenario Guide</h3>
        <span className="text-xs text-indigo-600 ml-1">— Click any scenario to auto-fill the form</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {DEMO_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => handleSelect(scenario.description)}
            title={`"${scenario.description}"\n\nExpected: ${scenario.expected}`}
            className="text-left p-2 rounded bg-white border border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 transition-colors group"
          >
            <div className="text-xs font-medium text-indigo-800 group-hover:text-indigo-900">{scenario.label}</div>
            <div className="text-xs text-indigo-500 mt-0.5 leading-tight">{scenario.expected}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
