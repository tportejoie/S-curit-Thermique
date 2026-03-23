import { useThermalStore } from '../../../store/useThermalStore';
import { InputField } from '../../ui/InputField';
import { STRINGS } from '../../../constants/strings.fr';

export function Step5_ExpertMode() {
  const { expertData, setExpertData, getCalculatedResults } = useThermalStore();
  const results = getCalculatedResults();

  const parseNum = (val: string): number | null => {
    if (val === '') return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#1e293b] mb-4">{STRINGS.step5Title}</h2>
      <p className="text-sm text-[#64748b] mb-4">
        Calculs avances optionnels. Ces valeurs permettent d'estimer TMRad et TD24 si non mesures.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
        <InputField
          id="Ea" label={STRINGS.fieldEa} unit="kJ/mol"
          tooltip={STRINGS.tooltipEa}
          value={expertData.Ea}
          onChange={(v) => setExpertData({ Ea: parseNum(v) })}
          min={0}
        />
        <InputField
          id="q0" label={STRINGS.fieldQ0} unit="W/kg"
          tooltip={STRINGS.tooltipQ0}
          value={expertData.q0}
          onChange={(v) => setExpertData({ q0: parseNum(v) })}
          min={0}
        />
        <InputField
          id="T_onset" label={STRINGS.fieldTOnset} unit="°C"
          tooltip={STRINGS.tooltipTOnset}
          value={expertData.T_onset}
          onChange={(v) => setExpertData({ T_onset: parseNum(v) })}
        />
      </div>

      {results && (results.TMRad_estimated !== null || results.TD24_estimated !== null) && (
        <div className="mt-6 p-4 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
          <h3 className="text-sm font-semibold text-[#1e293b] mb-2">Estimations calculees</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {results.TMRad_estimated !== null && (
              <div>
                <span className="text-[#64748b]">TMRad estime : </span>
                <span className="font-semibold">{results.TMRad_estimated.toFixed(1)} h</span>
              </div>
            )}
            {results.TD24_estimated !== null && (
              <div>
                <span className="text-[#64748b]">TD24 estime : </span>
                <span className="font-semibold">{results.TD24_estimated.toFixed(1)} °C</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
