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
  studyReference: '', TP: null, reactorType: '', operatingMode: '',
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
          studyReference: 'RX19 — Amination (Stoessel, Exemple 3.3)',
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
