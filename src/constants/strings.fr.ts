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
  fieldStudyReference: 'Reference de l\'etude',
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
