import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Subtitles } from './Subtitles';
import { KenBurnsImage } from './KenBurnsImage';

type Beat = {
  startFrame: number;
  endFrame: number;
  clipPath?: string;     // vidéo (stock-video / kling)
  imagePath?: string;    // image (real-image)
  source?: string;       // 'stock-video' | 'kling' | 'real-image' | 'google-image' | 'google-image-cache'
};

type Word = {
  text: string;
  startFrame: number;
  endFrame: number;
};

const resolveAsset = (p: string): string => {
  if (!p) return '';
  if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('data:')) return p;
  return staticFile(p);
};

// Un beat est une image si `imagePath` est défini, peu importe son string source.
// Simplification v19 : on dispatchait par nom de source mais ça cassait avec
// les préfixes type "wiki-page", "rss-BFM Business", etc. Désormais on se
// base sur la présence de imagePath (fiable).

export const OvlaVideo: React.FC<{
  beats: Beat[];
  audioPath: string;
  words: Word[];
  musicPath?: string;
  musicVolume?: number;
  accent?: string;
  ctaStartFrame?: number;
  ctaDurationFrames?: number;
  showLogo?: boolean;
  theme?: string;        // 'ovla' (défaut) ou 'atlas'    // false : ni logo « Où Va l'Argent ? » ni € sur l'écran final
}> = ({
  beats,
  audioPath,
  words,
  musicPath,
  musicVolume = 0.08,
  accent = '#00d4ff',
  ctaStartFrame,
  ctaDurationFrames = 0,
  showLogo = true,
  theme = 'ovla',
}) => {
  // « atlas » : charte propre (papier crème, Lora, Inter Display) pour les vidéos hors marque OVLA
  const atlas = theme === 'atlas';
  const { width, height } = useVideoConfig();
  const hasCta = !!ctaStartFrame && ctaDurationFrames > 0;
  const subtitlesEndFrame = hasCta ? ctaStartFrame : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {beats.map((beat, i) => {
        const duration = Math.max(1, beat.endFrame - beat.startFrame);
        const asImage = !!beat.imagePath;

        return (
          <Sequence
            key={`beat-${i}`}
            from={beat.startFrame}
            durationInFrames={duration}
          >
            {asImage ? (
              <KenBurnsImage
                src={beat.imagePath!}
                durationInFrames={duration}
                variantIndex={i}
              />
            ) : beat.clipPath ? (
              <AbsoluteFill>
                <OffthreadVideo
                  src={resolveAsset(beat.clipPath)}
                  muted
                  style={{ width, height, objectFit: 'cover' }}
                />
              </AbsoluteFill>
            ) : null}
          </Sequence>
        );
      })}

      {audioPath ? <Audio src={resolveAsset(audioPath)} /> : null}
      {musicPath ? <Audio src={resolveAsset(musicPath)} volume={musicVolume} loop /> : null}

      <Subtitles words={words} endFrame={subtitlesEndFrame} theme={theme} />

      {/* Branding OVLA pendant la vidéo (avant CTA) — logo haut-gauche + footer bas-droite */}
      <Sequence from={0} durationInFrames={hasCta ? ctaStartFrame! : undefined}>
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {showLogo ? (
          <div
            style={{
              position: 'absolute',
              top: 60,
              left: 60,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontSize: 96,
                color: accent,
                lineHeight: 1,
                textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.6)',
              }}
            >
              €
            </div>
            <div
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: 'italic',
                fontSize: 42,
                color: '#ffffff',
                lineHeight: 1,
                textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.6)',
              }}
            >
              Où Va l'Argent ?
            </div>
          </div>
          ) : null}

          <div
            style={{
              position: 'absolute',
              bottom: 60,
              right: 60,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 4,
              lineHeight: 1.05,
            }}
          >
            <div
              style={{
                fontFamily: atlas ? "'Inter Display', 'Inter', sans-serif" : "'JetBrains Mono', monospace",
                fontSize: atlas ? 54 : 30,
                color: atlas ? '#ffffff' : accent,
                fontWeight: atlas ? 800 : 600,
                textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.6)',
              }}
            >
              @emblezes
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Écran final "Abonne-toi" */}
      {hasCta ? (
        <Sequence from={ctaStartFrame!} durationInFrames={ctaDurationFrames}>
          <AbsoluteFill
            style={{
              background:
                atlas ? '#f1eadb' : 'radial-gradient(ellipse at center, #142b48 0%, #0a1220 70%, #06080c 100%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 40,
              paddingLeft: 80,
              paddingRight: 80,
            }}
          >
            {showLogo ? (
            <div
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontSize: 260,
                color: accent,
                lineHeight: 1,
                textShadow: `0 0 60px ${accent}66`,
              }}
            >
              €
            </div>
            ) : null}
            <div
              style={{
                fontFamily: atlas ? "'Lora', serif" : "'Instrument Serif', serif",
                fontWeight: atlas ? 700 : 400,
                fontSize: 130,
                color: atlas ? '#1b1b18' : '#ffffff',
                lineHeight: 1,
                textAlign: 'center',
              }}
            >
              Abonne-toi.
            </div>
            <div
              style={{
                fontFamily: atlas ? "'Lora', serif" : "'Syne', sans-serif",
                fontStyle: atlas ? 'italic' : 'normal',
                fontSize: 42,
                color: atlas ? '#7a7262' : 'rgba(255,255,255,0.7)',
                letterSpacing: 2,
                textTransform: 'uppercase',
                textAlign: 'center',
              }}
            >
              Partage.
            </div>
            <div
              style={{
                marginTop: 40,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  fontFamily: atlas ? "'Inter Display', 'Inter', sans-serif" : "'JetBrains Mono', monospace",
                  fontSize: 64,
                  color: accent,
                  fontWeight: 600,
                  letterSpacing: 1,
                }}
              >
                @emblezes
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
