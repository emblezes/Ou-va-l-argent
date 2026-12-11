# Thread X — Santé : France vs Pays-Bas, la dépense par habitant

Statut : fact-checké le 11 décembre 2026, à valider avant publication · compte @emblezes
Visuels : `png/I1-DUEL.png` (post 1), `png/I2-GRILLE-100.png` (post 3), `png/I3-BARRES.png` (post 5)

---

**1/10** (visuel I1)
Santé : les Pays-Bas dépensent 6 296 € par habitant et par an. La France, 4 834 €.

Soit 1 462 € de plus par Néerlandais, +30 % (euros courants, 2024).

Le pays souvent cité en modèle d'organisation ne dépense pas moins que nous par habitant. Il dépense autrement. 🧵

**2/10**
Deux correctifs à avoir en tête.

À prix comparables (parité de pouvoir d'achat), l'écart tombe à +17 %.

Et rapportée au PIB, la dépense de santé pèse 11,3 % en France contre 10,1 % aux Pays-Bas : le pays est plus riche.

**3/10** (visuel I2)
D'où vient l'écart ? Aux trois quarts d'un seul poste : les soins de longue durée (grand âge, handicap).

1 845 € par habitant aux Pays-Bas, 756 € en France. Cela explique 74 % de l'écart total.

**4/10**
Hors soins de longue durée, l'écart tombe à 374 € par habitant, soit +9 %.

Ce n'est pas un effet de périmètre : en ajoutant l'aide sociale à la dépendance, comptée à part, l'écart se creuse encore (2 623 € contre 1 033 €).

**5/10** (visuel I3)
Sur plusieurs grands postes, c'est la France qui dépense plus par habitant :

• hospitalisation complète : 1 218 € contre 922 €
• médicaments de ville : 553 € contre 399 €
• administration et gestion : 246 € contre 192 €

**6/10**
L'hôpital d'abord. La France compte 5,3 lits pour 1 000 habitants, les Pays-Bas 2,2.

À l'inverse, les Pays-Bas dépensent deux fois plus en soins sans nuit à l'hôpital (consultations, spécialistes) : 2 017 € par habitant contre 987 €.

**7/10**
La gestion ensuite. Administrer le système et son financement (caisses, assureurs, complémentaires) absorbe 5,1 % de la dépense de santé en France, 3,1 % aux Pays-Bas.

La moyenne européenne est à 3,5 %.

**8/10**
Qui paie ? Pour les soins courants, l'assurance de base néerlandaise est privée et obligatoire : 1 884 € de prime moyenne par an en 2026, gratuite avant 18 ans, avec 385 € de franchise.

Reste à charge direct (2024) : 746 € par habitant, contre 492 € en France.

**9/10**
Et les résultats ? Proches sur la mortalité évitable avant 75 ans : 183 pour 100 000 aux Pays-Bas, 186 en France, pour une moyenne européenne de 238 (2023).

La France garde un an d'espérance de vie de plus : 83,0 ans contre 81,9 (2024).

**10/10**
À retenir : par habitant, les Pays-Bas ne dépensent pas moins, ils dépensent ailleurs. Moins pour les lits, les médicaments de ville et la gestion ; plus pour la dépendance et la prévention (304 € contre 128 €).

Source principale : Eurostat, comptes de la santé (SHA), données 2024.

---

## Sources et calculs

Toutes les données par habitant sont en euros courants, année 2024, extraites de l'API Eurostat le 11/12/2026 (mise à jour Eurostat du 04/11/2026).

| Chiffre | France | Pays-Bas | Source |
|---|---|---|---|
| Dépense courante de santé par habitant | 4 833,59 € | 6 295,67 € | Eurostat `hlth_sha11_hf`, TOT_HF, EUR_HAB |
| Idem en standard de pouvoir d'achat | 4 490,89 SPA | 5 253,83 SPA | Eurostat `hlth_sha11_hf`, PPS_HAB |
| Dépense de santé en % du PIB | 11,33 % | 10,10 % | Eurostat `hlth_sha11_hf`, PC_GDP |
| Soins de longue durée, composante santé, HC.3 | 756,43 € | 1 844,89 € | Eurostat `hlth_sha11_hc` |
| Soins de longue durée, composante sociale, HC.R.1 (hors dépense courante de santé) | 276,81 € | 777,89 € | Eurostat `hlth_sha11_hc` |
| Soins curatifs et de réadaptation en hospitalisation complète, HC.1.1+2.1 | 1 218,13 € | 921,89 € | Eurostat `hlth_sha11_hc` |
| Soins curatifs et de réadaptation ambulatoires, HC.1.3+2.3 | 986,59 € | 2 017,06 € | Eurostat `hlth_sha11_hc` |
| Produits pharmaceutiques et autres biens médicaux non durables, HC.5.1 | 553,46 € | 399,48 € | Eurostat `hlth_sha11_hc` |
| Gouvernance et administration du système et de son financement, HC.7 | 245,79 € | 192,35 € | Eurostat `hlth_sha11_hc` (UE : 142,46 € sur 4 074,88 €) |
| Prévention, HC.6 | 127,91 € | 304,22 € | Eurostat `hlth_sha11_hc` |
| Reste à charge des ménages, HF.3 | 491,75 € | 746,21 € | Eurostat `hlth_sha11_hf` |
| Assurance privée obligatoire, HF.1.2.2 | 322,43 € | 3 187,32 € | Eurostat `hlth_sha11_hf` |
| Lits d'hôpital pour 100 000 habitants | 533,8 | 221,2 | Eurostat `hlth_rs_bds1`, 2024 |
| Mortalité évitable (prévention + traitement), taux standardisé pour 100 000, moins de 75 ans | 185,97 | 183,07 | Eurostat `hlth_cd_apr`, 2023 (UE : 237,66) |
| Espérance de vie à la naissance | 83,0 ans (provisoire) | 81,9 ans | Eurostat `demo_mlexpec`, 2024 |
| Prime moyenne payée à l'assureur, 2026 | n/a | 1 884 €/an | Rijksoverheid, « Premie zorgverzekering » |
| Franchise obligatoire (eigen risico), 2026 | n/a | 385 € | Rijksoverheid, même page |

Calculs :

- Écart par habitant : 6 295,67 − 4 833,59 = 1 462,08 €, soit +30,2 %.
- Écart en parité de pouvoir d'achat : 5 253,83 / 4 490,89 = +17,0 %.
- Part de l'écart due aux soins de longue durée : (1 844,89 − 756,43) / 1 462,08 = 1 088,46 / 1 462,08 = 74,4 %.
- Écart hors soins de longue durée : (6 295,67 − 1 844,89) − (4 833,59 − 756,43) = 4 450,78 − 4 077,16 = 373,62 €, soit +9,2 %.
- Dépendance, santé + social : 1 844,89 + 777,89 = 2 622,78 € ; 756,43 + 276,81 = 1 033,24 €.
- Poids de l'administration : 245,79 / 4 833,59 = 5,1 % ; 192,35 / 6 295,67 = 3,1 % ; UE 142,46 / 4 074,88 = 3,5 %.
- Soins ambulatoires : 2 017,06 / 986,59 = 2,04.
- Lits pour 1 000 habitants : 533,8 / 100 = 5,3 ; 221,2 / 100 = 2,2.

## Réserves de comparabilité

- **Soins de longue durée** : la frontière entre composante santé (HC.3) et composante sociale (HC.R.1) varie selon les pays ; la DREES juge ces comparaisons fragiles. L'écart existe dans les deux composantes.
- **Hospitalisation complète** : inclut la réadaptation. **Lits** : le total inclut psychiatrie, réadaptation et soins de longue durée à l'hôpital, plus nombreux côté français.
- **Ambulatoire néerlandais** : comprend les consultations de spécialistes à l'hôpital (1 111 € contre 415 €) ; laboratoires et imagerie y sont en grande partie classés, alors que la France les compte en services auxiliaires (267 € contre 63 €).
- **Médicaments de ville** : HC.5.1 couvre aussi les autres biens médicaux non durables et ne mesure pas les volumes consommés. Autres postes où la France dépense plus, non cités : services auxiliaires, soins curatifs à domicile, dispositifs médicaux.
- **Administration** : l'écart vient de l'administration du financement (229 € contre 135 €) ; sur la gouvernance seule, les Pays-Bas dépensent plus (58 € contre 17 €).
- **Assurance néerlandaise** : les soins de longue durée relèvent d'un régime public distinct (Wlz) ; la prime est complétée par une cotisation proportionnelle au revenu.
- **Mortalité évitable** : totaux proches, mais écarts par sexe (hommes 254 en France contre 211 ; femmes 125 contre 156).
- **Non vérifié, donc non affirmé** : inclusion de la franchise néerlandaise dans HF.3, montant de la franchise 2027, chiffres OCDE Health at a Glance 2025 (pages inaccessibles).
