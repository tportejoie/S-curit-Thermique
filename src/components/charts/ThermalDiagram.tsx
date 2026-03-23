import { CRITICALITY_COLORS } from '../../constants/stoessel.constants';
import type { CriticalityClass } from '../../types/thermal.types';

interface ThermalDiagramProps {
  TP: number;
  MTSR: number;
  TD24: number | null;
  MTT: number;
  deltaTad: number;
  criticalityClass: CriticalityClass | null;
  forExport?: boolean;
}

export function ThermalDiagram({
  TP, MTSR, TD24, MTT, deltaTad, criticalityClass, forExport = false,
}: ThermalDiagramProps) {
  const temps = [TP, MTSR, MTT, ...(TD24 !== null ? [TD24] : [])];
  const minT = Math.min(...temps) - 30;
  const maxT = Math.max(...temps) + 30;

  const width = 350;
  const height = 400;
  const barX = 80;
  const barWidth = 40;
  const barTop = 40;
  const barBottom = height - 40;
  const barHeight = barBottom - barTop;

  const tempToY = (t: number) => barBottom - ((t - minT) / (maxT - minT)) * barHeight;

  const tpY = tempToY(TP);
  const mtsrY = tempToY(MTSR);
  const mttY = tempToY(MTT);
  const td24Y = TD24 !== null ? tempToY(TD24) : null;

  const labelX = barX + barWidth + 15;
  const markerEndX = barX + barWidth + 8;

  const bgColor = forExport ? 'white' : 'transparent';

  return (
    <svg width={width} height={height} style={{ background: bgColor }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="thermoGrad" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="40%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <marker id="arrowhead" markerWidth={8} markerHeight={6} refX={4} refY={3} orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#7c3aed" />
        </marker>
      </defs>

      <rect x={barX} y={barTop} width={barWidth} height={barHeight}
        rx={barWidth / 2} fill="url(#thermoGrad)" stroke="#94a3b8" strokeWidth={1} />

      {/* TP marker */}
      <line x1={barX - 10} y1={tpY} x2={markerEndX} y2={tpY}
        stroke="#2563eb" strokeWidth={2} />
      <text x={labelX} y={tpY + 4} fontSize={12} fill="#2563eb" fontWeight="bold">
        TP {TP}°C
      </text>

      {/* MTSR marker */}
      <line x1={barX - 10} y1={mtsrY} x2={markerEndX} y2={mtsrY}
        stroke="#ea580c" strokeWidth={2} />
      <text x={labelX} y={mtsrY + 4} fontSize={12} fill="#ea580c" fontWeight="bold">
        MTSR {MTSR.toFixed(1)}°C
      </text>

      {/* MTT marker (dashed) */}
      <line x1={barX - 10} y1={mttY} x2={markerEndX} y2={mttY}
        stroke="#6b7280" strokeWidth={2} strokeDasharray="6 3" />
      <text x={labelX} y={mttY + 4} fontSize={12} fill="#6b7280">
        MTT {MTT}°C
      </text>

      {/* TD24 marker */}
      {TD24 !== null && td24Y !== null && (
        <>
          <line x1={barX - 10} y1={td24Y} x2={markerEndX} y2={td24Y}
            stroke="#dc2626" strokeWidth={2} />
          <text x={labelX} y={td24Y + 4} fontSize={12} fill="#dc2626" fontWeight="bold">
            TD24 {TD24}°C
          </text>
        </>
      )}

      {/* DeltaTad arrow */}
      <line x1={barX / 2} y1={tpY} x2={barX / 2} y2={mtsrY}
        stroke="#7c3aed" strokeWidth={2} markerEnd="url(#arrowhead)" />
      <text x={barX / 2 - 30} y={(tpY + mtsrY) / 2 + 4} fontSize={11} fill="#7c3aed" fontWeight="bold"
        textAnchor="middle" transform={`rotate(-90, ${barX / 2 - 20}, ${(tpY + mtsrY) / 2})`}>
        dTad={deltaTad.toFixed(0)}K
      </text>

      {/* Criticality badge */}
      {criticalityClass !== null && (
        <>
          <rect x={labelX} y={barTop} width={80} height={26} rx={13}
            fill={CRITICALITY_COLORS[criticalityClass]} />
          <text x={labelX + 40} y={barTop + 17} fontSize={12} fill="white"
            fontWeight="bold" textAnchor="middle">
            Classe {criticalityClass}
          </text>
        </>
      )}

      {/* Temperature axis label */}
      <text x={barX + barWidth / 2} y={height - 10} fontSize={10} fill="#94a3b8" textAnchor="middle">
        T (°C)
      </text>
    </svg>
  );
}
