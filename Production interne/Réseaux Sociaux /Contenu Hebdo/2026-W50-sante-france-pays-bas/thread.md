# Thread X — Santé : France vs Pays-Bas, la dépense par habitant

Statut : brouillon à valider · 11 décembre 2026 · compte @emblezes
Visuels : `png/I1-DUEL.png` (post 1), `png/I2-GRILLE-100.png` (post 3), `png/I3-BARRES.png` (post 5)

---

**1/10** (visuel I1)
Santé : les Pays-Bas dépensent 6 296 € par habitant et par an. La France, 4 834 €.

Soit 1 462 € de plus par Néerlandais, +30 %.

Le pays qu'on cite en modèle de sobriété ne dépense pas moins que nous. Il dépense autrement. 🧵

**2/10**
Premier réflexe à avoir : regarder la richesse du pays.

Rapportée au PIB, la dépense de santé pèse 11,3 % en France et 10,1 % aux Pays-Bas. Les Néerlandais dépensent plus en euros, mais y consacrent une part plus faible de leur revenu.

**3/10** (visuel I2)
D'où vient l'écart ? Presque entièrement d'un seul poste : les soins de longue durée (grand âge, handicap).

1 845 € par habitant aux Pays-Bas, 756 € en France. Cela explique 74 % de l'écart total.

**4/10**
Hors soins de longue durée, l'écart tombe à 374 € par habitant, soit +9 %.

Prudence toutefois : la frontière entre « soin » et « aide sociale » à la dépendance n'est pas tracée de la même façon dans chaque pays.

**5/10** (visuel I3)
Sur trois postes, c'est la France qui dépense plus par habitant :

• hospitalisation complète : 1 218 € contre 922 €
• médicaments : 553 € contre 399 €
• administration du système : 246 € contre 192 €

**6/10**
L'hôpital d'abord. La France compte 5,3 lits pour 1 000 habitants, les Pays-Bas 2,2.

Les Néerlandais soignent beaucoup plus sans hospitaliser : 2 017 € par habitant en soins ambulatoires, contre 987 € en France.

**7/10**
L'administration ensuite. Gérer le système coûte 5,1 % de la dépense de santé en France, 3,1 % aux Pays-Bas.

Si la France était au ratio néerlandais, cela représenterait environ 98 € de moins par habitant et par an.

**8/10**
Qui paie ? Aux Pays-Bas, l'assurance de base est privée et obligatoire : en 2026, un adulte verse en moyenne 1 884 € de prime par an, avec une franchise de 385 €.

Le reste à charge direct atteint 746 € par habitant, contre 492 € en France.

**9/10**
Et les résultats ? Très proches.

Mortalité évitable : 183 décès pour 100 000 habitants aux Pays-Bas, 186 en France (moyenne UE : 238).
Espérance de vie : 83,0 ans en France, 81,9 ans aux Pays-Bas.

**10/10**
À retenir : les Pays-Bas ne dépensent pas moins, ils dépensent ailleurs. Moins de lits, moins de médicaments, moins de gestion ; plus de dépendance et de prévention (304 € par habitant contre 128 €).

Le modèle a ses limites : la dépense y a encore bondi de 6,1 % en 2025.

Source principale : Eurostat, comptes de la santé (SHA), données 2024.

---

## Sources et calculs

Toutes les données par habitant sont en euros courants, année 2024, extraites le 11/12/2026.

| Chiffre | France | Pays-Bas | Source |
|---|---|---|---|
| Dépense courante de santé par habitant | 4 833,59 € | 6 295,67 € | Eurostat `hlth_sha11_hf`, TOT_HF, EUR_HAB |
| Idem en standard de pouvoir d'achat | 4 491 SPA | 5 254 SPA | Eurostat `hlth_sha11_hf`, PPS_HAB |
| Dépense de santé en % du PIB | 11,33 % | 10,10 % | Eurostat `hlth_sha11_hf`, PC_GDP |
| Soins de longue durée (santé), HC.3 | 756,43 € | 1 844,89 € | Eurostat `hlth_sha11_hc` |
| Soins curatifs et de réadaptation en hospitalisation complète, HC.1.1+2.1 | 1 218,13 € | 921,89 € | Eurostat `hlth_sha11_hc` |
| Soins curatifs et de réadaptation ambulatoires, HC.1.3+2.3 | 986,59 € | 2 017,06 € | Eurostat `hlth_sha11_hc` |
| Produits pharmaceutiques et biens médicaux non durables, HC.5.1 | 553,46 € | 399,48 € | Eurostat `hlth_sha11_hc` |
| Gouvernance et administration du système, HC.7 | 245,79 € | 192,35 € | Eurostat `hlth_sha11_hc` (UE : 142,46 €) |
| Prévention, HC.6 | 127,91 € | 304,22 € | Eurostat `hlth_sha11_hc` |
| Reste à charge des ménages, HF.3 | 491,75 € | 746,21 € | Eurostat `hlth_sha11_hf` |
| Assurance privée obligatoire, HF.1.2.2 | 322,43 € | 3 187,32 € | Eurostat `hlth_sha11_hf` |
| Lits d'hôpital pour 100 000 habitants | 533,8 | 221,2 | Eurostat `hlth_rs_bds1`, 2024 |
| Mortalité évitable (prévention + traitement), taux standardisé pour 100 000, moins de 75 ans | 185,97 | 183,07 | Eurostat `hlth_cd_apr`, 2023 (UE : 237,66) |
| Espérance de vie à la naissance | 83,0 ans (provisoire) | 81,9 ans | Eurostat `demo_mlexpec`, 2024 |
| Prime nominale moyenne 2026 | n/a | 1 884 €/an | Rijksoverheid, « Premie zorgverzekering » |
| Franchise obligatoire (eigen risico) 2026 | n/a | 385 € | Rijksoverheid |
| Dépense de santé 2025 | n/a | 120,2 Md€, +6,1 % (provisoire) | CBS, « Spending on health care up by 6.1 percent in 2025 » |

Calculs :

- Écart par habitant : 6 295,67 − 4 833,59 = 1 462,08 €, soit +30,2 %.
- Part de l'écart due aux soins de longue durée : (1 844,89 − 756,43) / 1 462,08 = 1 088,46 / 1 462,08 = 74,4 %.
- Écart hors soins de longue durée : (6 295,67 − 1 844,89) − (4 833,59 − 756,43) = 4 450,78 − 4 077,16 = 373,62 €, soit +9,2 %.
- Poids de l'administration : 245,79 / 4 833,59 = 5,1 % ; 192,35 / 6 295,67 = 3,1 %.
- France au ratio néerlandais d'administration : 245,79 − 3,06 % × 4 833,59 = 245,79 − 147,68 = 98 €.
- Lits pour 1 000 habitants : 533,8 / 100 = 5,3 ; 221,2 / 100 = 2,2.

## Réserves de comparabilité

- **Soins de longue durée** : les comptes de la santé ne retiennent que la composante sanitaire de la dépendance (HC.3). La part « sociale » (hébergement, aide à la vie quotidienne) est classée différemment selon les pays, ce qui peut grossir l'écart.
- **Ambulatoire néerlandais** : les consultations de spécialistes à l'hôpital sont comptées en soins ambulatoires, d'où le montant élevé.
- **Rupture de série** aux Pays-Bas en 2021 dans `hlth_sha11_hf` : ne pas publier d'évolution sur dix ans sans cette mention.
- **Franchise néerlandaise 2027** : son montant fait l'objet de textes contradictoires, non cité.
- Chiffres OCDE (Health at a Glance 2025) non utilisés : pages inaccessibles lors de la recherche.
