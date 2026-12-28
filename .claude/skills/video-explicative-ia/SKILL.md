---
name: video-explicative-ia
description: Produit une vidéo explicative verticale (1080×1920, 2 à 3 min) à partir d'une thèse ou d'un sujet — script long et argumenté, voix off clonée d'Emmanuel (HeyGen « Emmanuel V2 »), images générées par IA, infographies fixes intercalées dans une charte « atlas » hors marque (sans logo Où Va l'Argent), sous-titres karaoké, et texte d'accroche pour X. À utiliser pour « fais-moi une vidéo sur… », « vidéo explicative », « vidéo avec ma voix et des images IA », « comme la vidéo Guyane ». Ne pas utiliser pour un Reel court de 30 s (video-journalist), une personne réelle (video-photo-reel) ou l'animation d'une courbe (infographic-to-reel).
---

# video-explicative-ia

Vidéo verticale **1080×1920, 2 à 3 minutes**, qui déroule un raisonnement : voix off clonée, images IA, infographies fixes, sous-titres. Référence : `Production interne/Réseaux Sociaux /Articles/2026-12-26/guyane-dubai-de-demain/` (« La Guyane, Dubaï de demain ? »).

## Ce que veut Emmanuel (retours de la vidéo Guyane)

Ces points ont tous été corrigés après coup ; les respecter d'emblée.

- **Script explicatif, pas superficiel ni parcellaire.** Couvrir tout le sujet, expliquer les mécanismes, relier à l'enjeu d'aujourd'hui. Prendre la thèse au sens large (« Dubaï » = petit territoire très prospère, pas « pétrole »).
- **Sa voix : le clone HeyGen « Emmanuel V2 »**, pas le clone ElevenLabs « Emmanuel » (jugé peu naturel, sans dynamisme).
- **Un mix : vraies photos d'époque, graphiques, un peu d'IA** (retour de la vidéo Canada, décembre 2026). Pour un sujet historique ou une personne réelle, chercher d'abord des photos d'archives des personnes et des lieux ; l'IA ne sert qu'aux plans d'ambiance sans photo possible. Partir du sujet lui-même (pour un territoire : la carte d'abord).
- **Images variées** : pas dix plans de la même forêt ; changer de sujet, d'échelle et de lumière d'un plan à l'autre.
- **Infographies fixes** qui s'affichent, pas de cartons animés ni de titres de transition numérotés.
- **Charte propre à la vidéo**, pas celle d'Où Va l'Argent ; **sans logo** OVLA.
- **`@emblezes` bien visible** en bas à droite.
- **Clips vidéo IA : demander le budget avant**, c'est cher (voir plus bas). Par défaut, aucun.

## Étapes

### 1. Recherche et script
1. Lancer `search-specialist` (sources officielles récentes) puis `fact-checker` sur chaque chiffre, comme l'exige `CLAUDE.md`.
2. Écrire le script (380 à 460 mots pour 2 min 15 à 2 min 30) : accroche chiffrée, 4 à 6 parties, chute en une phrase. Phrases courtes, langage parlé.
3. **Écrire les nombres en toutes lettres** dans le texte envoyé à la voix (« soixante-trois milliards », « deux mille trente »).
4. Faire valider le script avant de générer quoi que ce soit.

### 2. Voix off (HeyGen)
- `mcp__HeyGen__list_voices` (`type: private`) pour retrouver l'identifiant de « Emmanuel V2 » ; ne jamais l'inventer.
- `mcp__HeyGen__create_speech_without_player` avec `language: "fr"`, `withTimestamps: true`, tout le script en un appel (moins de 5 000 caractères). **Un seul appel** : pas de seconde prise sans accord.
- La réponse dépasse la limite d'affichage et est enregistrée dans un fichier : la lire avec Python (`audio_url`, `duration`, `original_characters`).
- Télécharger le WAV, le convertir en `audio.mp3` (128 kb/s).
- Construire `words.json` (`[{text, start, end}]`) en regroupant `original_characters` entre deux espaces : on obtient exactement les mots du script, ponctuation collée. Ne pas utiliser `original_words`, qui coupe aux traits d'union.

