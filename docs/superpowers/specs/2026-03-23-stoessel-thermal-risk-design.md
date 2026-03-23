# Design Spec: Application d'evaluation des risques thermiques (Stoessel)

**Date**: 2026-03-23
**Statut**: Approuve
**Reference**: Stoessel, F. (2008). *Thermal Safety of Chemical Processes*, Wiley-VCH.

---

## 1. Objectif

Application web SPA permettant a des ingenieurs process safety d'evaluer les risques thermiques d'un procede chimique selon la demarche systematique de Francis Stoessel. L'utilisateur saisit les donnees thermiques, l'application calcule les parametres cles (deltaTad, MTSR, TMRad, TD24), determine la severite, la probabilite et la classe de criticite (1-5), visualise un diagramme thermique et genere un rapport PDF.

---

## 2. Stack technique

| Composant | Choix |
|-----------|-------|
| Build | Vite |
| Framework | React 18 |
| Langage | TypeScript |
| Styling | Tailwind CSS 3 |
| State | Zustand + persist middleware (localStorage) |
| Graphiques | Recharts (composant custom thermometre) |
| Export PDF | jsPDF + html2canvas |
| Tests | Vitest |

---

## 3. Structure de fichiers

```
src/
├── components/
│   ├── wizard/
│   │   ├── WizardContainer.tsx
│   │   ├── StepIndicator.tsx
│   │   └── steps/
│   │       ├── Step1_ProcessData.tsx
│   │       ├── Step2_MainReaction.tsx
│   │       ├── Step3_SecondaryReaction.tsx
│   │       ├── Step4_TMRad.tsx
│   │       ├── Step5_ExpertMode.tsx
│   │       └── Step6_Results.tsx
│   ├── charts/
│   │   └── ThermalDiagram.tsx
│   ├── results/
│   │   ├── CriticalityBadge.tsx
│   │   ├── SeverityDisplay.tsx
│   │   ├── ProbabilityDisplay.tsx
│   │   └── Recommendations.tsx
│   └── ui/
│       ├── InfoTooltip.tsx
│       ├── InputField.tsx
│       └── ExportButton.tsx
├── logic/
│   ├── stoesselCalculations.ts
│   ├── stoesselCalculations.test.ts
│   ├── criticalityRules.ts
│   └── severityProbability.ts
├── store/
│   └── useThermalStore.ts
├── types/
│   └── thermal.types.ts
├── constants/
│   ├── stoessel.constants.ts
│   └── strings.fr.ts
├── App.tsx
└── main.tsx
```

---

## 4. Modele de donnees

### Types saisis par l'utilisateur

```typescript
interface ProcessData {
  TP: number;                    // Temperature procede (C)
  reactorType: 'batch' | 'semi-batch' | 'cstr' | 'tubular';
  operatingMode: 'isothermal' | 'polytropic' | 'isoperibolic' | 'adiabatic';
  Cp: number;                   // kJ/kg/K
  mass: number;                 // kg
  MTT: number;                  // C
}

interface MainReaction {
  deltaHr: number;              // valeur saisie
  deltaHrUnit: 'kJ/mol' | 'kJ/kg';
  molarMass: number | null;     // g/mol, requis si unite = kJ/mol
  accumulation: number;         // 0-100%
}

interface SecondaryReaction {
  deltaHd: number | null;       // kJ/kg
  TD24: number | null;          // C
}

interface TMRadData {
  TMRad: number | null;         // heures
}

interface ExpertData {
  Ea: number | null;            // kJ/mol
  q0: number | null;            // W/kg
  T_onset: number | null;       // C
}
```

### Types derives (jamais stockes)

```typescript
interface CalculatedResults {
  deltaHr_kJ_kg: number;
  deltaTad: number;             // K
  MTSR: number;                 // C
  severity: SeverityLevel;
  probability: ProbabilityLevel | null;
  criticalityClass: 1 | 2 | 3 | 4 | 5 | null;
  TMRad_estimated: number | null;
  TD24_estimated: number | null;
}

type SeverityLevel = 'negligible' | 'medium' | 'critical' | 'catastrophic';
type ProbabilityLevel = 'frequent' | 'probable' | 'occasional' | 'seldom' | 'remote' | 'almost_impossible';
```

### Store Zustand

- Slices: `processData`, `mainReaction`, `secondaryReaction`, `tmradData`, `expertData`
- `isExpertMode: boolean` — toggle simplifie/expert
- `currentStep: number` — etape active (1-6)
- Getter `getCalculatedResults()` — derive tout a partir des donnees saisies:
  - `TMRad_estimated`: calcule via `estimateTMRad(Cp, T_onset + 273.15, Ea, q0)` si Ea et q0 sont renseignes (mode expert). Note: conversion C → K avant appel.
  - `TD24_estimated`: calcule via `estimateTD24(T_onset)` si T_onset est renseigne (mode expert). T_onset en C, resultat en C.
  - TMRad effectif = `tmradData.TMRad ?? TMRad_estimated` (saisie directe prioritaire)
  - TD24 effectif = `secondaryReaction.TD24 ?? TD24_estimated` (saisie directe prioritaire)
