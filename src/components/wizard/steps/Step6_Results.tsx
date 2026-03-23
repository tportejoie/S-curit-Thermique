import { useThermalStore } from '../../../store/useThermalStore';
import { ThermalDiagram } from '../../charts/ThermalDiagram';
import { CriticalityBadge } from '../../results/CriticalityBadge';
import { SeverityDisplay } from '../../results/SeverityDisplay';
import { ProbabilityDisplay } from '../../results/ProbabilityDisplay';
import { Recommendations } from '../../results/Recommendations';
import { ExportButton } from '../../ui/ExportButton';
import { STRINGS } from '../../../constants/strings.fr';
import { generatePDF } from '../../../logic/pdfExport';

export function Step6_Results() {
  const store = useThermalStore();
  const results = store.getCalculatedResults();
  const { processData, setCurrentStep, reset } = store;

  if (!results) {
    return (
      <div className="text-center py-8">
        <p className="text-[#64748b]">Donnees insuffisantes pour calculer les resultats.</p>
        <button type="button" onClick={() => setCurrentStep(1)}
          className="mt-4 px-4 py-2 bg-[#3b82f6] text-white rounded-md text-sm hover:bg-[#2563eb]">
          {STRINGS.btnModifyData}
        </button>
      </div>
    );
  }

  const handleExport = async () => {
    await generatePDF(store);
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#1e293b] mb-1">{STRINGS.step6Title}</h2>
      {processData.studyReference && (
        <p className="text-sm text-[#64748b] mb-4">{processData.studyReference}</p>
      )}

      {/* Criticality badge - prominent */}
      <div className="text-center mb-6">
        <CriticalityBadge
          criticalityClass={results.criticalityClass}
          messageKey={results.criticalityMessageKey}
          size="large"
        />
      </div>

      {/* Two column layout: diagram + summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Diagram */}
        <div className="flex justify-center">
          <ThermalDiagram
            TP={processData.TP!}
            MTSR={results.MTSR}
            TD24={results.TD24_effective}
            MTT={processData.MTT!}
            deltaTad={results.deltaTad}
            criticalityClass={results.criticalityClass}
          />
        </div>

        {/* Summary panel */}
        <div className="space-y-4">
          <div className="bg-[#f8fafc] rounded-lg p-4 border border-[#e2e8f0]">
            <h3 className="text-sm font-semibold text-[#1e293b] mb-3">Resultats calcules</h3>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-[#e2e8f0]">
                  <td className="py-1.5 text-[#64748b]">Delta Tad</td>
                  <td className="py-1.5 font-semibold text-right">{results.deltaTad.toFixed(1)} K</td>
                </tr>
                <tr className="border-b border-[#e2e8f0]">
                  <td className="py-1.5 text-[#64748b]">MTSR</td>
                  <td className="py-1.5 font-semibold text-right">{results.MTSR.toFixed(1)} °C</td>
                </tr>
                {results.TD24_effective !== null && (
                  <tr className="border-b border-[#e2e8f0]">
                    <td className="py-1.5 text-[#64748b]">TD24</td>
                    <td className="py-1.5 font-semibold text-right">{results.TD24_effective.toFixed(1)} °C</td>
                  </tr>
                )}
                {results.TMRad_effective !== null && (
                  <tr className="border-b border-[#e2e8f0]">
                    <td className="py-1.5 text-[#64748b]">TMRad</td>
                    <td className="py-1.5 font-semibold text-right">{results.TMRad_effective.toFixed(1)} h</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <SeverityDisplay severity={results.severity} deltaTad={results.deltaTad} />

          {results.probability && results.TMRad_effective !== null && (
            <ProbabilityDisplay probability={results.probability} TMRad={results.TMRad_effective} />
          )}
        </div>
      </div>

      {/* Recommendations */}
      {results.criticalityClass !== null && (
        <div className="mb-6">
          <Recommendations criticalityClass={results.criticalityClass} />
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 justify-center pt-4 border-t border-[#e2e8f0]">
        <ExportButton onExport={handleExport} />
        <button type="button" onClick={() => setCurrentStep(1)}
          className="px-6 py-2 bg-gray-200 text-[#1e293b] rounded-md text-sm hover:bg-gray-300">
          {STRINGS.btnModifyData}
        </button>
        <button type="button" onClick={() => { reset(); }}
          className="px-6 py-2 bg-gray-200 text-[#1e293b] rounded-md text-sm hover:bg-gray-300">
          {STRINGS.btnReset}
        </button>
      </div>

      {/* Hidden diagram for PDF export */}
      <div id="thermal-diagram-export" className="absolute -left-[9999px]" aria-hidden="true">
        <ThermalDiagram
          TP={processData.TP!}
          MTSR={results.MTSR}
          TD24={results.TD24_effective}
          MTT={processData.MTT!}
          deltaTad={results.deltaTad}
          criticalityClass={results.criticalityClass}
          forExport
        />
      </div>
    </div>
  );
}
