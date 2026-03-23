# Stoessel Thermal Risk Assessment — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React SPA that evaluates thermal risks of chemical processes following Stoessel's methodology — wizard input, automatic calculations, thermometer diagram, and PDF export.

**Architecture:** Vite + React 18 + TypeScript SPA. Pure calculation functions in `logic/` tested via Vitest. Zustand store with localStorage persistence. 6-step wizard with breadcrumb navigation. Recharts/SVG thermometer diagram. jsPDF + html2canvas for PDF export.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS 3, Zustand, Recharts, jsPDF, html2canvas, Vitest

**Spec:** `docs/superpowers/specs/2026-03-23-stoessel-thermal-risk-design.md`

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`
- Note: `@vitejs/plugin-react` is included by the Vite scaffold. No `tailwind.config.js` or `postcss.config.js` needed with `@tailwindcss/vite`.

- [ ] **Step 1: Scaffold Vite project**

```bash
cd "c:/Users/ThomasPortejoie/OneDrive - JAMAE/Documents/Code/Sécruité Thermique"
npm create vite@latest . -- --template react-ts
```

Select: React, TypeScript when prompted. If directory not empty, confirm overwrite.

- [ ] **Step 2: Install dependencies**

```bash
npm install zustand recharts jspdf html2canvas
npm install -D tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Configure Tailwind via Vite plugin**

Replace `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

Replace `src/index.css`:

```css
@import "tailwindcss";
```

- [ ] **Step 4: Configure Vitest**

Add to `vite.config.ts` (merge with existing):

```typescript
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [],
  },
})
```

Add to `tsconfig.app.json` compilerOptions: `"types": ["vitest/globals"]`

Add scripts to `package.json`:

```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "test": "vitest",
  "test:run": "vitest run"
}
```

- [ ] **Step 5: Create minimal App.tsx**

```typescript
function App() {
  return (
    <div className="min-h-screen bg-[#f0f2f5]">
      <h1 className="text-2xl font-bold text-[#1e293b] p-8">
        Securite Thermique — Stoessel
      </h1>
    </div>
  )
}

export default App
```

- [ ] **Step 6: Verify dev server runs**

```bash
npm run dev
```

Expected: App opens at localhost:5173, shows title on light grey background with Tailwind styling applied.

- [ ] **Step 7: Init git and commit**

```bash
git init
echo "node_modules\ndist\n.superpowers" > .gitignore
git add -A
git commit -m "chore: scaffold Vite + React + TS + Tailwind + Vitest project"
```

---

## Task 2: Types and Constants

**Files:**
- Create: `src/types/thermal.types.ts`, `src/constants/stoessel.constants.ts`, `src/constants/strings.fr.ts`

- [ ] **Step 1: Create type definitions**

Create `src/types/thermal.types.ts`:

```typescript
export interface ProcessData {
  TP: number | null;
  reactorType: '' | 'batch' | 'semi-batch' | 'cstr' | 'tubular';
  operatingMode: '' | 'isothermal' | 'polytropic' | 'isoperibolic' | 'adiabatic';
  Cp: number | null;
  mass: number | null;
  MTT: number | null;
}

export interface MainReaction {
  deltaHr: number | null;
  deltaHrUnit: 'kJ/mol' | 'kJ/kg';
  molarMass: number | null;
  accumulation: number | null;
}

export interface SecondaryReaction {
  deltaHd: number | null;
  TD24: number | null;
}

export interface TMRadData {
  TMRad: number | null;
}

export interface ExpertData {
  Ea: number | null;
  q0: number | null;
  T_onset: number | null;
}

export type SeverityLevel = 'negligible' | 'medium' | 'critical' | 'catastrophic';
export type ProbabilityLevel = 'frequent' | 'probable' | 'occasional' | 'seldom' | 'remote' | 'almost_impossible';
export type CriticalityClass = 1 | 2 | 3 | 4 | 5;

export interface CalculatedResults {
  deltaHr_kJ_kg: number;
  deltaTad: number;
  MTSR: number;
  severity: SeverityLevel;
  probability: ProbabilityLevel | null;
  criticalityClass: CriticalityClass | null;
  criticalityMessageKey: string | null;
  TMRad_estimated: number | null;
  TD24_estimated: number | null;
  TMRad_effective: number | null;
  TD24_effective: number | null;
}
```

- [ ] **Step 2: Create Stoessel constants**

Create `src/constants/stoessel.constants.ts`:

```typescript
// Stoessel, F. (2008). Thermal Safety of Chemical Processes. Wiley-VCH.

// Severity thresholds — Table 3.1, p.65
export const SEVERITY_THRESHOLDS = {
  NEGLIGIBLE_MAX: 50,   // K
  MEDIUM_MAX: 200,      // K
  CRITICAL_MAX: 400,    // K
} as const;

// Probability thresholds — Table 3.2, p.67
export const PROBABILITY_THRESHOLDS = {
  FREQUENT_MAX: 1,      // h
  PROBABLE_MAX: 8,      // h
  OCCASIONAL_MAX: 24,   // h
  SELDOM_MAX: 50,       // h
  REMOTE_MAX: 100,      // h
} as const;

// Gas constant — used in TMRad estimation (Module 5a)
export const R_KJ_MOL_K = 8.314e-3; // kJ/(mol·K)

// TD24 Van't Hoff approximation offset — p.67
export const TD24_VANT_HOFF_OFFSET_K = 100; // K

// Default Cp values — Chapter 2
export const CP_DEFAULTS = [
  { label: 'Eau', value: 4.2 },
  { label: 'Liquides organiques', value: 1.8 },
  { label: 'Acides inorganiques', value: 1.3 },
  { label: 'Valeur generalisee', value: 2.0 },
] as const;

// Criticality class colors
export const CRITICALITY_COLORS: Record<number, string> = {
  1: '#16a34a',  // vert
  2: '#84cc16',  // jaune-vert
  3: '#f59e0b',  // orange
  4: '#ea580c',  // rouge-orange
  5: '#dc2626',  // rouge
};

