# Charte OVLA v2 — bibliothèque de formats

Fichier maquette : `formats.html` (10 slides 1080×1080, exportables via Puppeteer)
Rendus : `png/` + planche de contact `png/PLANCHE-10-FORMATS.png`

## Principe directeur

**Cette charte fixe l'identité visuelle, pas le contenu.** Elle dit à quoi ressemble une
slide Où Va l'Argent (logo, couleurs, typographie, formats, graphiques, lisibilité). Elle
ne dit pas quoi écrire ni comment le formuler : c'est le travail de l'agent, une fois le
sujet donné.

**Le graphique n'est qu'un format parmi dix.** On choisit d'abord la forme qui sert le
mieux le fait ; le format « graphique » est retenu quand une évolution ou une comparaison
fine l'exige.

Ce qui est fixe (identité) :

1. **Le logo** (€ cyan 4,2 rem + « Où Va l'Argent ? » en Instrument Serif italique 2 rem) en haut à gauche.
2. **Le footer** : source à gauche, `@emblezes` (pseudo X/Twitter) à droite. Plus de `ouvalargent.com` ni de `@ouvalargentfr`.
3. **Le titre est centré.**
4. **Une source vérifiée** pour chaque chiffre affiché.
5. **Tout est lisible sans zoomer** (tailles plancher ci-dessous).
6. **Les graphiques suivent `GRAPHIQUES.md`** (20 types, tailles et positions des valeurs figées).

Tout le reste (fond, accent, composition, présence ou non d'un graphique) varie d'une
publication à l'autre.

## Contenu : libre mais épuré

Une fois le sujet donné, l'agent choisit librement l'angle et la formulation du titre ;
aucune formule n'est imposée. La slide reste **épurée** : un titre et le visuel. Un
sous-titre ou une note d'une ligne seulement si c'est indispensable, jamais de paragraphe
ni de chapô. Ton d'un média d'expertise, sérieux et sourcé, jamais celui d'un tract.
Référence : `serie-E-lisnard-10.html` (la série F, plus chargée en texte, a été écartée).

## Propreté : contrôle automatique avant livraison

Trois règles visuelles sont vérifiées par `Site/scripts/validate-charte-v2.js` : zéro
texte flottant dans la zone de dessin d'un graphique, valeurs du même côté d'une courbe,
aucun chevauchement de textes. Aucune infographie n'est livrée sans que ce script rende
« Tout est conforme ».

## Lisibilité

Une slide se lit à bout de bras, dans un fil, sans zoomer :

| Élément | Taille plancher |
|---------|-----------------|
| Titre | 5 rem |
| Tout autre texte de la slide | 2 rem |
| Labels et axes d'un graphique | 26-28 px |
| Source du footer | 1,22 rem (mention légale) |

Pas de nombre de lignes imposé : on ajuste la taille du titre et la longueur du texte
pour que tout respire, sans jamais passer sous ces planchers.

## Typographie

| Rôle | Police | Usage |
|------|--------|-------|
| Logo | **Instrument Serif** italique | signature de marque, jamais remplacée |
| Titres / textes géants | **Bricolage Grotesque** 700-800 | impact, lisibilité mobile |
| Corps, labels | **Inter** 500-700 | légendes, notes |
| Chiffres | **JetBrains Mono** 800 | tous les nombres, sans exception |

**Direction validée** (juillet 2026) : la typo de la slide 01 MANIFESTE fait référence.
Variantes écartées : voir `../tests-typo/png/PLANCHE-COMPARATIVE.png`
(A Instrument Serif, B Bricolage, C Playfair, D Anton, E Fraunces).

**Unités collées** : les nombres en mono laissent un espace trop large avant `%` ou `€`.
Toujours utiliser `<em class="pc">%</em>` ou `<em class="eu">€</em>`.

## Les 10 formats

| # | Format | Quand l'utiliser | Signature visuelle |
|---|--------|------------------|--------------------|
| 01 | **MANIFESTE** | un fait qui se suffit à lui-même | texte 7 rem, fond noir, barre rouge à gauche, aucun graphique |
| 02 | **MEGA-CHIFFRE** | un chiffre choc | chiffre 19 rem centré + unité, rien d'autre |
| 03 | **DUEL** | France contre un référent | deux colonnes, deux chiffres géants |
| 04 | **ISOTYPE** | des unités dénombrables (avions, hôpitaux, élus) | pictogrammes comptés, manquants en fantôme |
| 05 | **GRILLE 100** | une part d'un tout | 100 carrés dont N colorés + le chiffre en gros |
| 06 | **CHRONOLOGIE** | une dérive dans le temps | jalons datés, dernier jalon deux fois plus gros |
| 07 | **CLASSEMENT** | un rang international | barres + drapeaux, France en rouge |
| 08 | **GRAPHIQUE** | une évolution à deux séries | courbes + aire de l'écart remplie + labels de fin |
| 09 | **FLUX** | une répartition | barre empilée + liste des postes |
| 10 | **MOSAÏQUE EUROPE** | comparer la France à ses voisins | tuiles disposées géographiquement, France en tuile double |

## Ambiances de fond

- `deep` (défaut) : gradient bleu `#0a1220 → #142b48`, glow rouge haut-droite
- `ink` : quasi noir `#05080f → #0d1622`, pour les formats texte
- `gold-mood` / `cyan-mood` : change la couleur du glow selon le sujet

## Ce qui est interdit

- Réutiliser deux fois de suite le même format sur le fil.
- Un encart rectangulaire flottant **à l'intérieur** d'une zone graphique.
- Une phrase posée à l'intérieur de la zone de dessin d'un graphique (le texte se met autour : au-dessus, à côté ou en dessous).
- Un chiffre sans source.

## Inventer un 11e format

C'est encouragé. Un nouveau format est recevable s'il respecte les quatre règles non
négociables, s'il tient en 1080×1080, et si sa forme est dictée par la donnée
(une carte pour du géographique, un calendrier pour du saisonnier, un trombinoscope
pour des personnes, une balance pour un arbitrage budgétaire…).
Le rajouter ensuite dans `formats.html` et dans ce tableau.

## Export

```bash
cd "Site" && SEL=".slide" NODE_PATH="$PWD/node_modules" \
  node <script-puppeteer> "../Templates/Réseaux sociaux/charte-v2/formats.html" \
  "../Templates/Réseaux sociaux/charte-v2/png" 1
```

## Réserve sur les données des maquettes

Les chiffres des maquettes proviennent d'infographies OVLA déjà publiées
(OCDE Études économiques France 2026, Sénat PLF 2025, INSEE) sauf deux :
la répartition COFOG du format 09 et le comptage Canadair du format 04
(sources presse spécialisée et Wikipedia, à re-vérifier avant toute publication).
Le format 10 s'appuie sur Eurostat via Fipeco (dépenses publiques 2024).
