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