// Molar mass validation bounds (g/mol)
export const MOLAR_MASS_MIN = 1;
export const MOLAR_MASS_MAX = 5000;
```

- [ ] **Step 3: Create French UI strings**

Create `src/constants/strings.fr.ts`:

```typescript
export const STRINGS = {
  appTitle: 'Securite Thermique',
  appSubtitle: 'Evaluation des risques thermiques — Demarche Stoessel',

  // Steps
  step1Title: 'Donnees du procede',
  step2Title: 'Reaction principale',
  step3Title: 'Reaction secondaire',
  step4Title: 'TMRad',
  step5Title: 'Mode expert',
  step6Title: 'Resultats',

  // Step 1 fields
  fieldTP: 'Temperature de procede',
  fieldReactorType: 'Type de reacteur',
  fieldOperatingMode: 'Mode operatoire',
  fieldCp: 'Capacite calorifique',
  fieldMass: 'Masse reactionnelle',
  fieldMTT: 'Temperature technique maximale',

  // Step 2 fields
  fieldDeltaHr: 'Enthalpie de reaction',
  fieldDeltaHrUnit: 'Unite',
  fieldMolarMass: 'Masse molaire',
  fieldAccumulation: 'Accumulation',

  // Step 3 fields
  fieldDeltaHd: 'Energie de decomposition',
  fieldTD24: 'TD24',

  // Step 4 fields
  fieldTMRad: 'TMRad',

  // Step 5 fields
  fieldEa: 'Energie d\'activation',
  fieldQ0: 'Vitesse production chaleur',
  fieldTOnset: 'Temperature onset',

  // Reactor types
  reactorBatch: 'Batch',
  reactorSemiBatch: 'Semi-batch',
  reactorCSTR: 'CSTR (continu)',
  reactorTubular: 'Tubulaire',

  // Operating modes
  modeIsothermal: 'Isotherme',
  modePolytropic: 'Polytropique',
  modeIsoperibolic: 'Isperibolique',
  modeAdiabatic: 'Adiabatique',

  // Severity levels
  severityNegligible: 'Negligeable',
  severityMedium: 'Moyen',
  severityCritical: 'Critique',
  severityCatastrophic: 'Catastrophique',

  // Probability levels
  probabilityFrequent: 'Frequent',
  probabilityProbable: 'Probable',
  probabilityOccasional: 'Occasionnel',
  probabilitySeldom: 'Rare',
  probabilityRemote: 'Improbable',
  probabilityAlmostImpossible: 'Quasi-impossible',

  // Recommendations per class — Chapter 3.3.6
  recommendation1: 'Procede sur dans le scenario de panne de refroidissement. Surveillance standard.',
  recommendation2: 'Risque de decomposition secondaire lente. Verifier TD24 experimentalement. Prevoir detection temperature.',
  recommendation3: 'Mesures de maitrise des risques requises : systeme de refroidissement redondant, alarme temperature, procedure d\'urgence.',
  recommendation4: 'Procede a risque eleve. Reduire l\'accumulation (passage en semi-batch), modifier la temperature de procede, ou installer un systeme de decompression.',
  recommendation5: 'Procede dangereux en l\'etat. Reconception obligatoire : changer le mode de conduite, reduire drastiquement l\'accumulation, ou reconsiderer la faisabilite.',

  // Criticality class labels
  class1Label: 'Classe 1 — Sur',
  class2Label: 'Classe 2 — Risque faible',
  class3Label: 'Classe 3 — Risque serieux',
  class4Label: 'Classe 4 — Risque eleve',
  class5Label: 'Classe 5 — Dangereux',

  // Criticality null messages
  classUnknown: 'Classe indeterminee',
  classPartial1: 'Classe provisoire 1* — risque de reaction secondaire non evalue',
  classTMRadRequired: 'TMRad requis pour affiner la classe',
  classTD24Required: 'TD24 requis pour determiner la classe',

  // Buttons
  btnPrevious: 'Precedent',
  btnNext: 'Suivant',
  btnExportPDF: 'Exporter PDF',
  btnLoadExample: 'Charger exemple (RX19)',
  btnReset: 'Reinitialiser',
  btnModifyData: 'Modifier les donnees',

  // Tooltips
  tooltipTP: 'Temperature a laquelle le procede est conduit (Eq. 2.1, Stoessel p.31)',
  tooltipCp: 'Capacite calorifique massique du milieu reactionnel',
  tooltipMTT: 'Temperature maximale pour raisons techniques — point d\'ebullition du solvant ou limite equipement',
  tooltipDeltaHr: 'Enthalpie de reaction. Signe negatif = exothermique (Eq. 2.3, Stoessel p.34)',
  tooltipAccumulation: 'Fraction de reactif accumulee au moment de la panne de refroidissement (Eq. 3.1, Stoessel p.62)',
  tooltipDeltaHd: 'Energie de decomposition mesuree par DSC ou ARC (Stoessel p.65)',
  tooltipTD24: 'Temperature a laquelle TMRad = 24h (Table 3.2, Stoessel p.67)',
  tooltipTMRad: 'Temps pour atteindre le taux maximal en conditions adiabatiques (Stoessel p.38)',
  tooltipEa: 'Energie d\'activation de la decomposition (Eq. 2.12, Stoessel p.42)',
  tooltipQ0: 'Vitesse de production de chaleur a la temperature de procede (W/kg)',
  tooltipTOnset: 'Temperature de debut de decomposition observee par DSC',
  tooltipMolarMass: 'Masse molaire du reactif limitant (g/mol), necessaire pour convertir kJ/mol en kJ/kg',

  // Labels
  labelExpertMode: 'Mode expert',
  labelStepOf: 'Etape {current}/{total}',

  // PDF
  pdfTitle: 'Evaluation des risques thermiques — Demarche Stoessel',
  pdfReference: 'Stoessel, F. (2008). Thermal Safety of Chemical Processes: Risk Assessment and Process Design. Wiley-VCH. ISBN: 978-3-527-31712-7.',
} as const;
```

- [ ] **Step 4: Commit**

```bash
git add src/types/ src/constants/
git commit -m "feat: add type definitions and Stoessel constants"
```

---

## Task 3: Calculation Logic (TDD)

**Files:**
- Create: `src/logic/stoesselCalculations.ts`, `src/logic/severityProbability.ts`, `src/logic/criticalityRules.ts`
- Test: `src/logic/stoesselCalculations.test.ts`

- [ ] **Step 1: Write failing tests for convertToKJPerKg**

Create `src/logic/stoesselCalculations.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { convertToKJPerKg } from './stoesselCalculations';

describe('convertToKJPerKg', () => {
  it('returns value as-is for kJ/kg unit', () => {
    expect(convertToKJPerKg(-500, 'kJ/kg', null)).toBe(-500);
  });

  it('converts kJ/mol to kJ/kg preserving sign', () => {
    // -175 kJ/mol with M=382 g/mol => -175*1000/382 = -458.115...
    const result = convertToKJPerKg(-175, 'kJ/mol', 382);
    expect(result).toBeCloseTo(-458.115, 1);
  });

  it('throws if kJ/mol but molarMass is null', () => {
    expect(() => convertToKJPerKg(-175, 'kJ/mol', null)).toThrow();
  });

  it('throws if molarMass out of range', () => {
    expect(() => convertToKJPerKg(-175, 'kJ/mol', 0.5)).toThrow();
    expect(() => convertToKJPerKg(-175, 'kJ/mol', 6000)).toThrow();
  });
});
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npx vitest run src/logic/stoesselCalculations.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement convertToKJPerKg**

Create `src/logic/stoesselCalculations.ts`:

```typescript
import { MOLAR_MASS_MIN, MOLAR_MASS_MAX } from '../constants/stoessel.constants';

export function convertToKJPerKg(
  deltaHr: number,
  unit: 'kJ/mol' | 'kJ/kg',
  molarMass: number | null
): number {
  if (unit === 'kJ/kg') return deltaHr;
  if (molarMass === null) throw new Error('Molar mass required for kJ/mol conversion');
  if (molarMass < MOLAR_MASS_MIN || molarMass > MOLAR_MASS_MAX) {
    throw new Error(`Molar mass must be between ${MOLAR_MASS_MIN} and ${MOLAR_MASS_MAX} g/mol`);
  }
  return (deltaHr * 1000) / molarMass;
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npx vitest run src/logic/stoesselCalculations.test.ts
```

Expected: 4 tests PASS.

- [ ] **Step 5: Write failing tests for calculateDeltaTad and calculateMTSR**

Append to `src/logic/stoesselCalculations.test.ts`:

```typescript
import { calculateDeltaTad, calculateMTSR } from './stoesselCalculations';

describe('calculateDeltaTad', () => {
  it('calculates with positive deltaHr_kJ_kg', () => {
    expect(calculateDeltaTad(458.1, 100, 3.2)).toBeCloseTo(143.2, 1);
  });

  it('applies Math.abs for negative deltaHr_kJ_kg', () => {
    expect(calculateDeltaTad(-458.1, 100, 3.2)).toBeCloseTo(143.2, 1);
  });

  it('applies accumulation percentage', () => {
    expect(calculateDeltaTad(458.1, 50, 3.2)).toBeCloseTo(71.6, 1);
  });

  it('returns 0 for 0% accumulation', () => {
    expect(calculateDeltaTad(458.1, 0, 3.2)).toBe(0);
  });
});

describe('calculateMTSR', () => {
  it('adds TP and deltaTad', () => {
    expect(calculateMTSR(180, 143.2)).toBeCloseTo(323.2, 1);
  });
});
```

