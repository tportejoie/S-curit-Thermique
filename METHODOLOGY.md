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