### 3. Vraies photos (avant toute image IA)
- Lister les plans qui montrent une personne, un lieu ou un objet réel, et chercher une photo pour chacun.
- Depuis une session cloud : la recherche Flickr fonctionne (`https://www.flickr.com/search/?text=…`, fichiers `live.staticflickr.com/…_b.jpg`) et donne surtout des lieux ; Wikimedia répond souvent 429 (seules les vignettes de taille standard passent parfois) ; les moteurs d'images ne renvoient rien d'utile ; l'image d'un article de presse se lit dans sa balise `og:image`.
- **Chercher les photos soi-même, sans demander à Emmanuel de les fournir** (« c'est à toi d'aller chercher ces photos de façon autonome », 28/12/2026). Pour les archives de personnalités : pages HTML des catégories de Wikimedia Commons (`commons.wikimedia.org/wiki/Category:…`, l'API répond 429), API Europeana, Library of Congress.
- Cadrage vertical d'une photo horizontale : recadrage 4:5 net posé sur un fond flou tiré de la même photo (`boxblur`), plutôt qu'un agrandissement ×3.
- Ranger dans `photos/` avec un `CREDITS.txt` (auteur, source, lien). Signaler les photos de presse sous droits.

### 3 bis. Images IA (en complément)
Sur HeyGen : `mcp__HeyGen__create_image`, modèle `gpt-image-2.6`, `aspectRatio: "9:16"`, 1 crédit par image. **Annoncer le nombre d'images et le coût avant de générer.** Méthode ElevenLabs ci-dessous conservée pour mémoire.
- `mcp__ElevenLabs__creative_create_flow` une fois, puis `creative_generate_image` (`gpt-image-2.5-sunburst`, `aspect_ratio: "9:16"`) dans ce flow. Compter 95 à 190 crédits par image ; environ 45 images pour 2 min 20.
- Prompts : photographie réaliste, composition verticale, « no text, no logos, no watermark ». Pas de visage de personne réelle.
- Récupérer les fichiers avec `creative_get_flow_run_status` puis `curl` sur l'**URL signée complète** (sans le paramètre `response-content-disposition`, le serveur répond 403). Confier le téléchargement à un sous-agent : les réponses sont volumineuses.
- Agrandir en 1080×1920 (`ffmpeg -vf scale=1080:1920:flags=lanczos`) dans `images-ia/`, et noter la correspondance nom ↔ session dans `images-ia/generations-elevenlabs.txt`.
- Regarder une planche-contact avant de monter.

### 4. Infographies fixes (charte « atlas »)
Une infographie par chiffre ou par carte clé (15 à 20 pour 2 min 20), jamais pour annoncer une partie. Quand une série officielle existe (solde, dette, dépense sur plusieurs années), tracer un **vrai graphique** (barres ou courbe) plutôt qu'un carton de chiffre : modèle `infographies/make-graphiques-canada.js` du dossier Canada (2026-12-27).

| Élément | Valeur |
|---|---|
| Fond | papier crème `#f1eadb`, quadrillage fin à 120 px |
| Encre | `#1b1b18` ; texte secondaire `#7a7262` en italique |
| Accents | ocre `#b67a12`, vert forêt `#1f5c44`, vermillon `#d8452a` |
| Terres (cartes) | `#e3d9c4`, liseré `#b3a488` |
| Texte | Lora 700 (pas de capitales forcées) |
| Chiffres | Inter Display 900, interlettrage serré |
| Zone utile | y 200 à 1120 ; le dessous est réservé aux sous-titres |

- Modèle à copier : `infographies/make-animations.js` du dossier Guyane (une page HTML par scène, capturée avec Playwright ; cartes avec `world-atlas`, `topojson-client`, `d3-geo`). Ces dépendances ne sont pas dans le dépôt : `npm install world-atlas topojson-client d3-geo` dans un dossier temporaire, et lancer le script depuis ce dossier.
- Pièges des cartes : exclure l'Antarctique (id 010) et les Maldives (id 462), sinon tout le cadre se remplit ; isoler un territoire d'outre-mer comme polygone de la France (id 250).
- Extraire la **dernière image** de chaque scène en PNG, puis en faire un clip fixe de 8 s (`ffmpeg -loop 1 -framerate 30 -i x.png -t 8 …`). Un clip `.mp4` n'a pas le zoom lent appliqué aux images, donc rien n'est rogné.
- Vérifier sur planche-contact : aucun texte qui se chevauche, aucun mot coupé.

### 5. Plan de coupe et montage
`plan.json` dans le dossier de travail :

```json
{
  "slug": "mon-sujet",
  "accent": "#d8452a",
  "logo": false,
  "theme": "atlas",
  "digits": [["soixante-trois milliards", "63 milliards"]],
  "beats": [[0, "images-ia/a01.jpg"], [1.8, "infographies/s01.mp4"]]
}
```

- `beats` : `[début en secondes, chemin relatif]`. Caler chaque début sur le début d'un mot de `words.json` (moins 0,08 s). Un plan dure 1,5 à 4 s ; une infographie reste affichée tant que la voix parle de son chiffre.
- `digits` : remplace dans les sous-titres les nombres écrits en lettres par des chiffres.
- `logo: false` retire le logo OVLA ; `theme: "atlas"` passe les sous-titres en blanc (Inter Display), l'écran final en crème et `@emblezes` en grand.
- Si la voix change, recaler les plans par **indice de mot** entre l'ancien et le nouveau `words.json` (même nombre de mots).

```bash
cd Site
node scripts/video-from-audio.js "../Production interne/Réseaux Sociaux /Articles/<date>/<slug>"
```

Sortie : `Production interne/Réseaux Sociaux /Infographies/Insta & Autres/<slug>.mp4` (rendu d'environ 15 minutes ; le lancer en arrière-plan).

### 6. Contrôle et livraison
1. Version légère pour l'envoi : `ffmpeg -i <slug>.mp4 -c:v libx264 -crf 26 -maxrate 3000k -bufsize 6000k -c:a aac -b:a 128k -movflags +faststart <slug>-leger.mp4`.
2. Planche-contact de 24 images sur toute la durée ; vérifier sous-titres, absence de logo, infographies lisibles.
3. Envoyer la version légère, en précisant ce qui n'a pas été vérifié (la bande-son n'est pas écoutée).
4. Proposer le **texte d'accroche pour X** : trois variantes de moins de 280 caractères (chiffre choc, version courte, angle alternatif), terminées par 👇, avec les seuls chiffres de la vidéo.
5. Les `.mp4` sont exclus du dépôt ; versionner script, plan, images et générateur d'infographies.

## Clips vidéo IA (seulement sur accord)
Estimer d'abord (`estimate_only: true`) et annoncer le coût. Ordres de grandeur pour 5 s en 9:16 sur ElevenLabs : Kling 2.5 Turbo ≈ 2 100 crédits, Seedance 2.5 ≈ 14 000 crédits. Générer à partir des images existantes (`connect_from`), jamais sans réponse explicite.

## Coût indicatif (vidéo Guyane)
45 à 55 images ≈ 5 000 à 6 000 crédits ElevenLabs ; voix HeyGen : une synthèse de 2 min 16 ; aucun clip vidéo.