- [ ] **Step 6: Run tests — verify new tests fail**

```bash
npx vitest run src/logic/stoesselCalculations.test.ts
```

Expected: New tests FAIL.

- [ ] **Step 7: Implement calculateDeltaTad and calculateMTSR**

Append to `src/logic/stoesselCalculations.ts`:

```typescript
export function calculateDeltaTad(
  deltaHr_kJ_kg: number,
  accumulation_pct: number,
  Cp: number
): number {
  return (Math.abs(deltaHr_kJ_kg) * accumulation_pct / 100) / Cp;
}

export function calculateMTSR(TP: number, deltaTad: number): number {
  return TP + deltaTad;
}
```

- [ ] **Step 8: Run tests — verify all pass**

```bash
npx vitest run src/logic/stoesselCalculations.test.ts
```

Expected: All PASS.

- [ ] **Step 9: Write failing tests for expert calculations**

First, add these imports at the TOP of the test file (merge with existing imports from `./stoesselCalculations`):

```typescript
import {
  convertToKJPerKg, calculateDeltaTad, calculateMTSR,
  estimateTMRad, estimateTD24, estimateHeatRateAtT, calculateTemperatureRise,
} from './stoesselCalculations';
```

Then append these describe blocks at the bottom:

```typescript
describe('estimateTMRad', () => {
  it('calculates TMRad in hours from zero-order approximation', () => {
    // Cp=2.0 kJ/kg/K, T=473.15K (200C), Ea=100 kJ/mol, q0=50 W/kg
    // q0_kJ_s = 50 / 1000 = 0.05 kJ/(kg·s)
    // TMRad_s = (2.0 * 8.314e-3 * 473.15^2) / (100 * 0.05)
    //         = (0.016628 * 223870.9225) / 5.0
    //         = 3722.59 / 5.0 = 744.52 s
    // TMRad_h = 744.52 / 3600 = 0.2068 h
    const result = estimateTMRad(2.0, 473.15, 100, 50);
    expect(result).toBeCloseTo(0.2068, 2);
  });
});

describe('estimateTD24', () => {
  it('subtracts offset from T_onset', () => {
    expect(estimateTD24(350)).toBe(250);
  });
});

describe('estimateHeatRateAtT', () => {
  it('returns q0 when T equals T0', () => {
    const result = estimateHeatRateAtT(10, 100, 473.15, 473.15);
    expect(result).toBeCloseTo(10, 5);
  });

  it('increases heat rate at higher temperature', () => {
    const result = estimateHeatRateAtT(10, 100, 473.15, 500);
    expect(result).toBeGreaterThan(10);
  });
});

describe('calculateTemperatureRise', () => {
  it('divides heat rate by Cp', () => {
    // 100 W/kg / 2.0 kJ/(kg·K) = 100/2000 K/s = 0.05 K/s
    expect(calculateTemperatureRise(100, 2.0)).toBeCloseTo(0.05, 4);
  });
});
```

- [ ] **Step 10: Implement expert calculations**

Append to `src/logic/stoesselCalculations.ts`:

```typescript
import { R_KJ_MOL_K, TD24_VANT_HOFF_OFFSET_K } from '../constants/stoessel.constants';

// Module 5a — Zero-order TMRad estimation (Eq. 2.12, Stoessel p.42)
// Returns TMRad in hours
export function estimateTMRad(
  Cp: number,       // kJ/(kg·K)
  T_kelvin: number,
  Ea: number,       // kJ/mol
  q0: number        // W/kg
): number {
  // Convert q0 from W/kg to kJ/(kg·s): q0_kJ_s = q0 / 1000
  const q0_kJ_s = q0 / 1000;
  const TMRad_s = (Cp * R_KJ_MOL_K * T_kelvin * T_kelvin) / (Ea * q0_kJ_s);
  return TMRad_s / 3600; // seconds to hours
}

// Module 5b — Van't Hoff TD24 estimation (Stoessel p.67)
export function estimateTD24(T_onset: number): number {
  return T_onset - TD24_VANT_HOFF_OFFSET_K;
}

// Module 5c — Heat rate at temperature T (Stoessel p.42)
export function estimateHeatRateAtT(
  q0: number,        // W/kg
  Ea: number,        // kJ/mol
  T0_kelvin: number,
  T_kelvin: number
): number {
  const exponent = (Ea / R_KJ_MOL_K) * (1 / T0_kelvin - 1 / T_kelvin);
  return q0 * Math.exp(exponent);
}

// Module 5c — Temperature rise rate (Stoessel p.42)
// q_T in W/kg, Cp in kJ/(kg·K), result in K/s
export function calculateTemperatureRise(q_T: number, Cp: number): number {
  return q_T / (Cp * 1000); // W/kg divided by J/(kg·K)
}
```

Note: fix the import at top of file — merge all imports from stoessel.constants.

- [ ] **Step 11: Run all tests — verify pass**

```bash
npx vitest run src/logic/stoesselCalculations.test.ts
```

Expected: All PASS.

- [ ] **Step 12: Commit**

```bash
git add src/logic/stoesselCalculations.ts src/logic/stoesselCalculations.test.ts
git commit -m "feat: implement Stoessel calculation functions with tests"
```

---

## Task 4: Severity, Probability, and Criticality Logic (TDD)

**Files:**
- Create: `src/logic/severityProbability.ts`, `src/logic/criticalityRules.ts`
- Test: append to `src/logic/stoesselCalculations.test.ts` or create separate test files

- [ ] **Step 1: Write failing tests for severity and probability**

Create `src/logic/severityProbability.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { assessSeverity, assessProbability } from './severityProbability';

describe('assessSeverity', () => {
  it('returns negligible for deltaTad < 50', () => {
    expect(assessSeverity(0)).toBe('negligible');
    expect(assessSeverity(49.9)).toBe('negligible');
  });
  it('returns medium for 50 <= deltaTad < 200', () => {
    expect(assessSeverity(50)).toBe('medium');
    expect(assessSeverity(143.2)).toBe('medium');
    expect(assessSeverity(199.9)).toBe('medium');
  });
  it('returns critical for 200 <= deltaTad < 400', () => {
    expect(assessSeverity(200)).toBe('critical');
    expect(assessSeverity(399.9)).toBe('critical');
  });
  it('returns catastrophic for deltaTad >= 400', () => {
    expect(assessSeverity(400)).toBe('catastrophic');
    expect(assessSeverity(1000)).toBe('catastrophic');
  });
});

describe('assessProbability', () => {
  it('returns frequent for TMRad < 1', () => {
    expect(assessProbability(0.5)).toBe('frequent');
  });
  it('returns probable for 1 <= TMRad < 8', () => {
    expect(assessProbability(1)).toBe('probable');
    expect(assessProbability(7.9)).toBe('probable');
  });
  it('returns occasional for 8 <= TMRad < 24', () => {
    expect(assessProbability(8)).toBe('occasional');
    expect(assessProbability(23.9)).toBe('occasional');
  });
  it('returns seldom for 24 <= TMRad < 50', () => {
    expect(assessProbability(24)).toBe('seldom');
  });
  it('returns remote for 50 <= TMRad < 100', () => {
    expect(assessProbability(50)).toBe('remote');
  });
  it('returns almost_impossible for TMRad >= 100', () => {
    expect(assessProbability(100)).toBe('almost_impossible');
  });
});
```

- [ ] **Step 2: Run tests — verify fail**

```bash
npx vitest run src/logic/severityProbability.test.ts
```

- [ ] **Step 3: Implement severityProbability.ts**

Create `src/logic/severityProbability.ts`:

