import { useThermalStore } from '../../../store/useThermalStore';
import { InputField } from '../../ui/InputField';
import { STRINGS } from '../../../constants/strings.fr';

export function Step3_SecondaryReaction() {
  const { secondaryReaction, setSecondaryReaction, getCalculatedResults } = useThermalStore();
  const results = getCalculatedResults();

  const parseNum = (val: string): number | null => {
    if (val === '') return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  const mtsrVsTd24 = results && secondaryReaction.TD24 !== null
    ? (results.MTSR < secondaryReaction.TD24
      ? 'MTSR < TD24 — reaction secondaire peu probable dans le temps imparti'
      : 'MTSR > TD24 — risque de runaway secondaire eleve')
    : null;

  return (
    <div>
      <h2 className="text-lg font-bold text-[#1e293b] mb-4">{STRINGS.step3Title}</h2>
      <p className="text-sm text-[#64748b] mb-4">
        Champs optionnels. Si inconnus, passez a l'etape suivante.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
        <InputField
          id="deltaHd" label={STRINGS.fieldDeltaHd} unit="kJ/kg"
          tooltip={STRINGS.tooltipDeltaHd}
          value={secondaryReaction.deltaHd}
          onChange={(v) => setSecondaryReaction({ deltaHd: parseNum(v) })}
          min={0}
        />
        <InputField
          id="TD24" label={STRINGS.fieldTD24} unit="°C"
          tooltip={STRINGS.tooltipTD24}
          value={secondaryReaction.TD24}
          onChange={(v) => setSecondaryReaction({ TD24: parseNum(v) })}
        />
      </div>

      {mtsrVsTd24 && (
        <div className={`mt-4 p-3 rounded-lg text-sm ${
          results!.MTSR < secondaryReaction.TD24!
            ? 'bg-green-50 text-green-800 border border-green-200'
            : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {mtsrVsTd24}
        </div>
      )}
    </div>
  );
}
