// Shorts / Reels SaxalWér (9:16). Graphismes seulement : cartes, tampon de
// verdict, calendrier, illustrations du kit, logo. Pas de sous-titres
// incrustés : ils seront ajoutés après la voix (ElevenLabs).
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { sans, serif } from './fonts';
import C from './theme';
import { SIGN_OFF, timeline } from './scenes';

const BEIGE = '#F7F0DE'; // fond « beige » du playbook
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const rise = (f, d = 0, n = 18) => spring({ frame: f - d, fps: 30, config: { damping: 200 }, durationInFrames: n });
const XF = 6;

const LogoMark = ({ dark }) => (
  <div style={{ position: 'absolute', left: 64, bottom: 64, display: 'flex', alignItems: 'center', gap: 12, opacity: 0.9 }}>
    <Img src={staticFile('kit/logo.png')} style={{ width: 54, height: 54, borderRadius: 27, background: dark ? BEIGE : 'transparent' }} />
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: dark ? BEIGE : C.deepGreen }}>SAXALWÉR</div>
  </div>
);

const Char = ({ src, f, h = 1000, style }) => {
  const a = rise(f, 4, 22);
  return <Img src={staticFile(src)} style={{ position: 'absolute', height: h, opacity: a, transform: `translateY(${(1 - a) * 60 + interpolate(f, [0, 200], [0, -14])}px)`, ...style }} />;
};

const Big = ({ children, f, d = 0, color = C.deepGreen, size = 104, style }) => {
  const a = rise(f, d, 16);
  return <div style={{ fontFamily: serif, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, opacity: a, transform: `translateY(${(1 - a) * 24}px)`, ...style }}>{children}</div>;
};

const Kicker = ({ children, color = C.terracotta }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 34, letterSpacing: 5, textTransform: 'uppercase', color }}>{children}</div>
);

const Question = ({ s, f }) => (
  <AbsoluteFill style={{ background: BEIGE }}>
    <Char src={s.character} f={f} h={s.text.length > 85 ? 700 : s.text.length > 60 ? 820 : 1050} style={{ right: -80, bottom: 0 }} />
    <div style={{ position: 'absolute', left: 72, right: 72, top: 230 }}>
      <Kicker>{s.kicker}</Kicker>
      <Big f={f} d={2} size={s.text.length > 85 ? 88 : 104} style={{ marginTop: 26 }}>{s.text}</Big>
    </div>
    <LogoMark />
  </AbsoluteFill>
);

const Pause = ({ s, f }) => {
  const dots = Math.min(3, Math.floor(f / 15) + 1);
  return (
    <AbsoluteFill style={{ background: BEIGE }}>
      <Char src={s.character} f={20} h={1150} style={{ left: '50%', marginLeft: -420, bottom: 0 }} />
      <div style={{ position: 'absolute', left: 72, right: 72, top: 240, textAlign: 'center' }}>
        <Big f={f} size={96}>{s.text}</Big>
        <div style={{ fontFamily: serif, fontSize: 160, color: C.terracotta, letterSpacing: 30, marginTop: 10 }}>{'•'.repeat(dots)}</div>
      </div>
    </AbsoluteFill>
  );
};

const Stamp = ({ s, f }) => {
  const isMyth = s.verdict === 'mythe';
  const col = isMyth ? C.terracotta : C.deepGreen;
  const a = spring({ frame: f - 3, fps: 30, config: { damping: 12, stiffness: 160 }, durationInFrames: 22 });
  return (
    <AbsoluteFill style={{ background: BEIGE, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ border: `14px solid ${col}`, borderRadius: 36, padding: '30px 70px', transform: `rotate(-8deg) scale(${interpolate(a, [0, 1], [2.2, 1])})`, opacity: Math.min(1, a * 2) }}>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 150, letterSpacing: 10, color: col }}>{s.label}</div>
      </div>
      <Big f={f} d={14} size={92} style={{ marginTop: 110, textAlign: 'center' }} color={col}>{s.text}</Big>
      <LogoMark />
    </AbsoluteFill>
  );
};

const Card = ({ s, f, dark = true }) => (
  <AbsoluteFill style={{ background: dark ? C.deepGreen : BEIGE, padding: '0 80px', justifyContent: 'center' }}>
    <Big f={f} color={dark ? BEIGE : C.deepGreen} size={s.text.length > 30 ? 92 : 110}>{s.text}</Big>
    {s.small ? <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 50, lineHeight: 1.3, color: dark ? C.gold : C.cocoa, marginTop: 44, opacity: rise(f, 12) }}>{s.small}</div> : null}
    {s.note ? <div style={{ position: 'absolute', left: 80, right: 80, bottom: 190, fontFamily: sans, fontSize: 28, color: 'rgba(247,240,222,0.75)', opacity: rise(f, 20) }}>{s.note}</div> : null}
    <LogoMark dark={dark} />
  </AbsoluteFill>
);