```typescript
import { SEVERITY_THRESHOLDS, PROBABILITY_THRESHOLDS } from '../constants/stoessel.constants';
import type { SeverityLevel, ProbabilityLevel } from '../types/thermal.types';

// Table 3.1, Stoessel p.65
export function assessSeverity(deltaTad: number): SeverityLevel {
  if (deltaTad < SEVERITY_THRESHOLDS.NEGLIGIBLE_MAX) return 'negligible';
  if (deltaTad < SEVERITY_THRESHOLDS.MEDIUM_MAX) return 'medium';
  if (deltaTad < SEVERITY_THRESHOLDS.CRITICAL_MAX) return 'critical';
  return 'catastrophic';
}

// Table 3.2, Stoessel p.67
export function assessProbability(TMRad_h: number): ProbabilityLevel {
  if (TMRad_h < PROBABILITY_THRESHOLDS.FREQUENT_MAX) return 'frequent';
  if (TMRad_h < PROBABILITY_THRESHOLDS.PROBABLE_MAX) return 'probable';
  if (TMRad_h < PROBABILITY_THRESHOLDS.OCCASIONAL_MAX) return 'occasional';
  if (TMRad_h < PROBABILITY_THRESHOLDS.SELDOM_MAX) return 'seldom';
  if (TMRad_h < PROBABILITY_THRESHOLDS.REMOTE_MAX) return 'remote';
  return 'almost_impossible';
}
```

- [ ] **Step 4: Run tests — verify pass**

```bash
npx vitest run src/logic/severityProbability.test.ts
```

- [ ] **Step 5: Write failing tests for criticality rules**

Create `src/logic/criticalityRules.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { determineCriticalityClass } from './criticalityRules';

describe('determineCriticalityClass', () => {
  it('returns class 1 when MTSR <= MTT and MTSR <= TD24', () => {
    const result = determineCriticalityClass(100, 150, 200, 250, 48);
    expect(result.criticalityClass).toBe(1);
  });

  it('returns class 2 when MTSR > TD24, MTSR <= MTT, TMRad >= 24h', () => {
    const result = determineCriticalityClass(100, 200, 150, 250, 48);
    expect(result.criticalityClass).toBe(2);
  });

  it('returns class 3 when TD24 < MTSR, MTSR <= MTT, TMRad < 24h', () => {
    const result = determineCriticalityClass(100, 200, 150, 250, 12);
    expect(result.criticalityClass).toBe(3);
  });

  it('returns class 4 when MTSR > MTT and TD24 >= MTT', () => {
    // RX19 example: MTSR=323, MTT=230, TD24=280
    const result = determineCriticalityClass(180, 323, 280, 230, null);
    expect(result.criticalityClass).toBe(4);
  });

  it('returns class 5 when MTSR > MTT and TD24 < MTT', () => {
    const result = determineCriticalityClass(100, 300, 150, 200, null);
    expect(result.criticalityClass).toBe(5);
  });

  // Null handling
  it('returns partial class 1 when TD24 and TMRad are null but MTSR <= MTT', () => {
    const result = determineCriticalityClass(100, 150, null, 200, null);
    expect(result.criticalityClass).toBe(1);
    expect(result.messageKey).toBe('classPartial1');
  });

  it('returns null class when TD24 is null and MTSR > MTT', () => {
    const result = determineCriticalityClass(100, 250, null, 200, null);
    expect(result.criticalityClass).toBeNull();
  });

  it('returns class 1/4/5 when TD24 set but TMRad null', () => {
    // MTSR <= MTT, MTSR <= TD24 => class 1 (no TMRad needed)
    const result = determineCriticalityClass(100, 150, 200, 250, null);
    expect(result.criticalityClass).toBe(1);
  });

  it('handles equality: MTSR == MTT goes to class 1', () => {
    const result = determineCriticalityClass(100, 200, 250, 200, 48);
    expect(result.criticalityClass).toBe(1);
  });

  it('handles equality: MTSR == TD24 goes to class 1', () => {
    const result = determineCriticalityClass(100, 200, 200, 250, 48);
    expect(result.criticalityClass).toBe(1);
  });
});
```

- [ ] **Step 6: Run tests — verify fail**

```bash
npx vitest run src/logic/criticalityRules.test.ts
```

- [ ] **Step 7: Implement criticalityRules.ts**

Create `src/logic/criticalityRules.ts`:

```typescript
import type { CriticalityClass } from '../types/thermal.types';

// Message keys — resolved to display strings by the UI layer via STRINGS[messageKey]
export type CriticalityMessageKey =
  | 'class1Label' | 'class2Label' | 'class3Label' | 'class4Label' | 'class5Label'
  | 'classPartial1' | 'classTD24Required' | 'classTMRadRequired' | 'classUnknown';

export interface CriticalityResult {
  criticalityClass: CriticalityClass | null;
  messageKey: CriticalityMessageKey;
}

// Classes 1-5, Chapter 3.3.6, Stoessel p.68-71
export function determineCriticalityClass(
  TP: number,
  MTSR: number,
  TD24: number | null,
  MTT: number,
  TMRad: number | null
): CriticalityResult {
  // Case: TD24 unknown
  if (TD24 === null) {
    if (MTSR <= MTT) {
      return { criticalityClass: 1, messageKey: 'classPartial1' };
    }
    return { criticalityClass: null, messageKey: 'classTD24Required' };
  }

  // Case: MTSR > MTT
  if (MTSR > MTT) {
    if (TD24 >= MTT) {
      return { criticalityClass: 4, messageKey: 'class4Label' };
    }
    return { criticalityClass: 5, messageKey: 'class5Label' };
  }

  // Case: MTSR <= MTT
  if (MTSR <= TD24) {
    return { criticalityClass: 1, messageKey: 'class1Label' };
  }

  // MTSR > TD24 and MTSR <= MTT — need TMRad to distinguish class 2 vs 3
  if (TMRad === null) {
    return { criticalityClass: null, messageKey: 'classTMRadRequired' };
  }

  if (TMRad >= 24) {
    return { criticalityClass: 2, messageKey: 'class2Label' };
  }
  return { criticalityClass: 3, messageKey: 'class3Label' };
}
```

- [ ] **Step 8: Run tests — verify pass**

```bash
npx vitest run src/logic/criticalityRules.test.ts
```

- [ ] **Step 9: Write and run end-to-end RX19 test**

Add these imports at the TOP of `src/logic/stoesselCalculations.test.ts` (merge with existing):

```typescript
import { assessSeverity } from './severityProbability';
import { determineCriticalityClass } from './criticalityRules';
```

Then append this describe block at the bottom:

```typescript
describe('RX19 end-to-end example', () => {
  it('produces expected results for Amination RX19', () => {
    const deltaHr_kJ_kg = convertToKJPerKg(-175, 'kJ/mol', 382);
    expect(deltaHr_kJ_kg).toBeCloseTo(-458.1, 1);

    const deltaTad = calculateDeltaTad(deltaHr_kJ_kg, 100, 3.2);
    expect(deltaTad).toBeCloseTo(143.2, 0);

    const severity = assessSeverity(deltaTad);
    expect(severity).toBe('medium');

    const MTSR = calculateMTSR(180, deltaTad);
    expect(MTSR).toBeCloseTo(323.2, 0);

    const { criticalityClass } = determineCriticalityClass(180, MTSR, 280, 230, null);
    expect(criticalityClass).toBe(4); // MTSR > MTT, TD24 >= MTT
  });
});
```

- [ ] **Step 10: Run all tests**

```bash
npx vitest run
```

Expected: All tests PASS.

- [ ] **Step 11: Commit**

```bash
git add src/logic/
git commit -m "feat: implement severity, probability, criticality rules with TDD"
```

---

## Task 5: Zustand Store

