# PROMPT — Application d'évaluation des risques thermiques (Stoessel)
## Pour Claude Code avec plugin Superpower

---

## CONTEXTE GÉNÉRAL

Tu vas développer une **application web complète** d'évaluation des risques thermiques de procédés chimiques, implémentant fidèlement la **démarche systématique décrite par Francis Stoessel** dans *Thermal Safety of Chemical Processes* (Wiley, 2008).

Cette application est destinée à des **ingénieurs process safety** et doit leur permettre de :

1. Saisir les données thermiques d'un procédé chimique
2. Construire le **scénario de panne de refroidissement** (cooling failure scenario)
3. Calculer les paramètres clés : ΔTad, MTSR, TMRad, TD24
4. Évaluer la **sévérité** et la **probabilité** selon les critères de Stoessel
5. Déterminer la **classe de criticité** (1 à 5)
6. Visualiser le **diagramme thermique** de synthèse
7. Générer un **rapport d'évaluation** exportable

---

## STACK TECHNIQUE

- **Framework** : React (Vite ou Create React App)
- **Langage** : TypeScript
- **Graphiques** : Recharts ou Chart.js
- **Styling** : Tailwind CSS
- **Export** : jsPDF ou similaire pour l'export PDF
- **Structure** : Single Page Application, navigation par onglets ou étapes (wizard)

---

## ARCHITECTURE FONCTIONNELLE

L'application est structurée en **modules séquentiels** correspondant à la démarche Stoessel :

### MODULE 1 — Données du procédé
Saisie des paramètres de base :
- **TP** : température de procédé (°C)
- **Type de réacteur** : batch / semi-batch / continu (CSTR / tubulaire)
- **Mode opératoire** : isotherme / polytropique / isopéribolique / adiabatique
- **Cp** (kJ/kg/K) avec valeurs par défaut indicatives :
  - Eau : 4,2 kJ/kg/K
  - Liquides organiques : 1,8 kJ/kg/K
  - Acides inorganiques : 1,3 kJ/kg/K
  - Valeur généralisée : 2,0 kJ/kg/K
- **Masse réactionnelle** (kg)
- **MTT** : Maximum Temperature for Technical reasons (°C) — température limite de l'équipement ou point d'ébullition du solvant à pression atmosphérique

---

### MODULE 2 — Réaction principale (Question 1 & 2 du scénario Stoessel)

Saisie des données énergétiques de la réaction souhaitée :

- **ΔHr** : enthalpie de réaction (kJ/mol ou kJ/kg) — signe négatif = exothermique
- **Accumulation** (%Acc) : fraction accumulée de réactif au moment de la panne (0–100%)
  - Pour réaction batch complète : 100%
  - Pour semi-batch : à calculer selon conversion
- **Calcul automatique de ΔTad** :

```
ΔTad = (|ΔHr| × %Acc/100) / Cp
```

- **Calcul automatique de MTSR** :

```
MTSR = TP + ΔTad
```

- **Affichage de la sévérité** selon Table 3.1 de Stoessel :

| Niveau sévérité | ΔTad (K) | Q' approximatif (kJ/kg) |
|-----------------|-----------|--------------------------|
| Négligeable / Low | < 50 | < 100 |
| Moyen / Medium | 50 – 200 | 100 – 400 |
| Critique / Critical | 200 – 400 | 400 – 800 |
| Catastrophique / High | > 400 | > 800 |

---

### MODULE 3 — Réaction secondaire / décomposition (Questions 3 & 4)

- **ΔHd** : énergie de décomposition (kJ/kg) — valeur positive
- **TD24** : température à laquelle TMRad = 24h (°C)
  - Saisie directe si connue (DSC, ARC)
  - Estimation par la règle de Van't Hoff (optionnel, voir Module 5)
- **Calcul et affichage** : Position de MTSR par rapport à TD24

Logique de comparaison :
```
Si MTSR < TD24 → réaction secondaire peu probable dans le temps imparti
Si MTSR > TD24 → risque de runaway secondaire élevé
```

