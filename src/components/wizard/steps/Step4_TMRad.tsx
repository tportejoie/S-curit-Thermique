import { useThermalStore } from '../../../store/useThermalStore';
import { InputField } from '../../ui/InputField';
import { STRINGS } from '../../../constants/strings.fr';

export function Step4_TMRad() {
  const { tmradData, setTMRadData } = useThermalStore();

  const parseNum = (val: string): number | null => {
    if (val === '') return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#1e293b] mb-4">{STRINGS.step4Title}</h2>
      <p className="text-sm text-[#64748b] mb-4">
        Saisir la valeur mesuree experimentalement (ARC, Dewar). Optionnel — peut etre estime en mode expert.
      </p>

      <div className="max-w-md">
        <InputField
          id="TMRad" label={STRINGS.fieldTMRad} unit="heures"
          tooltip={STRINGS.tooltipTMRad}
          value={tmradData.TMRad}
          onChange={(v) => setTMRadData({ TMRad: parseNum(v) })}
          min={0}
        />
      </div>
    </div>
  );
}