**Files:**
- Create: `src/store/useThermalStore.ts`

- [ ] **Step 1: Implement the store**

Create `src/store/useThermalStore.ts`:

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ProcessData, MainReaction, SecondaryReaction,
  TMRadData, ExpertData, CalculatedResults,
} from '../types/thermal.types';
import {
  convertToKJPerKg, calculateDeltaTad, calculateMTSR,
  estimateTMRad, estimateTD24,
} from '../logic/stoesselCalculations';
import { assessSeverity, assessProbability } from '../logic/severityProbability';
import { determineCriticalityClass } from '../logic/criticalityRules';

interface ThermalStore {
  // Data slices
  processData: ProcessData;
  mainReaction: MainReaction;
  secondaryReaction: SecondaryReaction;
  tmradData: TMRadData;
  expertData: ExpertData;

  // UI state
  currentStep: number;
  isExpertMode: boolean;

  // Actions
  setProcessData: (data: Partial<ProcessData>) => void;
  setMainReaction: (data: Partial<MainReaction>) => void;
  setSecondaryReaction: (data: Partial<SecondaryReaction>) => void;
  setTMRadData: (data: Partial<TMRadData>) => void;
  setExpertData: (data: Partial<ExpertData>) => void;
  setCurrentStep: (step: number) => void;
  setExpertMode: (enabled: boolean) => void;
  loadExample: () => void;
  reset: () => void;

  // Derived
  getCalculatedResults: () => CalculatedResults | null;
}

const initialProcessData: ProcessData = {
  TP: null, reactorType: '', operatingMode: '',
  Cp: null, mass: null, MTT: null,
};

const initialMainReaction: MainReaction = {
  deltaHr: null, deltaHrUnit: 'kJ/kg', molarMass: null, accumulation: null,
};

const initialSecondaryReaction: SecondaryReaction = { deltaHd: null, TD24: null };
const initialTMRadData: TMRadData = { TMRad: null };
const initialExpertData: ExpertData = { Ea: null, q0: null, T_onset: null };

export const useThermalStore = create<ThermalStore>()(
  persist(
    (set, get) => ({
      processData: { ...initialProcessData },
      mainReaction: { ...initialMainReaction },
      secondaryReaction: { ...initialSecondaryReaction },
      tmradData: { ...initialTMRadData },
      expertData: { ...initialExpertData },
      currentStep: 1,
      isExpertMode: false,

      setProcessData: (data) =>
        set((s) => ({ processData: { ...s.processData, ...data } })),
      setMainReaction: (data) =>
        set((s) => ({ mainReaction: { ...s.mainReaction, ...data } })),
      setSecondaryReaction: (data) =>
        set((s) => ({ secondaryReaction: { ...s.secondaryReaction, ...data } })),
      setTMRadData: (data) =>
        set((s) => ({ tmradData: { ...s.tmradData, ...data } })),
      setExpertData: (data) =>
        set((s) => ({ expertData: { ...s.expertData, ...data } })),
      setCurrentStep: (step) => set({ currentStep: step }),
      setExpertMode: (enabled) => set({ isExpertMode: enabled }),

      loadExample: () => set({
        processData: {
          TP: 180, reactorType: 'batch', operatingMode: 'isothermal',
          Cp: 3.2, mass: 768, MTT: 230,
        },
        mainReaction: {
          deltaHr: -175, deltaHrUnit: 'kJ/mol', molarMass: 382, accumulation: 100,
        },
        secondaryReaction: { deltaHd: 840, TD24: 280 },
        tmradData: { TMRad: null },
        expertData: { Ea: null, q0: null, T_onset: null },
        currentStep: 6,
      }),

      reset: () => set({
        processData: { ...initialProcessData },
        mainReaction: { ...initialMainReaction },
        secondaryReaction: { ...initialSecondaryReaction },
        tmradData: { ...initialTMRadData },
        expertData: { ...initialExpertData },
        currentStep: 1,
        isExpertMode: false,
      }),

      getCalculatedResults: () => {
        const { processData, mainReaction, secondaryReaction, tmradData, expertData } = get();
        const { TP, Cp, MTT } = processData;
        const { deltaHr, deltaHrUnit, molarMass, accumulation } = mainReaction;

        if (TP === null || Cp === null || MTT === null ||
            deltaHr === null || accumulation === null) {
          return null;
        }

        try {
          const deltaHr_kJ_kg = convertToKJPerKg(deltaHr, deltaHrUnit, molarMass);
          const deltaTad = calculateDeltaTad(deltaHr_kJ_kg, accumulation, Cp);
          const MTSR = calculateMTSR(TP, deltaTad);
          const severity = assessSeverity(deltaTad);

          // Expert estimates
          let TMRad_estimated: number | null = null;
          let TD24_estimated: number | null = null;

          if (expertData.Ea !== null && expertData.q0 !== null && expertData.T_onset !== null) {
            TMRad_estimated = estimateTMRad(Cp, expertData.T_onset + 273.15, expertData.Ea, expertData.q0);
          }
          if (expertData.T_onset !== null) {
            TD24_estimated = estimateTD24(expertData.T_onset);
          }

          // Effective values (direct input takes priority)
          const TMRad_effective = tmradData.TMRad ?? TMRad_estimated;
          const TD24_effective = secondaryReaction.TD24 ?? TD24_estimated;

          const probability = TMRad_effective !== null
            ? assessProbability(TMRad_effective) : null;

          const { criticalityClass, messageKey: criticalityMessageKey } =
            determineCriticalityClass(TP, MTSR, TD24_effective, MTT, TMRad_effective);

          return {
            deltaHr_kJ_kg, deltaTad, MTSR, severity, probability,
            criticalityClass, criticalityMessageKey,
            TMRad_estimated, TD24_estimated,
            TMRad_effective, TD24_effective,
          };
        } catch {
          return null;
        }
      },
    }),
    { name: 'thermal-assessment' }
  )
);
```

- [ ] **Step 2: Verify build compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/store/
git commit -m "feat: implement Zustand store with persistence and derived calculations"
```

---

## Task 6: UI Components

**Files:**
- Create: `src/components/ui/InputField.tsx`, `src/components/ui/InfoTooltip.tsx`, `src/components/ui/ExportButton.tsx`

- [ ] **Step 1: Create InputField**

Create `src/components/ui/InputField.tsx`:

```typescript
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
```

- [ ] **Step 2: Create InfoTooltip**

Create `src/components/ui/InfoTooltip.tsx`:

```typescript
import { useState } from 'react';

interface InfoTooltipProps {
  text: string;
}

export function InfoTooltip({ text }: InfoTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        className="w-4 h-4 rounded-full bg-[#3b82f6] text-white text-xs
          flex items-center justify-center cursor-help hover:bg-[#2563eb]
          focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:ring-offset-1"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        onKeyDown={(e) => { if (e.key === 'Escape') setIsVisible(false); }}
        aria-label="Information"
      >
        ?
      </button>
      {isVisible && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2
          w-64 p-2 bg-[#1e293b] text-white text-xs rounded-md shadow-lg"
          role="tooltip"
        >
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2
            border-4 border-transparent border-t-[#1e293b]" />
        </div>
      )}
    </span>
  );
}
```

- [ ] **Step 3: Create ExportButton (placeholder — PDF logic in Task 11)**

Create `src/components/ui/ExportButton.tsx`:

```typescript
import { useState } from 'react';
import { STRINGS } from '../../constants/strings.fr';

interface ExportButtonProps {
  onExport: () => Promise<void>;
}

export function ExportButton({ onExport }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      await onExport();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors de l\'export');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="px-6 py-2 bg-[#1e40af] text-white rounded-md font-medium text-sm
          hover:bg-[#1e3a8a] disabled:opacity-50 disabled:cursor-not-allowed
          flex items-center gap-2"
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {STRINGS.btnExportPDF}
      </button>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/
git commit -m "feat: add InputField, InfoTooltip, ExportButton UI components"
```