const Explain = ({ s, f }) => (
  <AbsoluteFill style={{ background: C.deepGreen, padding: '0 80px', justifyContent: 'center' }}>
    <div style={{ marginBottom: 40 }}><Kicker color={C.gold}>{s.kicker || 'La réponse'}</Kicker></div>
    <div style={{ fontFamily: sans, fontWeight: 500, fontSize: s.text.length > 170 ? 58 : 68, lineHeight: 1.3, color: BEIGE, opacity: rise(f, 2), transform: `translateY(${(1 - rise(f, 2)) * 24}px)` }}>{s.text}</div>
    <LogoMark dark />
  </AbsoluteFill>
);

const Rename = ({ s, f }) => {
  const strike = interpolate(f, [18, 32], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: BEIGE, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'relative', fontFamily: sans, fontWeight: 700, fontSize: 190, color: C.terracotta, opacity: rise(f) }}>
        {s.oldName}
        <div style={{ position: 'absolute', left: -20, top: '52%', height: 18, width: `${strike * 112}%`, background: C.terracotta, borderRadius: 9, transform: 'rotate(-6deg)' }} />
      </div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 230, color: C.deepGreen, marginTop: 40, opacity: rise(f, 36), transform: `scale(${0.8 + 0.2 * rise(f, 36)})` }}>{s.newName}</div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 46, color: C.cocoa, marginTop: 50, opacity: rise(f, 50) }}>{s.small}</div>
      <LogoMark />
    </AbsoluteFill>
  );
};

const Chips = ({ s, f }) => (
  <AbsoluteFill style={{ background: BEIGE, padding: '0 80px', justifyContent: 'center' }}>
    <Big f={f}>{s.text}</Big>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, marginTop: 70 }}>
      {s.chips.map((c, i) => {
        const a = rise(f, 14 + i * 14);
        return <div key={c} style={{ alignSelf: 'flex-start', fontFamily: sans, fontWeight: 600, fontSize: 56, color: BEIGE, background: [C.deepGreen, C.terracotta, C.cocoa][i % 3], borderRadius: 60, padding: '20px 46px', opacity: a, transform: `translateX(${(1 - a) * -40}px)` }}>{c}</div>;
      })}
    </div>
    <LogoMark />
  </AbsoluteFill>
);

// Calendrier illustratif (jours du cycle, pas des dates). Exemple d'un cycle
// court de 21 jours : règles J1 à J5, ovulation possible vers J7.
const Calendar = ({ s, f }) => {
  const cell = 128;
  const gap = 14;
  const days = Array.from({ length: 21 }, (_, i) => i + 1);
  const showOv = s.mode === 'cycle' || s.mode === 'meet';
  const showSperm = s.mode === 'sperm' || s.mode === 'meet';
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <AbsoluteFill style={{ background: BEIGE, alignItems: 'center' }}>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 170 }}>
        <Big f={f} size={82}>{s.text}</Big>
      </div>
      <div style={{ position: 'absolute', top: 640, display: 'grid', gridTemplateColumns: `repeat(7, ${cell}px)`, gap }}>
        {days.map((d) => {
          const regles = d <= 5;
          const ov = showOv && d === 7;
          const sperm = showSperm && d >= 5 && d <= 9;
          const a = rise(f, d * 0.8, 12);
          return (
            <div key={d} style={{ width: cell, height: cell, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 700, fontSize: 44, opacity: a,
              background: regles ? C.terracotta : ov ? C.deepGreen : sperm ? 'rgba(212,175,55,0.35)' : '#FFFFFF',
              color: regles || ov ? BEIGE : C.cocoa,
              boxShadow: ov && s.mode === 'meet' ? `0 0 ${20 + 30 * pulse}px rgba(212,175,55,0.9)` : '0 2px 6px rgba(74,47,39,0.08)',
              border: sperm && !ov && !regles ? `4px solid ${C.gold}` : 'none' }}>
              {d}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: 1140, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 22, fontFamily: sans, fontSize: 40, fontWeight: 600, color: C.cocoa }}>
        <Legend color={C.terracotta} text="Règles (jours 1 à 5)" />
        {showOv ? <Legend color={C.deepGreen} text="Ovulation possible (cycle court)" /> : null}
        {showSperm ? <Legend color={C.gold} text="Spermatozoïdes : jusqu’à 5 jours" /> : null}
      </div>
      <div style={{ position: 'absolute', bottom: 160, left: 80, right: 80, fontFamily: sans, fontSize: 28, color: C.muted }}>Exemple illustratif d’un cycle court de 21 jours.</div>
      <LogoMark />
    </AbsoluteFill>
  );
};
const Legend = ({ color, text }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
    <div style={{ width: 44, height: 44, borderRadius: 12, background: color }} />
    {text}
  </div>
);

