import { useThermalStore } from '../../store/useThermalStore';
import { STRINGS } from '../../constants/strings.fr';

const STEP_LABELS = [
  STRINGS.step1Title,
  STRINGS.step2Title,
  STRINGS.step3Title,
  STRINGS.step4Title,
  STRINGS.step5Title,
  STRINGS.step6Title,
];

export function isStepComplete(step: number, store: ReturnType<typeof useThermalStore.getState>): boolean {
  switch (step) {
    case 1: {
      const { TP, Cp, mass, MTT, reactorType, operatingMode } = store.processData;
      return TP !== null && Cp !== null && mass !== null && MTT !== null
        && MTT > TP && reactorType !== '' && operatingMode !== '';
    }
    case 2: {
      const { deltaHr, accumulation, deltaHrUnit, molarMass } = store.mainReaction;
      return deltaHr !== null && accumulation !== null
        && (deltaHrUnit === 'kJ/kg' || molarMass !== null);
    }
    default:
      return true;
  }
}

export function StepIndicator() {
  const store = useThermalStore();
  const { currentStep, isExpertMode, setCurrentStep } = store;

  const visibleSteps = isExpertMode
    ? [1, 2, 3, 4, 5, 6]
    : [1, 2, 3, 4, 6];
  const totalSteps = visibleSteps.length;
  const currentIndex = visibleSteps.indexOf(currentStep);
  const progressPct = totalSteps > 1
    ? (currentIndex / (totalSteps - 1)) * 100 : 0;

  const handleStepClick = (step: number) => {
    const stepIndex = visibleSteps.indexOf(step);
    const currentIdx = visibleSteps.indexOf(currentStep);
    if (stepIndex <= currentIdx || isStepComplete(step - 1, store)) {
      setCurrentStep(step);
    }
  };

  return (
    <div>
      <div className="h-1 bg-[#e5e7eb]">
        <div
          className="h-1 bg-gradient-to-r from-[#3b82f6] to-[#1e40af] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>
      <nav className="px-4 py-2 bg-white border-b border-[#e2e8f0] flex items-center gap-1 text-sm overflow-x-auto">
        {visibleSteps.map((step, idx) => {
          const isActive = step === currentStep;
          const isComplete = !isActive && isStepComplete(step, store) && visibleSteps.indexOf(step) < currentIndex;
          return (
            <span key={step} className="flex items-center gap-1 whitespace-nowrap">
              {idx > 0 && <span className="text-[#94a3b8] mx-1">&gt;</span>}
              <button
                type="button"
                onClick={() => handleStepClick(step)}
                className={`${isActive ? 'text-[#1e293b] font-bold' :
                  isComplete ? 'text-[#3b82f6] cursor-pointer hover:underline' :
                  'text-[#94a3b8]'}`}
              >
                {isComplete && <span className="text-green-500 mr-0.5">&#10003;</span>}
                {STEP_LABELS[step - 1]}
              </button>
            </span>
          );
        })}
      </nav>
    </div>
  );
}