---

## Task 7: Result Display Components

**Files:**
- Create: `src/components/results/CriticalityBadge.tsx`, `src/components/results/SeverityDisplay.tsx`, `src/components/results/ProbabilityDisplay.tsx`, `src/components/results/Recommendations.tsx`

- [ ] **Step 1: Create CriticalityBadge**

Create `src/components/results/CriticalityBadge.tsx`:

```typescript
import { CRITICALITY_COLORS } from '../../constants/stoessel.constants';
import { STRINGS } from '../../constants/strings.fr';
import type { CriticalityClass } from '../../types/thermal.types';

interface CriticalityBadgeProps {
  criticalityClass: CriticalityClass | null;
  messageKey?: string | null;
  size?: 'small' | 'large';
}

const CLASS_LABELS: Record<number, string> = {
  1: STRINGS.class1Label,
  2: STRINGS.class2Label,
  3: STRINGS.class3Label,
  4: STRINGS.class4Label,
  5: STRINGS.class5Label,
};

export function CriticalityBadge({ criticalityClass, messageKey, size = 'small' }: CriticalityBadgeProps) {
  const resolvedMessage = messageKey
    ? (STRINGS as Record<string, string>)[messageKey] ?? messageKey
    : null;

  if (criticalityClass === null) {
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full bg-gray-200 text-gray-700
        ${size === 'large' ? 'text-lg font-bold px-6 py-2' : 'text-sm'}`}>
        {resolvedMessage || STRINGS.classUnknown}
      </span>
    );
  }

  const color = CRITICALITY_COLORS[criticalityClass];
  const label = CLASS_LABELS[criticalityClass];

  return (
    <span
      className={`inline-flex items-center rounded-full text-white font-semibold
        ${size === 'large' ? 'text-lg px-6 py-2' : 'text-sm px-3 py-1'}`}
      style={{ backgroundColor: color }}
    >
      {label}
    </span>
  );
}
```

- [ ] **Step 2: Create SeverityDisplay**

Create `src/components/results/SeverityDisplay.tsx`:

```typescript
import { STRINGS } from '../../constants/strings.fr';
import type { SeverityLevel } from '../../types/thermal.types';

interface SeverityDisplayProps {
  severity: SeverityLevel;
  deltaTad: number;
}

const SEVERITY_CONFIG: Record<SeverityLevel, { label: string; color: string; width: string }> = {
  negligible: { label: STRINGS.severityNegligible, color: '#16a34a', width: '25%' },
  medium: { label: STRINGS.severityMedium, color: '#f59e0b', width: '50%' },
  critical: { label: STRINGS.severityCritical, color: '#ea580c', width: '75%' },
  catastrophic: { label: STRINGS.severityCatastrophic, color: '#dc2626', width: '100%' },
};