- Middleware `persist` → localStorage cle `"thermal-assessment"`
- Actions: `loadExample()` (RX19), `reset()`
- Principe: les resultats calcules ne sont jamais stockes, toujours derives a la volee

---

## 5. Logique de calcul

### stoesselCalculations.ts

```
convertToKJPerKg(deltaHr, unit, molarMass)
  // Preserves sign (negative = exothermic)
  // molarMass MUST be in g/mol. Validation: reject molarMass < 1 or > 5000.
  si kJ/mol: (deltaHr * 1000) / molarMass   // kJ/mol → J/mol → J/g = kJ/kg
  si kJ/kg: deltaHr tel quel

calculateDeltaTad(deltaHr_kJ_kg, accumulation_pct, Cp)
  // Math.abs() applied here, not in convertToKJPerKg
  (Math.abs(deltaHr_kJ_kg) * accumulation / 100) / Cp

calculateMTSR(TP, deltaTad)
  TP + deltaTad

estimateTMRad(Cp, T_kelvin, Ea, q0)           // Module 5a
  (Cp * R * T^2) / (Ea * q0)  [R = 8.314e-3 kJ/mol/K]

estimateTD24(T_onset)                           // Module 5b — Van't Hoff
  // Approximation: TD24 ≈ T_onset - TD24_VANT_HOFF_OFFSET_K
  // TD24_VANT_HOFF_OFFSET_K = 100 (constante dans stoessel.constants.ts, cf. Stoessel p.67)
  // Si plusieurs points experimentaux disponibles, interpolation sur courbe TMRad(T)
  T_onset - TD24_VANT_HOFF_OFFSET_K

estimateHeatRateAtT(q0, Ea, T0_kelvin, T_kelvin)  // Module 5c
  q0 * exp[Ea/R * (1/T0 - 1/T)]

calculateTemperatureRise(q_T, Cp)              // Module 5c
  q_T / Cp
```

### severityProbability.ts

Severite (Table 3.1 Stoessel):
| deltaTad | Niveau |
|----------|--------|
| < 50 K | negligible |
| 50-200 K | medium |
| 200-400 K | critical |
| >= 400 K | catastrophic |

Probabilite (Table 3.2 Stoessel) — bornes strictement inferieures, coherent avec le code de reference:
| TMRad | Niveau | Code |
|-------|--------|------|
| < 1 h | frequent | `if (TMRad < 1)` |
| >= 1 et < 8 h | probable | `if (TMRad < 8)` |
| >= 8 et < 24 h | occasional | `if (TMRad < 24)` |
| >= 24 et < 50 h | seldom | `if (TMRad < 50)` |
| >= 50 et < 100 h | remote | `if (TMRad < 100)` |
| >= 100 h | almost_impossible | `return 'almost_impossible'` |

### criticalityRules.ts

Classes 1-5 (Chapitre 3.3.6 Stoessel). Toutes les comparaisons utilisent `<=` / `>=` (les egalites sont absorbees par la classe la plus conservative):

| Classe | Condition | Evaluation |
|--------|-----------|------------|
| 1 | MTSR <= MTT et MTSR <= TD24 | Sequentielle, testee en premier |
| 2 | MTSR > TD24 et MTSR <= MTT et TMRad >= 24h | |
| 3 | TD24 < MTSR et MTSR <= MTT et TMRad < 24h | |
| 4 | MTSR > MTT et TD24 >= MTT | |
| 5 | MTSR > MTT et TD24 < MTT | Testee en dernier (fallback si MTSR > MTT) |

Note sur les egalites: `MTSR == MTT` est absorbe par Class 1 (via `<=`). `MTSR == TD24` est absorbe par Class 1. Les egalites vont toujours vers la classe la plus conservative (numero le plus bas).

Note sur Class 5 vs prompt: le prompt definit Class 5 comme "MTSR > MTT et TD24 < MTSR". Notre table utilise "TD24 < MTT" car si MTSR > MTT et TD24 < MTT, alors TD24 < MTSR est automatiquement vrai. La condition "TD24 < MTT" est plus discriminante et separe correctement Class 4 (TD24 au-dessus de MTT) de Class 5 (TD24 en-dessous de MTT). Pour l'exemple RX19: MTSR=323 > MTT=230 et TD24=280 > MTT=230, donc **Class 4** (pas Class 5). Le prompt indique Class 5 mais cela semble etre une erreur dans l'exemple — la definition formelle des classes prime.

