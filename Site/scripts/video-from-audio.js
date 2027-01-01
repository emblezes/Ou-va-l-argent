#!/usr/bin/env node
/**
 * Monte une vidéo 1080×1920 à partir d'une voix off déjà générée.
 *
 * Utile quand la voix ne vient pas du pipeline (voix standard ElevenLabs,
 * enregistrement maison…) : on fournit l'audio, le minutage mot par mot et un
 * plan de coupe, le script va chercher les plans sur Pexels puis appelle le
 * même assembleur Remotion que video-journalist.js.
 *
 * Usage :
 *   node scripts/video-from-audio.js <dossier-de-travail> [--fetch-only]
 *   (--fetch-only : télécharge les plans sans lancer le rendu, pour les vérifier)
 *
 * Le dossier doit contenir :
 *   audio.mp3    la voix off
 *   words.json   [{ text, start, end }] (secondes) — format Scribe d'ElevenLabs
 *   plan.json    { slug, accent, logo (false : sans logo OVLA), theme ('atlas' : charte hors marque), music (facultatif : mp3 du dossier), digits: [[mots écrits, chiffres]], beats: [[débutSec, requête Pexels | chemin d'image (png, jpg, webp) ou de clip (mp4) relatif au dossier | null pour prolonger le plan précédent]] }
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { assembleVideo } = require('./video-modules/video-assembler');

const BASE = path.join(__dirname, '..', '..');
const VIDEOS_OUTPUT_DIR = path.join(BASE, 'Production interne/Réseaux Sociaux /Infographies/Insta & Autres');
const MUSIC_DIR = path.join(__dirname, 'video-modules', 'assets', 'music');

const workDir = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(workDir, 'plan.json'))) {
  console.error('Usage : node scripts/video-from-audio.js <dossier avec audio.mp3, words.json, plan.json>');
  process.exit(1);
}

const norm = (s) => s.toLowerCase().replace(/[.,;:!?…]+$/, '');
const trailing = (s) => (s.match(/[.,;:!?…]+$/) || [''])[0];

// Recolle la ponctuation isolée (« ? », « : ») au mot précédent.
function mergeLonePunctuation(words) {
  const out = [];
  for (const w of words) {
    if (/^[?!:;]+$/.test(w.text) && out.length) {
      out[out.length - 1].text += ' ' + w.text;
      out[out.length - 1].end = w.end;
    } else {
      out.push({ ...w });
    }
  }
  return out;
}

// La voix lit « soixante-trois milliards » ; à l'écran on veut « 63 milliards ».
function spelledToDigits(words, rules) {
  const sorted = [...rules].sort((a, b) => b[0].split(' ').length - a[0].split(' ').length);
  const out = [];
  let i = 0;
  while (i < words.length) {
    let matched = false;
    for (const [spoken, shown] of sorted) {
      const seq = spoken.toLowerCase().split(' ');
      const slice = words.slice(i, i + seq.length);
      if (slice.length === seq.length && slice.every((w, k) => norm(w.text) === seq[k])) {
        const last = slice[slice.length - 1];
        const cap = /^[A-ZÀ-Ý]/.test(slice[0].text) && /^[a-zà-ÿ]/.test(shown);
        out.push({
          text: (cap ? shown[0].toUpperCase() + shown.slice(1) : shown) + trailing(last.text),
          start: slice[0].start,
          end: last.end,
        });
        i += seq.length;
        matched = true;
        break;
      }
    }
    if (!matched) out.push({ ...words[i++] });
  }
  return out;
}

async function pexelsSearch(query) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) throw new Error('PEXELS_API_KEY manquant');
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=15&orientation=portrait`;
  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) throw new Error(`Pexels ${res.status} pour « ${query} »`);
  return (await res.json()).videos || [];
}

// Meilleur fichier : vertical, le plus proche de 1080 de large sans descendre sous 720.
function pickFile(video) {
  const files = (video.video_files || []).filter((f) => f.width && f.height && f.height > f.width && f.width >= 720);
  files.sort((a, b) => Math.abs(a.width - 1080) - Math.abs(b.width - 1080));
  return files[0] || null;
}

async function fetchClip({ query, needSec, used, outPath }) {
  const videos = await pexelsSearch(query);
  const pick = videos.find((v) => !used.has(v.id) && v.duration >= needSec + 0.5 && pickFile(v));
  if (!pick) return null;
  used.add(pick.id);
  const raw = outPath.replace(/\.mp4$/, '.raw.mp4');
  const res = await fetch(pickFile(pick).link);
  if (!res.ok) return null;
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  // Normalise en 1080×1920 30 fps, coupé à la durée utile : rendu Remotion plus rapide.
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', raw, '-t', String(needSec + 0.5), '-an',
    '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', outPath,
  ]);
  fs.unlinkSync(raw);
  return { clipPath: outPath, pexelsUrl: pick.url, author: pick.user?.name || '' };
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(path.join(workDir, 'plan.json'), 'utf-8'));
  const rawWords = JSON.parse(fs.readFileSync(path.join(workDir, 'words.json'), 'utf-8'));
  const audioPath = path.join(workDir, 'audio.mp3');

  const words = spelledToDigits(mergeLonePunctuation(rawWords), plan.digits || []);
  const wordTimings = words.map((w) => ({ word: w.text, startSec: w.start, endSec: w.end }));
  const audioEnd = wordTimings[wordTimings.length - 1].endSec;

  const clipsDir = path.join(workDir, 'clips');
  fs.mkdirSync(clipsDir, { recursive: true });
  const used = new Set();
  const beats = [];
  const credits = [];
  for (let i = 0; i < plan.beats.length; i++) {
    const [startSec, query] = plan.beats[i];
    const endSec = i + 1 < plan.beats.length ? plan.beats[i + 1][0] : audioEnd;
    const outPath = path.join(clipsDir, `beat-${String(i).padStart(2, '0')}.mp4`);
    let clip = null;
    if (query && /\.(mp4|mov|webm)$/i.test(query)) {
      // clip déjà prêt (animation codée, vidéo IA…) : chemin relatif au dossier de travail
      const clipPath = path.join(workDir, query);
      const ok = fs.existsSync(clipPath);
      console.log(`  ${ok ? '✓' : '✗'} ${startSec.toFixed(1)}s  ${query}`);
      beats.push({ startSec, endSec, clipPath: ok ? clipPath : null, source: 'stock-video' });
      continue;
    }
    if (query && /\.(png|jpe?g|webp)$/i.test(query)) {
      // image fixe (générée par IA, carte…) : chemin relatif au dossier de travail
      const imagePath = path.join(workDir, query);
      const ok = fs.existsSync(imagePath);
      console.log(`  ${ok ? '✓' : '✗'} ${startSec.toFixed(1)}s  ${query}`);
      beats.push({ startSec, endSec, clipPath: null, imagePath: ok ? imagePath : null, source: 'real-image' });
      continue;
    }
    if (!query) {
      // requête vide dans plan.json : le plan précédent se prolonge
    } else if (fs.existsSync(outPath)) {
      clip = { clipPath: outPath };
    } else {
      try {
        clip = await fetchClip({ query, needSec: endSec - startSec, used, outPath });
      } catch (e) {
        console.error(`  ⚠ ${e.message}`);
      }
    }
    console.log(`  ${clip ? '✓' : '✗'} ${startSec.toFixed(1)}s  ${query}`);
    if (clip?.pexelsUrl) credits.push(`- ${startSec.toFixed(1)}s — ${query} — ${clip.pexelsUrl} (${clip.author})`);
    // Un plan introuvable est absorbé par le précédent (logique de l'assembleur).
    beats.push({ startSec, endSec, clipPath: clip?.clipPath || null, source: 'stock-video' });
  }
  if (credits.length) fs.writeFileSync(path.join(workDir, 'credits-pexels.md'), credits.join('\n') + '\n');

  if (process.argv.includes('--fetch-only')) return;

  const music = fs.existsSync(MUSIC_DIR)
    ? fs.readdirSync(MUSIC_DIR).filter((f) => /\.(mp3|m4a|wav|aac)$/i.test(f))[0]
    : null;

  fs.mkdirSync(VIDEOS_OUTPUT_DIR, { recursive: true });
  const outputPath = path.join(VIDEOS_OUTPUT_DIR, `${plan.slug}.mp4`);
  await assembleVideo({
    beats: beats.filter((b) => b.clipPath || b.imagePath),
    audioPath,
    wordTimings,
    outputPath,
    accent: plan.accent || '#ffd700',
    showLogo: plan.logo !== false,
    theme: plan.theme || 'ovla',
    // plan.music : morceau propre à la vidéo (chemin relatif au dossier), sinon la musique par défaut
    musicPath: plan.music ? path.join(workDir, plan.music) : music ? path.join(MUSIC_DIR, music) : null,
  });
  console.log(`\n✨ ${outputPath}`);
}

main().catch((e) => {
  console.error('💥', e.message);
  process.exit(1);
});
