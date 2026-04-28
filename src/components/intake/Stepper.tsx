type Step = 'intake' | 'ai-assist' | 'clarify' | 'review' | 'confirm';

const STEPS: { id: Step; label: string }[] = [
  { id: 'intake', label: 'Intake' },
  { id: 'ai-assist', label: 'AI Assist' },
  { id: 'clarify', label: 'Clarify' },
  { id: 'review', label: 'Review' },
  { id: 'confirm', label: 'Submit' },
];

const STEP_ORDER: Step[] = ['intake', 'ai-assist', 'clarify', 'review', 'confirm'];

interface StepperProps {
  current: Step;
}

export default function Stepper({ current }: StepperProps) {
  const currentIndex = STEP_ORDER.indexOf(current);

  return (
    <div className="flex items-center justify-between mb-6">
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isActive = index === currentIndex;

        return (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  isDone
                    ? 'bg-green-500 text-white'
                    : isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {isDone ? '✓' : index + 1}
              </div>
              <div
                className={`text-xs mt-1 font-medium ${
                  isActive ? 'text-indigo-700' : isDone ? 'text-green-600' : 'text-gray-400'
                }`}
              >
                {step.label}
              </div>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-1 mt-[-1rem] transition-colors ${
                  index < currentIndex ? 'bg-green-400' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
