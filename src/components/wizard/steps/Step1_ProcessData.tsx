import type { ProcessData } from '../../../types/thermal.types';
import { useThermalStore } from '../../../store/useThermalStore';
import { InputField } from '../../ui/InputField';
import { STRINGS } from '../../../constants/strings.fr';
import { CP_DEFAULTS } from '../../../constants/stoessel.constants';

export function Step1_ProcessData() {
  const { processData, setProcessData } = useThermalStore();

  const parseNum = (val: string): number | null => {
    if (val === '') return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  const mttError = processData.TP !== null && processData.MTT !== null && processData.MTT <= processData.TP
    ? 'MTT doit etre superieur a TP' : undefined;

  return (
    <div>
      <h2 className="text-lg font-bold text-[#1e293b] mb-4">{STRINGS.step1Title}</h2>

      <div className="mb-4">
        <InputField
          id="studyReference" label={STRINGS.fieldStudyReference}
          type="text"
          value={processData.studyReference}
          onChange={(v) => setProcessData({ studyReference: v })}
          placeholder="Ex: RX19 — Amination batch"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
        <InputField
          id="TP" label={STRINGS.fieldTP} unit="°C" required
          tooltip={STRINGS.tooltipTP}
          value={processData.TP}
          onChange={(v) => setProcessData({ TP: parseNum(v) })}
        />

        <InputField
          id="MTT" label={STRINGS.fieldMTT} unit="°C" required
          tooltip={STRINGS.tooltipMTT}
          value={processData.MTT}
          onChange={(v) => setProcessData({ MTT: parseNum(v) })}
          error={mttError}
        />

        <div className="mb-4">
          <label htmlFor="reactorType" className="block text-sm font-medium text-[#1e293b] mb-1">
            {STRINGS.fieldReactorType} <span className="text-red-500">*</span>
          </label>
          <select id="reactorType" value={processData.reactorType}
            onChange={(e) => setProcessData({ reactorType: e.target.value as ProcessData['reactorType'] })}
            className="w-full px-3 py-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-md text-sm text-[#1e293b]">
            <option value="">-- Selectionner --</option>
            <option value="batch">{STRINGS.reactorBatch}</option>
            <option value="semi-batch">{STRINGS.reactorSemiBatch}</option>
            <option value="cstr">{STRINGS.reactorCSTR}</option>
            <option value="tubular">{STRINGS.reactorTubular}</option>
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="operatingMode" className="block text-sm font-medium text-[#1e293b] mb-1">
            {STRINGS.fieldOperatingMode} <span className="text-red-500">*</span>
          </label>
          <select id="operatingMode" value={processData.operatingMode}
            onChange={(e) => setProcessData({ operatingMode: e.target.value as ProcessData['operatingMode'] })}
            className="w-full px-3 py-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-md text-sm text-[#1e293b]">
            <option value="">-- Selectionner --</option>
            <option value="isothermal">{STRINGS.modeIsothermal}</option>
            <option value="polytropic">{STRINGS.modePolytropic}</option>
            <option value="isoperibolic">{STRINGS.modeIsoperibolic}</option>
            <option value="adiabatic">{STRINGS.modeAdiabatic}</option>
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="Cp" className="block text-sm font-medium text-[#1e293b] mb-1">
            {STRINGS.fieldCp} <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2 mb-1">
            {CP_DEFAULTS.map((preset) => (
              <button key={preset.label} type="button"
                onClick={() => setProcessData({ Cp: preset.value })}
                className={`text-xs px-2 py-1 rounded border
                  ${processData.Cp === preset.value
                    ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                    : 'bg-white text-[#64748b] border-[#e2e8f0] hover:border-[#3b82f6]'}`}>
                {preset.label} ({preset.value})
              </button>
            ))}
          </div>
          <InputField
            id="Cp" label="" unit="kJ/kg/K" required
            tooltip={STRINGS.tooltipCp}
            value={processData.Cp}
            onChange={(v) => setProcessData({ Cp: parseNum(v) })}
            step="0.1" min={0}
          />
        </div>

        <InputField
          id="mass" label={STRINGS.fieldMass} unit="kg" required
          value={processData.mass}
          onChange={(v) => setProcessData({ mass: parseNum(v) })}
          min={0}
        />
      </div>
    </div>
  );
}