Gestion des valeurs nulles:
- Si TD24 = null et TMRad = null: seule la classe 1 partielle est evaluable (MTSR <= MTT → "risque de reaction secondaire non evalue, classe provisoire 1*"). Sinon classe indeterminee.
- Si TD24 != null et TMRad = null: classes 1/4/5 evaluables (ne dependent pas de TMRad). Classes 2/3 indeterminees → afficher "TMRad requis pour affiner la classe".
- Si TD24 = null et TMRad != null: classe indeterminee ("TD24 requis").

Priorite des sources TMRad: `tmradData.TMRad` (saisie directe) a priorite sur `TMRad_estimated` (calcul expert). Si les deux existent, la valeur saisie est utilisee. Idem pour TD24 vs TD24_estimated.

---

## 6. Interface utilisateur

### Layout global

Barre de progression compacte + breadcrumb:
- Header avec titre + compteur "Etape X/6" + toggle expert
- Barre de progression en pourcentage (gradient bleu)
- Fil d'Ariane cliquable pour navigation retour

### Theme

Light Clean:
- Fond: `#f0f2f5` (page), `white` (cartes)
- Header: `#1e40af` (bleu fonce)
- Accents: `#3b82f6` (bleu), `#ea580c` (orange MTSR), `#dc2626` (rouge danger)
- Texte: `#1e293b` (principal), `#64748b` (secondaire)
- Inputs: fond `#f8fafc`, bordure `#e2e8f0`

### Wizard — 6 etapes

| Etape | Composant | Champs | Obligatoire |
|-------|-----------|--------|-------------|
| 1 | Step1_ProcessData | TP, reacteur, mode, Cp (avec presets), masse, MTT | Oui |
| 2 | Step2_MainReaction | deltaHr, unite, masse molaire, accumulation | Oui |
| 3 | Step3_SecondaryReaction | deltaHd, TD24 | Non |
| 4 | Step4_TMRad | TMRad (saisie directe) | Non |
| 5 | Step5_ExpertMode | Ea, q0, T_onset | Non (visible si expert) |
| 6 | Step6_Results | Resume, diagramme, criticite, export | — |

- Etape 5 visible uniquement si `isExpertMode = true`, sinon sautee
- Boutons Precedent/Suivant, Suivant desactive si validation echoue
- Bouton "Charger exemple" en haut de l'etape 1

### Completude par etape

