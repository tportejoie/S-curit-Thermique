import { useThermalStore } from '../../../store/useThermalStore';
import { InputField } from '../../ui/InputField';
import { STRINGS } from '../../../constants/strings.fr';
import { MOLAR_MASS_MIN, MOLAR_MASS_MAX } from '../../../constants/stoessel.constants';

export function Step2_MainReaction() {
  const { mainReaction, setMainReaction, getCalculatedResults } = useThermalStore();
  const results = getCalculatedResults();

  const parseNum = (val: string): number | null => {
    if (val === '') return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  const molarMassError = mainReaction.deltaHrUnit === 'kJ/mol' && mainReaction.molarMass !== null
    && (mainReaction.molarMass < MOLAR_MASS_MIN || mainReaction.molarMass > MOLAR_MASS_MAX)
    ? `Doit etre entre ${MOLAR_MASS_MIN} et ${MOLAR_MASS_MAX} g/mol` : undefined;

  return (
    <div>
      <h2 className="text-lg font-bold text-[#1e293b] mb-4">{STRINGS.step2Title}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
        <div>
          <InputField
            id="deltaHr" label={STRINGS.fieldDeltaHr} required
            tooltip={STRINGS.tooltipDeltaHr}
            value={mainReaction.deltaHr}
            onChange={(v) => setMainReaction({ deltaHr: parseNum(v) })}
            unit={mainReaction.deltaHrUnit}
          />
          <div className="mb-4">
            <label htmlFor="deltaHrUnit" className="block text-sm font-medium text-[#1e293b] mb-1">
              {STRINGS.fieldDeltaHrUnit}
            </label>
            <select id="deltaHrUnit" value={mainReaction.deltaHrUnit}
              onChange={(e) => setMainReaction({ deltaHrUnit: e.target.value as 'kJ/mol' | 'kJ/kg' })}
              className="w-full px-3 py-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-md text-sm">
              <option value="kJ/kg">kJ/kg</option>
              <option value="kJ/mol">kJ/mol</option>
            </select>
          </div>
        </div>

        <div>
          {mainReaction.deltaHrUnit === 'kJ/mol' && (
            <InputField
              id="molarMass" label={STRINGS.fieldMolarMass} unit="g/mol" required
              tooltip={STRINGS.tooltipMolarMass}
              value={mainReaction.molarMass}
              onChange={(v) => setMainReaction({ molarMass: parseNum(v) })}
              error={molarMassError}
              min={MOLAR_MASS_MIN} max={MOLAR_MASS_MAX}
            />
          )}
          <InputField
            id="accumulation" label={STRINGS.fieldAccumulation} unit="%" required
            tooltip={STRINGS.tooltipAccumulation}
            value={mainReaction.accumulation}
            onChange={(v) => setMainReaction({ accumulation: parseNum(v) })}
            min={0} max={100}
          />
        </div>
      </div>

      {results && (
        <div className="mt-6 p-4 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
          <h3 className="text-sm font-semibold text-[#1e293b] mb-2">Resultats intermediaires</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-[#64748b]">Delta Tad : </span>
              <span className="font-semibold">{results.deltaTad.toFixed(1)} K</span>
            </div>
            <div>
              <span className="text-[#64748b]">MTSR : </span>
              <span className="font-semibold">{results.MTSR.toFixed(1)} °C</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
