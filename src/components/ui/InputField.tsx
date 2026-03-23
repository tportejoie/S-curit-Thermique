import { InfoTooltip } from './InfoTooltip';

interface InputFieldProps {
  id: string;
  label: string;
  value: number | string | null;
  onChange: (value: string) => void;
  unit?: string;
  tooltip?: string;
  error?: string;
  required?: boolean;
  type?: 'number' | 'text';
  step?: string;
  min?: number;
  max?: number;
  placeholder?: string;
}

export function InputField({
  id, label, value, onChange, unit, tooltip, error,
  required = false, type = 'number', step, min, max, placeholder,
}: InputFieldProps) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-1 mb-1">
        <label htmlFor={id} className="text-sm font-medium text-[#1e293b]">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {tooltip && <InfoTooltip text={tooltip} />}
      </div>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type={type}
          step={step}
          min={min}
          max={max}
          placeholder={placeholder}
          value={value === null ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-3 py-2 bg-[#f8fafc] border rounded-md text-[#1e293b] text-sm
            focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:border-transparent
            ${error ? 'border-red-500' : 'border-[#e2e8f0]'}`}
        />
        {unit && <span className="text-sm text-[#64748b] whitespace-nowrap">{unit}</span>}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