---

### MODULE 4 — Calcul du TMRad et probabilité (Questions 5 & 6)

- **TMRad (h)** : Time to Maximum Rate under adiabatic conditions
  - Saisie directe si mesuré expérimentalement (ARC, Dewar)
  - Ou estimation via la formule d'ordre zéro (voir Module 5)
- **Évaluation de la probabilité** selon Table 3.2 de Stoessel :

| Niveau probabilité | TMRad (h) |
|---------------------|-----------|
| Fréquent / High | < 1 |
| Probable | 1 – 8 |
| Occasionnel / Medium | 8 – 24 |
| Rare / Low | 24 – 50 |
| Remote | 50 – 100 |
| Quasi-impossible | > 100 |

---

### MODULE 5 — Calculs avancés (optionnel / mode expert)

#### 5a. Estimation de TMRad par approximation d'ordre zéro

```
TMRad ≈ (Cp × R × T²) / (Ea × q₀)
```

Paramètres à saisir :
- **Ea** : énergie d'activation (kJ/mol)
- **q₀** : vitesse de production de chaleur à TP (W/kg)
- **R** : 8,314 J/mol/K (constante)

#### 5b. Estimation de TD24 par règle de Van't Hoff

```
TD24 ≈ T_onset - ΔT_correction
```

Ou par interpolation sur courbe TMRad(T) si plusieurs points expérimentaux disponibles.

#### 5c. Montée en température adiabatique dynamique

Calcul de la vitesse de montée en température :
```
dT/dt = q(T) / Cp
```

Avec `q(T) = q₀ × exp[Ea/R × (1/T₀ - 1/T)]`

---

### MODULE 6 — Détermination de la classe de criticité

Implémentation des **5 classes de criticité** de Stoessel (Chapitre 3.3.6) :

```
Position relative des 4 températures : TP < MTSR < TD24 < MTT
```

| Classe | Condition | Interprétation |
|--------|-----------|----------------|
| **1** | MTSR < MTT et MTSR < TD24 | Pas de risque de runaway secondaire — Sûr |
| **2** | MTSR > TD24 mais MTSR < MTT ; TMRad(MTSR) > 24h | Risque de décomposition possible mais lent |
| **3** | TD24 < MTSR < MTT ; TMRad(MTSR) < 24h | Risque sérieux — mesures requises |
| **4** | MTSR > MTT ; TD24 > MTT | Dépassement des limites techniques |
| **5** | MTSR > MTT ; TD24 < MTSR | Risque maximal — procédé dangereux |

L'application affiche :
- La classe sous forme de **badge coloré** (vert → rouge)
- Les **mesures recommandées** pour chaque classe
- Un **message d'interprétation** contextualisé

---

### MODULE 7 — Diagramme thermique de synthèse

Graphique de visualisation (obligatoire) :

**Axe vertical** : Température (°C), échelle continue
**Représentation** :
- Ligne horizontale : **TP** (bleu — température de procédé)
- Ligne horizontale : **MTSR** (orange — température max réaction principale)
- Ligne horizontale : **TD24** (rouge — seuil décomposition 24h)
- Ligne horizontale : **MTT** (gris pointillé — limite technique)
- Flèche montante ΔTad entre TP et MTSR
- Annotation de la classe de criticité
- Légende complète

Ce graphique doit être **exportable** (PNG ou inclus dans le PDF).

---

### MODULE 8 — Rapport d'évaluation

Export d'un **rapport structuré** en PDF ou HTML contenant :

1. Titre : "Évaluation des risques thermiques — Démarche Stoessel"
2. Date et identifiant de l'évaluation
3. **Données d'entrée** : tableau récapitulatif de tous les paramètres saisis
4. **Résultats calculés** :
   - ΔTad (K)
   - MTSR (°C)
   - TD24 (°C) — si renseigné
   - TMRad (h) — si renseigné
