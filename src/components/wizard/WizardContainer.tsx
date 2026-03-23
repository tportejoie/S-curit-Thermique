import { useThermalStore } from '../../store/useThermalStore';
import { StepIndicator, isStepComplete } from './StepIndicator';
import { Step1_ProcessData } from './steps/Step1_ProcessData';
import { Step2_MainReaction } from './steps/Step2_MainReaction';
import { Step3_SecondaryReaction } from './steps/Step3_SecondaryReaction';
import { Step4_TMRad } from './steps/Step4_TMRad';
import { Step5_ExpertMode } from './steps/Step5_ExpertMode';
import { Step6_Results } from './steps/Step6_Results';
import { STRINGS } from '../../constants/strings.fr';

const STEP_COMPONENTS: Record<number, React.FC> = {
  1: Step1_ProcessData,
  2: Step2_MainReaction,
  3: Step3_SecondaryReaction,
  4: Step4_TMRad,
  5: Step5_ExpertMode,
  6: Step6_Results,
};

export function WizardContainer() {
  const store = useThermalStore();
  const { currentStep, isExpertMode, setCurrentStep, setExpertMode, loadExample, reset } = store;

  const visibleSteps = isExpertMode ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 6];
  const currentIndex = visibleSteps.indexOf(currentStep);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < visibleSteps.length - 1;
  const canGoNext = isStepComplete(currentStep, store);

  const goNext = () => {
    if (hasNext && canGoNext) setCurrentStep(visibleSteps[currentIndex + 1]);
  };
  const goPrev = () => {
    if (hasPrev) setCurrentStep(visibleSteps[currentIndex - 1]);
  };

  const StepComponent = STEP_COMPONENTS[currentStep];

  return (
    <div className="min-h-screen bg-[#f0f2f5]">
      <header className="bg-[#1e40af] text-white px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">{STRINGS.appTitle}</h1>
          <p className="text-xs text-blue-200">{STRINGS.appSubtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-blue-200">
            {STRINGS.labelStepOf
              .replace('{current}', String(currentIndex + 1))
              .replace('{total}', String(visibleSteps.length))}
          </span>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs">{STRINGS.labelExpertMode}</span>
            <input
              type="checkbox"
              checked={isExpertMode}
              onChange={(e) => setExpertMode(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-blue-800 rounded-full peer
              peer-checked:bg-green-500 relative after:content-['']
              after:absolute after:top-0.5 after:left-0.5 after:bg-white
              after:rounded-full after:h-4 after:w-4 after:transition-all
              peer-checked:after:translate-x-4" />
          </label>
        </div>
      </header>

      <StepIndicator />

      <main className="max-w-4xl mx-auto p-6">
        {currentStep === 1 && (
          <div className="flex gap-2 mb-4">
            <button type="button" onClick={loadExample}
              className="px-4 py-1.5 bg-[#3b82f6] text-white text-sm rounded-md hover:bg-[#2563eb]">
              {STRINGS.btnLoadExample}
            </button>
            <button type="button" onClick={reset}
              className="px-4 py-1.5 bg-gray-200 text-[#1e293b] text-sm rounded-md hover:bg-gray-300">
              {STRINGS.btnReset}
            </button>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-[#e2e8f0] p-6">
          <StepComponent />
        </div>

        {currentStep !== 6 && (
          <div className="flex justify-between mt-6">
            <button type="button" onClick={goPrev} disabled={!hasPrev}
              className="px-6 py-2 bg-gray-200 text-[#1e293b] rounded-md text-sm
                hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed">
              {STRINGS.btnPrevious}
            </button>
            <button type="button" onClick={goNext} disabled={!hasNext || !canGoNext}
              className="px-6 py-2 bg-[#1e40af] text-white rounded-md text-sm
                hover:bg-[#1e3a8a] disabled:opacity-50 disabled:cursor-not-allowed">
              {STRINGS.btnNext}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