Predicat `isStepComplete(step)` utilise par le breadcrumb (coche verte si complete):
- Etape 1: `TP != null && Cp != null && mass != null && MTT != null && MTT > TP && reactorType != '' && operatingMode != ''` (reactorType et operatingMode initialises a '' dans le store, l'utilisateur doit selectionner une valeur)
- Etape 2: `deltaHr != null && accumulation != null && (deltaHrUnit === 'kJ/kg' || molarMass != null)`
- Etape 3: toujours complete (champs optionnels)
- Etape 4: toujours complete (champs optionnels)
- Etape 5: toujours complete (mode expert, champs optionnels)
- Etape 6: toujours complete (affichage resultats)

### Responsive

- Layout adapte desktop (>= 1024px) et tablette (>= 768px)
- Grille 2 colonnes sur desktop, 1 colonne sur tablette
- Breadcrumb tronque avec menu deroulant sur tablette si trop large
- Pas d'optimisation mobile requise

### Validation

- TP obligatoire, numerique
- MTT > TP (sinon erreur)
- Masse molaire requise si unite = kJ/mol
- Valeurs negatives interdites sauf deltaHr
- molarMass: rejeter < 1 ou > 5000 g/mol
- Messages d'erreur contextuels sous chaque champ

### Accessibilite

- Labels `<label htmlFor>` sur tous les inputs
- Contraste suffisant (ratio >= 4.5:1 pour le texte, >= 3:1 pour les elements UI)
- Badges de criticite avec texte, pas uniquement de la couleur
- Tooltips accessibles au clavier (focus + Escape)

### Composants UI

**InputField**: label + unite + tooltip + validation inline
**InfoTooltip**: signification physique + reference equation Stoessel
**CriticalityBadge**: badge colore (vert→rouge) selon classe, taille configurable
**SeverityDisplay / ProbabilityDisplay**: badge + barre de progression + interpretation
**ExportButton**: bouton avec etat loading/spinner

---

## 7. Diagramme thermique

Style thermometre vertical:
- Barre verticale avec gradient de couleur (bleu froid → rouge chaud)
- 4 marqueurs horizontaux: TP (bleu), TD24 (rouge), MTT (gris pointille), MTSR (orange)
- Fleche montante annotee deltaTad entre TP et MTSR (avec valeur en K)
- Labels a droite avec valeurs en C
- Legende complete
- Badge classe de criticite a cote
- Implementation via Recharts custom component ou SVG direct dans ThermalDiagram.tsx
- Rendu optimise pour export (div cache fond blanc pour html2canvas)

---

## 8. Export PDF

jsPDF + html2canvas, format A4 portrait, 2 pages:

**Page 1:**
1. Titre: "Evaluation des risques thermiques - Demarche Stoessel"
2. Date + identifiant (horodatage)
3. Tableau donnees d'entree
4. Tableau resultats calcules (deltaTad, MTSR, TD24, TMRad)
5. Severite + Probabilite avec niveaux

**Page 2:**
6. Classe de criticite (numero + interpretation)
7. Diagramme thermometre (capture html2canvas depuis div cache)
8. Recommandations
9. Reference: Stoessel, F. (2008)

---

## 9. Recommandations par classe

| Classe | Couleur | Recommandation |
|--------|---------|----------------|
| 1 | `#16a34a` vert | Procede sur. Surveillance standard. |
| 2 | `#84cc16` jaune-vert | Risque decomposition lente. Verifier TD24. Detection temperature. |
| 3 | `#f59e0b` orange | Mesures de maitrise requises: refroidissement redondant, alarme, procedure urgence. |
| 4 | `#ea580c` rouge-orange | Risque eleve. Reduire accumulation, modifier TP, ou decompression. |
| 5 | `#dc2626` rouge | Procede dangereux. Reconception obligatoire. |

---

## 10. Donnees exemple pre-chargees

Amination RX19 (Stoessel Ch. 3):
```json
{
  "nom": "Amination RX19 (Stoessel Ch. 3)",
  "reacteur": "batch",
  "TP": 180,
  "Cp": 3.2,
  "masse": 768,
  "deltaHr": -175,
  "deltaHrUnit": "kJ/mol",
  "molarMass": 382,
  "accumulation": 100,
  "deltaHd": 840,
  "TD24": 280,
  "MTT": 230
}
```

Resultats attendus:
- convertToKJPerKg(-175, 'kJ/mol', 382) = -175 * 1000 / 382 = -458.1 kJ/kg (signe preserve)
- calculateDeltaTad(-458.1, 100, 3.2) = Math.abs(-458.1) * 100/100 / 3.2 = 143.2 K
- severite: medium (50 <= 143.2 < 200)
- MTSR = 180 + 143.2 = 323.2 C
- Classe: MTSR (323) > MTT (230) et TD24 (280) >= MTT (230) → **Classe 4**
- Note: le prompt indique Classe 5 pour cet exemple, mais l'analyse formelle des conditions donne Classe 4 (TD24 > MTT). Notre implementation suit la definition formelle des classes, qui prime sur l'exemple.

---

## 11. Internationalisation

- Interface en francais par defaut
- Toutes les chaines UI centralisees dans `constants/strings.fr.ts`
- Structure prete pour ajouter `strings.en.ts` plus tard
- Les constantes scientifiques (noms de parametres, unites) restent dans `stoessel.constants.ts`

### Constantes dans stoessel.constants.ts (aucun magic number)

Toutes les valeurs numeriques de reference doivent etre dans ce fichier avec commentaire de page Stoessel:
- Seuils de severite: 50, 200, 400 K (Table 3.1, p.65)
- Seuils de probabilite: 1, 8, 24, 50, 100 h (Table 3.2, p.67)
- Constante R = 8.314e-3 kJ/mol/K
- Valeurs par defaut Cp: eau 4.2, liquides organiques 1.8, acides inorganiques 1.3, generalisee 2.0 kJ/kg/K
- Couleurs par classe de criticite
- TD24_VANT_HOFF_OFFSET_K = 100 (approximation Van't Hoff, p.67)

---

## 12. Tests

Vitest, fichier `stoesselCalculations.test.ts`:
- `convertToKJPerKg`: conversion kJ/mol → kJ/kg
- `calculateDeltaTad`: valeurs connues + accumulation 0%
- `calculateMTSR`: addition simple
- `assessSeverity`: chaque seuil
- `assessProbability`: chaque seuil
- `determineCriticalityClass`: chaque classe + cas null
- Test bout en bout exemple RX19: donnees → deltaTad 143 K → MTSR 323 C → classe 4 (MTSR > MTT et TD24 >= MTT)

---

## 13. Livrables

1. Application fonctionnelle (`npm run dev`)
2. Build production (`npm run build`)
3. `README.md`: installation, modules, references, limitations
4. `METHODOLOGY.md`: demarche Stoessel implementee