5. **Sévérité** : niveau avec justification
6. **Probabilité** : niveau avec justification
7. **Classe de criticité** : numéro + interprétation
8. **Diagramme thermique** intégré
9. **Recommandations** associées à la classe
10. **Référence** : Stoessel, F. — *Thermal Safety of Chemical Processes*, Wiley, 2008

---

## INTERFACE UTILISATEUR — EXIGENCES

### Navigation
- Wizard pas-à-pas avec barre de progression (Étapes 1 → 6)
- Possibilité de revenir aux étapes précédentes sans perte de données
- Indicateur visuel de complétude par module

### Validation des données
- Contrôles de cohérence :
  - TP < MTSR (sinon avertissement)
  - MTT > TP (sinon erreur)
  - Valeurs négatives non acceptées sauf ΔHr
- Messages d'erreur clairs et contextualisés

### Mode expert vs. simplifié
- **Mode simplifié** : saisie des données mesurées directement (ΔTad, MTSR, TD24, TMRad connus)
- **Mode expert** : calculs intermédiaires activés (Modules 5a/5b/5c)
- Toggle visible en haut de l'application

### Valeurs par défaut et aides
- Chaque champ dispose d'une **infobulle** (tooltip) expliquant la signification physique
- Références aux équations du livre Stoessel (numéros d'équation)
- Exemples pré-chargés (ex : amination RX19 du worked example 3.1 de Stoessel)

### Responsive
- Application utilisable sur desktop et tablette
- Pas d'optimisation mobile requise en priorité

---

## GESTION DE L'ÉTAT

Utiliser **useState / useReducer** ou un state manager léger (Zustand) pour :
- Persistance des données entre les étapes du wizard
- Calcul réactif : chaque modification d'un paramètre déclenche le recalcul de tous les résultats dépendants
- Sauvegarde locale (localStorage) pour ne pas perdre les données en cas de rechargement

---

## DONNÉES EXEMPLES À PRÉ-CHARGER

Implémenter un bouton "Charger exemple" utilisant le **worked example 3.1** de Stoessel (Amination RX19) :

```json
{
  "nom": "Amination RX19 (Stoessel Ch. 3)",
  "reacteur": "batch",
  "TP": 180,
  "Cp": 3.2,
  "masse": 768,
  "delta_Hr_kJ_mol": -175,
  "accumulation": 100,
  "delta_Hd_kJ_kg": 840,
  "TD24": 280,
  "MTT": 230
}
```

Résultats attendus :
- ΔTad ≈ 143 K (sévérité : Medium)
- MTSR ≈ 323 °C
- Classe de criticité : 5 (MTSR > MTT, TD24 < MTSR en température relative)

---

## STRUCTURE DE FICHIERS RECOMMANDÉE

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
│   ├── stoesselCalculations.ts   ← fonctions de calcul pures
│   ├── criticalityRules.ts       ← logique de classification
│   └── severityProbability.ts    ← tables de correspondance
├── types/
│   └── thermal.types.ts
├── constants/
│   └── stoessel.constants.ts     ← valeurs de référence Cp, seuils
└── App.tsx
```

---

## CALCULS — IMPLÉMENTATION RÉFÉRENCE

Implémenter ces fonctions dans `stoesselCalculations.ts` :

```typescript
// Calcul de la montée adiabatique
export function calculateDeltaTad(
  deltaHr_kJ_kg: number,
  accumulation_pct: number,
  Cp_kJ_kgK: number
): number {
  return (Math.abs(deltaHr_kJ_kg) * accumulation_pct / 100) / Cp_kJ_kgK;
}

// Calcul du MTSR
export function calculateMTSR(TP: number, deltaTad: number): number {
  return TP + deltaTad;
}

// Détermination de la sévérité (Table 3.1 Stoessel)
export function assessSeverity(deltaTad: number): SeverityLevel {
  if (deltaTad < 50) return 'negligible';
  if (deltaTad < 200) return 'medium';
  if (deltaTad < 400) return 'critical';
  return 'catastrophic';
}

// Détermination de la probabilité (Table 3.2 Stoessel)
export function assessProbability(TMRad_h: number): ProbabilityLevel {
  if (TMRad_h < 1) return 'frequent';
  if (TMRad_h < 8) return 'probable';
  if (TMRad_h < 24) return 'occasional';
  if (TMRad_h < 50) return 'seldom';
  if (TMRad_h < 100) return 'remote';
  return 'almost_impossible';
}

// Détermination de la classe de criticité (Classes 1-5 Stoessel)
export function determineCriticalityClass(
  TP: number,
  MTSR: number,
  TD24: number | null,
  MTT: number,
  TMRad_at_MTSR: number | null
): CriticalityClass {
  if (MTSR < TD24 && MTSR < MTT) return 1;
  if (MTSR > TD24 && MTSR < MTT && TMRad_at_MTSR > 24) return 2;
  if (TD24 < MTSR && MTSR < MTT && TMRad_at_MTSR < 24) return 3;
  if (MTSR > MTT && TD24 > MTT) return 4;
  return 5; // MTSR > MTT && TD24 < MTSR
}
```

---

## RECOMMANDATIONS PAR CLASSE DE CRITICITÉ

À afficher dans l'interface selon la classe déterminée :

| Classe | Recommandations |
|--------|----------------|
| 1 | Procédé sûr dans le scénario de panne de refroidissement. Surveillance standard. |
| 2 | Risque de décomposition secondaire lente. Vérifier TD24 expérimentalement. Prévoir détection température. |
| 3 | Mesures de maîtrise des risques requises : système de refroidissement redondant, alarme température, procédure d'urgence. |
| 4 | Procédé à risque élevé. Réduire l'accumulation (passage en semi-batch), modifier la température de procédé, ou installer un système de décompression. |
| 5 | Procédé dangereux en l'état. Reconception obligatoire : changer le mode de conduite, réduire drastiquement l'accumulation, ou reconsidérer la faisabilité. |

---

## CONTRAINTES DE QUALITÉ

- **Aucun magic number** : toutes les constantes (seuils de sévérité, durées de probabilité) sont dans `stoessel.constants.ts` avec commentaire de référence à la page du livre
- **Tests unitaires** des fonctions de calcul (`stoesselCalculations.test.ts`) — utiliser Vitest ou Jest
- **Accessibilité** : labels sur tous les inputs, contraste suffisant
- **Internationalisation** : interface en **français** par défaut, avec possibilité d'ajouter l'anglais
- **Code commenté** avec références aux équations et sections de Stoessel (ex: `// Eq. 3.5 — Stoessel p.64`)

---

## LIVRABLE ATTENDU

À la fin du développement :

1. Application fonctionnelle localement (`npm run dev`)
2. Build production (`npm run build`)
3. `README.md` documentant :
   - Installation
   - Description des modules
   - Références méthodologiques (Stoessel)
   - Limitations connues
4. Fichier `METHODOLOGY.md` expliquant la démarche Stoessel implémentée

---

## RÉFÉRENCE PRINCIPALE

> Stoessel, F. (2008). *Thermal Safety of Chemical Processes: Risk Assessment and Process Design*. Wiley-VCH. ISBN: 978-3-527-31712-7.

Chapitres de référence principaux :
- **Chapitre 1** : Introduction à l'analyse des risques (steps of risk analysis, p.8–16)
- **Chapitre 2** : Fondamentaux (ΔTad, TMRad, runaway, Semenov, p.31–58)
- **Chapitre 3** : Évaluation des risques thermiques — **démarche centrale de l'application** (p.59–80)
  - Table 3.1 : Sévérité (p.65)
  - Table 3.2 : Probabilité (p.67)
  - Classes de criticité 1–5 (p.68–71)
  - Procédure pratique (Figure 3.7, p.74)
- **Chapitre 6** : Réacteurs batch (p.119–146)
- **Chapitre 7** : Réacteurs semi-batch (p.147–178)

---

*Prompt rédigé par Jamaé — Usage interne — Claude Code + plugin Superpower*