const Cta = ({ s, f }) => (
  <AbsoluteFill style={{ background: BEIGE, alignItems: 'center' }}>
    <Char src="kit/trois_femmes.png" f={f} h={800} style={{ left: '50%', marginLeft: -330, bottom: 0 }} />
    <div style={{ position: 'absolute', top: 220, left: 80, right: 80, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: rise(f) }}>
        <Img src={staticFile('kit/logo.png')} style={{ width: 110, height: 110 }} />
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 46, letterSpacing: 8, color: C.deepGreen }}>SAXALWÉR</div>
      </div>
      <Big f={f} d={6} size={84} style={{ marginTop: 50 }}>{SIGN_OFF}</Big>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 42, color: BEIGE, background: C.terracotta, borderRadius: 50, padding: '16px 40px', marginTop: 40, opacity: rise(f, 14) }}>{s.text}</div>
      <div style={{ fontFamily: sans, fontSize: 28, color: C.muted, marginTop: 30, opacity: rise(f, 20) }}>Cette vidéo informe, elle ne remplace pas une consultation.</div>
    </div>
  </AbsoluteFill>
);

// Liste de signes ou de points (contenus santé repris de l'app).
const List = ({ s, f }) => (
  <AbsoluteFill style={{ background: s.light ? BEIGE : C.deepGreen, padding: '0 80px', justifyContent: 'center' }}>
    <Kicker color={s.light ? C.terracotta : C.gold}>{s.kicker}</Kicker>
    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 76, lineHeight: 1.05, color: s.light ? C.deepGreen : BEIGE, marginTop: 24, opacity: rise(f) }}>{s.text}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 56 }}>
      {s.items.map((it, i) => {
        const a = rise(f, 10 + i * 12);
        return (
          <div key={i} style={{ display: 'flex', gap: 24, alignItems: 'flex-start', opacity: a, transform: `translateX(${(1 - a) * -30}px)` }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: s.light ? C.terracotta : C.gold, marginTop: 20, flexShrink: 0 }} />
            <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 50, lineHeight: 1.25, color: s.light ? C.cocoa : BEIGE }}>{it}</div>
          </div>
        );
      })}
    </div>
    <LogoMark dark={!s.light} />
  </AbsoluteFill>
);

const VIEWS = { list: List,  question: Question, pause: Pause, stamp: Stamp, card: Card, explain: Explain, rename: Rename, chips: Chips, calendar: Calendar, cta: Cta };

export const Social = ({ video }) => {
  const frame = useCurrentFrame();
  const tl = timeline(video);
  const idx = Math.max(0, tl.scenes.findIndex((s) => frame >= s.from && frame < s.from + s.frames));
  let cur = tl.scenes[idx];
  let f = frame - cur.from;
  // Boucle : la dernière demi seconde reprend la carte d'ouverture.
  if (cur.type === 'loop') { cur = tl.scenes[cur.of]; f = 40; }
  const prev = idx > 0 && tl.scenes[idx].type !== 'loop' ? tl.scenes[idx - 1] : null;
  const fade = prev ? interpolate(frame - tl.scenes[idx].from, [0, XF], [0, 1], clamp) : 1;
  const Cur = VIEWS[cur.type];
  const Prev = prev && prev.type !== 'loop' ? VIEWS[prev.type] : null;
  return (
    <AbsoluteFill style={{ background: BEIGE }}>
      {Prev && fade < 1 ? <Prev s={prev} f={frame - prev.from} /> : null}
      <AbsoluteFill style={{ opacity: fade }}><Cur s={cur} f={f} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// Couverture (Reel / Short) : fond beige, titre en Cormorant Garamond, logo
// en bas à droite, toujours au même endroit.
export const Cover = ({ video }) => (
  <AbsoluteFill style={{ background: BEIGE }}>
    <Img src={staticFile(video.cover.character)} style={{ position: 'absolute', height: video.cover.title.length > 85 ? 680 : video.cover.title.length > 60 ? 780 : 1000, right: -60, bottom: 0 }} />
    <div style={{ position: 'absolute', left: 72, right: 72, top: 220 }}>
      <Kicker>{video.cover.kicker}</Kicker>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: video.cover.title.length > 85 ? 86 : video.cover.title.length > 60 ? 96 : 112, lineHeight: 1, color: C.deepGreen, marginTop: 26 }}>{video.cover.title}</div>
    </div>
    <LogoMark />
  </AbsoluteFill>
);
