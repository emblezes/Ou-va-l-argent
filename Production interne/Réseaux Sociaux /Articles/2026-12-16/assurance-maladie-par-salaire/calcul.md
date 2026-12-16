# Ce que chaque salaire verse à l'assurance maladie : note de calcul

Outil : modèle de calcul du simulateur salarié de l'Urssaf (`modele-social` 11.1.0, règles au 1er juillet 2026, SMIC mensuel 1 867,02 €), interrogé à partir du salaire net à payer avant impôt. Salarié non-cadre du secteur privé, temps plein.

| Net mensuel | Brut | Cotisation maladie employeur (13 %) | Allègements de cotisations | Maladie employeur après allègements | CSG affectée à la maladie | Total maladie | En % du net |
|---|---|---|---|---|---|---|---|
| 1 500 € | 1 923 € | 250 € | 711 € | 17 € | 81 € | 98 € | 6,6 % |
| 2 000 € | 2 554 € | 332 € | 442 € | 187 € | 108 € | 295 € | 14,7 % |
| 2 500 € | 3 186 € | 414 € | 284 € | 321 € | 134 € | 455 € | 18,2 % |
| 3 000 € | 3 818 € | 496 € | 190 € | 434 € | 160 € | 594 € | 19,8 % |
| 4 000 € | 5 074 € | 660 € | 112 € | 623 € | 213 € | 836 € | 20,9 % |
| 5 000 € | 6 320 € | 822 € | 0 € | 822 € | 265 € | 1 086 € | 21,7 % |

Ce qui vient de l'Urssaf : le brut correspondant à chaque net, la cotisation maladie de l'employeur, la CSG, le montant des allègements.

Ce qui est une convention de calcul Où Va l'Argent :
- les allègements généraux sont imputés à la maladie au prorata de son poids dans les cotisations allégées (13 / 39,73) ;
- la part de la CSG affectée à l'assurance maladie est de 4,25 points sur 9,2.

Sans imputer les allègements (barème brut), les totaux seraient : 331 €, 440 €, 548 €, 657 €, 872 €, 1 086 €.

Non compris : la mutuelle, le reste à charge, la contribution autonomie, les taxes affectées à l'assurance maladie (TVA, tabac, alcool).

---

## Projection : le même salaire avec les règles néerlandaises (M02)

Fichier : `infographie-modele-pays-bas-par-salaire.html/.png`

| Net mensuel | Brut | France (maladie + mutuelle) | Pays-Bas (règles 2026) | Écart mensuel |
|---|---|---|---|---|
| 1 500 € | 1 923 € | 190 € | 211 € | **+21 €** |
| 2 000 € | 2 554 € | 387 € | 260 € | **−127 €** |
| 2 500 € | 3 186 € | 547 € | 385 € | **−162 €** |
| 3 000 € | 3 818 € | 686 € | 456 € | **−230 €** |
| 4 000 € | 5 074 € | 928 € | 532 € | **−396 €** |
| 5 000 € | 6 320 € | 1 178 € | 609 € | **−569 €** |

**France** = cotisation maladie employeur après allègements + CSG affectée à la maladie (tableau ci-dessus) + 92 €/mois de complémentaire santé et reste à charge (DREES, moyenne par personne).

**Pays-Bas** = cotisation employeur Zvw 6,10 % du brut (plafond 79 409 €/an) + prime nominale 157 €/mois − zorgtoeslag (aide dégressive : 2 119 €/an moins 1,912 % de 29 736 € et 13,73 % du revenu au-delà, nulle au-dessus de 40 857 €) + franchise 385 €/an + complémentaire 33,90 €/mois.

**Limites** : projection mécanique (barème néerlandais 2026 appliqué au brut français, personne seule) ; hors dépendance et hors impôts affectés à la santé ; la répartition des allègements et de la CSG est une convention OVLA. À 1 500 € net, le modèle néerlandais coûte 21 € de plus : les allègements français exonèrent presque entièrement les bas salaires.