export function SeverityDisplay({ severity, deltaTad }: SeverityDisplayProps) {
  const config = SEVERITY_CONFIG[severity];

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium text-[#1e293b]">Severite</span>
        <span
          className="px-2 py-0.5 rounded-full text-white text-xs font-semibold"
          style={{ backgroundColor: config.color }}
        >
          {config.label}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className="h-2 rounded-full" style={{ width: config.width, backgroundColor: config.color }} />
      </div>
      <p className="text-xs text-[#64748b] mt-1">
        Delta Tad = {deltaTad.toFixed(1)} K
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Create ProbabilityDisplay**

Create `src/components/results/ProbabilityDisplay.tsx`:

```typescript
import { STRINGS } from '../../constants/strings.fr';
import type { ProbabilityLevel } from '../../types/thermal.types';

interface ProbabilityDisplayProps {
  probability: ProbabilityLevel;
  TMRad: number;
}

const PROBABILITY_CONFIG: Record<ProbabilityLevel, { label: string; color: string; width: string }> = {
  frequent: { label: STRINGS.probabilityFrequent, color: '#dc2626', width: '100%' },
  probable: { label: STRINGS.probabilityProbable, color: '#ea580c', width: '83%' },
  occasional: { label: STRINGS.probabilityOccasional, color: '#f59e0b', width: '66%' },
  seldom: { label: STRINGS.probabilitySeldom, color: '#84cc16', width: '50%' },
  remote: { label: STRINGS.probabilityRemote, color: '#16a34a', width: '33%' },
  almost_impossible: { label: STRINGS.probabilityAlmostImpossible, color: '#0d9488', width: '16%' },
};

export function ProbabilityDisplay({ probability, TMRad }: ProbabilityDisplayProps) {
  const config = PROBABILITY_CONFIG[probability];

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium text-[#1e293b]">Probabilite</span>
        <span
          className="px-2 py-0.5 rounded-full text-white text-xs font-semibold"
          style={{ backgroundColor: config.color }}
        >
          {config.label}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className="h-2 rounded-full" style={{ width: config.width, backgroundColor: config.color }} />
      </div>
      <p className="text-xs text-[#64748b] mt-1">
        TMRad = {TMRad.toFixed(1)} h
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Create Recommendations**

Create `src/components/results/Recommendations.tsx`:

```typescript
import { STRINGS } from '../../constants/strings.fr';
import { CRITICALITY_COLORS } from '../../constants/stoessel.constants';
import type { CriticalityClass } from '../../types/thermal.types';

interface RecommendationsProps {
  criticalityClass: CriticalityClass;
}

const RECOMMENDATIONS: Record<number, string> = {
  1: STRINGS.recommendation1,
  2: STRINGS.recommendation2,
  3: STRINGS.recommendation3,
  4: STRINGS.recommendation4,
  5: STRINGS.recommendation5,
};

export function Recommendations({ criticalityClass }: RecommendationsProps) {
  const text = RECOMMENDATIONS[criticalityClass];
  const isWarning = criticalityClass >= 3;
  const color = CRITICALITY_COLORS[criticalityClass];

  return (
    <div
      className="p-4 rounded-lg border-l-4"
      style={{ borderColor: color, backgroundColor: `${color}10` }}
    >
      <div className="flex items-start gap-2">
        {isWarning && <span className="text-lg">&#9888;</span>}
        <div>
          <h4 className="font-semibold text-[#1e293b] text-sm mb-1">Recommandations</h4>
          <p className="text-sm text-[#1e293b]">{text}</p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/results/
git commit -m "feat: add CriticalityBadge, SeverityDisplay, ProbabilityDisplay, Recommendations"
```

---

## Task 8: Wizard Container and Step Indicator

**Files:**
- Create: `src/components/wizard/WizardContainer.tsx`, `src/components/wizard/StepIndicator.tsx`

- [ ] **Step 1: Create StepIndicator**

Create `src/components/wizard/StepIndicator.tsx`:

```typescript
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
      return true; // Steps 3-6 are always complete (optional fields)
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
    // Allow navigating back or to completed steps
    if (stepIndex <= currentIdx || isStepComplete(step - 1, store)) {
      setCurrentStep(step);
    }
  };

  return (
    <div>
      {/* Progress bar */}
      <div className="h-1 bg-[#e5e7eb]">
        <div
          className="h-1 bg-gradient-to-r from-[#3b82f6] to-[#1e40af] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>
      {/* Breadcrumb */}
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
```

- [ ] **Step 2: Create WizardContainer**

Create `src/components/wizard/WizardContainer.tsx`:

```typescript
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
      {/* Header */}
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

      {/* Step content */}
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

        {/* Navigation buttons */}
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/wizard/WizardContainer.tsx src/components/wizard/StepIndicator.tsx
git commit -m "feat: add WizardContainer and StepIndicator with breadcrumb navigation"
```

---

## Task 9: Wizard Steps 1-5

**Files:**
- Create: `src/components/wizard/steps/Step1_ProcessData.tsx` through `Step5_ExpertMode.tsx`

- [ ] **Step 1: Create Step1_ProcessData**

Create `src/components/wizard/steps/Step1_ProcessData.tsx`:

```typescript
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
```

Note: Add `import type { ProcessData } from '../../../types/thermal.types';` at the top.

- [ ] **Step 2: Create Step2_MainReaction**

Create `src/components/wizard/steps/Step2_MainReaction.tsx`:

```typescript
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

      {/* Live preview of calculated values */}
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
```

- [ ] **Step 3: Create Step3_SecondaryReaction**

Create `src/components/wizard/steps/Step3_SecondaryReaction.tsx`:

```typescript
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
```

- [ ] **Step 4: Create Step4_TMRad**

Create `src/components/wizard/steps/Step4_TMRad.tsx`:

```typescript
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
```

- [ ] **Step 5: Create Step5_ExpertMode**

Create `src/components/wizard/steps/Step5_ExpertMode.tsx`:

```typescript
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

      {/* Estimated values preview */}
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
```

- [ ] **Step 6: Commit**

```bash
git add src/components/wizard/steps/Step1_ProcessData.tsx src/components/wizard/steps/Step2_MainReaction.tsx src/components/wizard/steps/Step3_SecondaryReaction.tsx src/components/wizard/steps/Step4_TMRad.tsx src/components/wizard/steps/Step5_ExpertMode.tsx
git commit -m "feat: add wizard steps 1-5 (ProcessData, MainReaction, SecondaryReaction, TMRad, ExpertMode)"
```

---

## Task 10: Thermal Diagram (Thermometer)

**Files:**
- Create: `src/components/charts/ThermalDiagram.tsx`

- [ ] **Step 1: Create ThermalDiagram as SVG component**

Create `src/components/charts/ThermalDiagram.tsx`:

```typescript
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
  // Determine temperature range for scaling
  const temps = [TP, MTSR, MTT, ...(TD24 !== null ? [TD24] : [])];
  const minT = Math.min(...temps) - 30;
  const maxT = Math.max(...temps) + 30;

  // SVG dimensions
  const width = 350;
  const height = 400;
  const barX = 80;
  const barWidth = 40;
  const barTop = 40;
  const barBottom = height - 40;
  const barHeight = barBottom - barTop;

  // Scale temperature to Y position (higher temp = higher on diagram)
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
      {/* Thermometer bar with gradient */}
      <defs>
        <linearGradient id="thermoGrad" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="40%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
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
      <defs>
        <marker id="arrowhead" markerWidth={8} markerHeight={6} refX={4} refY={3} orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#7c3aed" />
        </marker>
      </defs>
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
```

- [ ] **Step 2: Verify rendering in App**

Temporarily add to App.tsx to verify:

```typescript
import { ThermalDiagram } from './components/charts/ThermalDiagram';

// In the JSX:
<ThermalDiagram TP={180} MTSR={323} TD24={280} MTT={230} deltaTad={143} criticalityClass={4} />
```

Run `npm run dev` and check the diagram renders correctly.

- [ ] **Step 3: Remove test code from App.tsx and commit**

```bash
git add src/components/charts/
git commit -m "feat: add SVG thermometer thermal diagram component"
```

---

## Task 11: Step 6 Results Page

**Files:**
- Create: `src/components/wizard/steps/Step6_Results.tsx`

- [ ] **Step 1: Create Step6_Results**

Create `src/components/wizard/steps/Step6_Results.tsx`:

```typescript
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
  const { processData, setCurrentStep, reset, loadExample } = store;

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
      <h2 className="text-lg font-bold text-[#1e293b] mb-4">{STRINGS.step6Title}</h2>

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
```

Note: `generatePDF` will be created in Task 12. For now, create a stub:

Create `src/logic/pdfExport.ts`:

```typescript
export async function generatePDF(_store: unknown): Promise<void> {
  // TODO: implement in Task 12
  console.log('PDF export not yet implemented');
}
```

- [ ] **Step 2: Wire up App.tsx**

Replace `src/App.tsx`:

```typescript
import { WizardContainer } from './components/wizard/WizardContainer';

function App() {
  return <WizardContainer />;
}

export default App;
```

- [ ] **Step 3: Verify full wizard flow**

```bash
npm run dev
```

Test: load example, navigate through steps, verify Step 6 shows results with diagram.

- [ ] **Step 4: Commit**

```bash
git add src/components/wizard/steps/Step6_Results.tsx src/logic/pdfExport.ts src/App.tsx
git commit -m "feat: add Step6_Results page with diagram, summary, and recommendations"
```

---

## Task 12: PDF Export

**Files:**
- Modify: `src/logic/pdfExport.ts`

- [ ] **Step 1: Implement PDF generation**

Replace `src/logic/pdfExport.ts`:

```typescript
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { STRINGS } from '../constants/strings.fr';
import type { CalculatedResults } from '../types/thermal.types';

interface StoreSnapshot {
  processData: { TP: number | null; reactorType: string; operatingMode: string; Cp: number | null; mass: number | null; MTT: number | null };
  mainReaction: { deltaHr: number | null; deltaHrUnit: string; molarMass: number | null; accumulation: number | null };
  secondaryReaction: { deltaHd: number | null; TD24: number | null };
  tmradData: { TMRad: number | null };
  expertData: { Ea: number | null; q0: number | null; T_onset: number | null };
  getCalculatedResults: () => CalculatedResults | null;
}

export async function generatePDF(store: StoreSnapshot): Promise<void> {
  const results = store.getCalculatedResults();
  if (!results) throw new Error('Resultats non disponibles');

  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let y = margin;

  const addLine = (text: string, fontSize = 10, bold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * fontSize * 0.4 + 2;
  };

  const addTableRow = (label: string, value: string) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(label, margin, y);
    doc.text(value, margin + contentWidth / 2, y);
    y += 6;
  };

  // Page 1
  addLine(STRINGS.pdfTitle, 16, true);
  y += 2;
  addLine(`Date: ${new Date().toLocaleDateString('fr-FR')}  |  ID: ${Date.now()}`, 9);
  y += 6;

  addLine('Donnees d\'entree', 12, true);
  y += 2;
  addTableRow('Temperature procede (TP)', `${store.processData.TP} °C`);
  addTableRow('Type de reacteur', store.processData.reactorType);
  addTableRow('Mode operatoire', store.processData.operatingMode);
  addTableRow('Cp', `${store.processData.Cp} kJ/kg/K`);
  addTableRow('Masse reactionnelle', `${store.processData.mass} kg`);
  addTableRow('MTT', `${store.processData.MTT} °C`);
  addTableRow('Delta Hr', `${store.mainReaction.deltaHr} ${store.mainReaction.deltaHrUnit}`);
  if (store.mainReaction.molarMass !== null) {
    addTableRow('Masse molaire', `${store.mainReaction.molarMass} g/mol`);
  }
  addTableRow('Accumulation', `${store.mainReaction.accumulation} %`);
  if (store.secondaryReaction.deltaHd !== null) {
    addTableRow('Delta Hd', `${store.secondaryReaction.deltaHd} kJ/kg`);
  }
  if (store.secondaryReaction.TD24 !== null) {
    addTableRow('TD24 (mesure)', `${store.secondaryReaction.TD24} °C`);
  }
  if (store.tmradData.TMRad !== null) {
    addTableRow('TMRad (mesure)', `${store.tmradData.TMRad} h`);
  }

  y += 6;
  addLine('Resultats calcules', 12, true);
  y += 2;
  addTableRow('Delta Tad', `${results.deltaTad.toFixed(1)} K`);
  addTableRow('MTSR', `${results.MTSR.toFixed(1)} °C`);
  if (results.TD24_effective !== null) {
    addTableRow('TD24 effectif', `${results.TD24_effective.toFixed(1)} °C`);
  }
  if (results.TMRad_effective !== null) {
    addTableRow('TMRad effectif', `${results.TMRad_effective.toFixed(1)} h`);
  }

  y += 4;
  addTableRow('Severite', results.severity);
  if (results.probability) {
    addTableRow('Probabilite', results.probability);
  }

  // Page 2
  doc.addPage();
  y = margin;

  addLine('Classe de criticite', 12, true);
  y += 2;
  const classMessage = results.criticalityMessageKey
    ? (STRINGS as Record<string, string>)[results.criticalityMessageKey] ?? ''
    : '';
  addLine(
    results.criticalityClass !== null
      ? `Classe ${results.criticalityClass} — ${classMessage}`
      : classMessage || 'Indeterminee',
    11, true
  );
  y += 6;

  // Capture diagram
  const diagramEl = document.getElementById('thermal-diagram-export');
  if (diagramEl) {
    try {
      const canvas = await html2canvas(diagramEl, { backgroundColor: '#ffffff', scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = contentWidth * 0.7;
      const imgHeight = (canvas.height / canvas.width) * imgWidth;
      doc.addImage(imgData, 'PNG', margin + (contentWidth - imgWidth) / 2, y, imgWidth, imgHeight);
      y += imgHeight + 8;
    } catch {
      addLine('[Diagramme non disponible]', 10);
    }
  }

  addLine('Recommandations', 12, true);
  y += 2;
  if (results.criticalityClass !== null) {
    const recommendations: Record<number, string> = {
      1: STRINGS.recommendation1,
      2: STRINGS.recommendation2,
      3: STRINGS.recommendation3,
      4: STRINGS.recommendation4,
      5: STRINGS.recommendation5,
    };
    addLine(recommendations[results.criticalityClass], 10);
  }

  y += 8;
  addLine('Reference', 12, true);
  y += 2;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.text(doc.splitTextToSize(STRINGS.pdfReference, contentWidth), margin, y);

  doc.save(`evaluation-thermique-${Date.now()}.pdf`);
}
```

- [ ] **Step 2: Test PDF export**

```bash
npm run dev
```

Load example, navigate to Step 6, click "Exporter PDF". Verify a PDF downloads with 2 pages.

- [ ] **Step 3: Commit**

```bash
git add src/logic/pdfExport.ts
git commit -m "feat: implement PDF export with jsPDF and html2canvas"
```

---

## Task 13: Run All Tests and Build

**Files:** None new — verification only.

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```

Expected: All tests PASS.

- [ ] **Step 2: Run type check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Expected: Build succeeds, output in `dist/`.

- [ ] **Step 4: Fix any issues found, then commit**

```bash
git add -A
git commit -m "fix: resolve any build/test issues"
```

---

## Task 14: Documentation

**Files:**
- Create: `README.md`, `METHODOLOGY.md`

- [ ] **Step 1: Create README.md**

Create `README.md`:

```markdown
# Securite Thermique — Evaluation des risques (Stoessel)

Application web d'evaluation des risques thermiques de procedes chimiques, implementant la demarche systematique de Francis Stoessel.

## Installation

```bash
npm install
npm run dev
```

## Build production

```bash
npm run build
```

## Tests

```bash
npm test
```

## Modules

1. **Donnees du procede** — Saisie de TP, type reacteur, Cp, masse, MTT
2. **Reaction principale** — Delta Hr, accumulation, calcul Delta Tad et MTSR
3. **Reaction secondaire** — Delta Hd, TD24, comparaison MTSR vs TD24
4. **TMRad** — Saisie directe ou estimation (mode expert)
5. **Mode expert** — Estimation TMRad (ordre zero), TD24 (Van't Hoff)
6. **Resultats** — Classe de criticite, diagramme thermique, export PDF

## References

- Stoessel, F. (2008). *Thermal Safety of Chemical Processes: Risk Assessment and Process Design*. Wiley-VCH. ISBN: 978-3-527-31712-7.
- Chapitres 1-3, 6-7

## Limitations

- L'estimation TD24 par Van't Hoff utilise une approximation simplifiee (T_onset - 100 K)
- Le TMRad est une valeur globale, non evaluee specifiquement a la temperature MTSR
- L'application ne gere pas les systemes multi-reactions complexes
- Export PDF avec mise en page simplifiee (pas de tableaux formates)
```

- [ ] **Step 2: Create METHODOLOGY.md**

Create `METHODOLOGY.md`:

```markdown
# Methodologie — Demarche Stoessel

## Apercu

Cette application implemente la demarche d'evaluation des risques thermiques decrite par Francis Stoessel dans *Thermal Safety of Chemical Processes* (Wiley, 2008), principalement les chapitres 2 et 3.

## Scenario de panne de refroidissement

Le scenario central est la panne de refroidissement (cooling failure) en cours de reaction. L'application evalue les consequences en 6 questions :

1. **Quelle est la montee adiabatique ?** → Delta Tad = |Delta Hr| x Accumulation / Cp
2. **Quelle temperature maximale est atteinte ?** → MTSR = TP + Delta Tad
3. **Existe-t-il une reaction secondaire ?** → Comparaison MTSR vs TD24
4. **Le runaway secondaire est-il rapide ?** → TMRad a MTSR
5. **Quelle est la severite ?** → Table 3.1 (basee sur Delta Tad)
6. **Quelle est la probabilite ?** → Table 3.2 (basee sur TMRad)

## Classes de criticite (1-5)

| Classe | Condition | Interpretation |
|--------|-----------|----------------|
| 1 | MTSR <= MTT et MTSR <= TD24 | Pas de risque de runaway secondaire |
| 2 | MTSR > TD24, MTSR <= MTT, TMRad >= 24h | Decomposition possible mais lente |
| 3 | TD24 < MTSR <= MTT, TMRad < 24h | Risque serieux — mesures requises |
| 4 | MTSR > MTT, TD24 >= MTT | Depassement limites techniques |
| 5 | MTSR > MTT, TD24 < MTT | Risque maximal |

## Equations implementees

- Delta Tad = |Delta Hr (kJ/kg)| x Accumulation (%) / 100 / Cp (Eq. 3.1, p.62)
- MTSR = TP + Delta Tad (Eq. 3.2, p.63)
- TMRad = Cp x R x T^2 / (Ea x q0) — approximation ordre zero (Eq. 2.12, p.42)
- TD24 ~ T_onset - 100 K — approximation Van't Hoff (p.67)
- q(T) = q0 x exp[Ea/R x (1/T0 - 1/T)] — vitesse thermique (p.42)

## Reference

Stoessel, F. (2008). *Thermal Safety of Chemical Processes: Risk Assessment and Process Design*. Wiley-VCH. ISBN: 978-3-527-31712-7.
```

- [ ] **Step 3: Commit**

```bash
git add README.md METHODOLOGY.md
git commit -m "docs: add README and METHODOLOGY documentation"
```

---

## Task 15: Final Verification

- [ ] **Step 1: Full test suite**

```bash
npx vitest run
```

- [ ] **Step 2: Production build**

```bash
npm run build
```

- [ ] **Step 3: Manual smoke test**

```bash
npm run dev
```

Verify:
- Load example RX19 → Step 6 shows Delta Tad ≈ 143 K, MTSR ≈ 323°C, Class 4
- Navigate back and forth between steps — no data loss
- Toggle expert mode — Step 5 appears/disappears
- PDF export generates 2-page document
- Refresh page — data persists from localStorage

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: final verification — all tests pass, build succeeds"
```
