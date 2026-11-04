// Vidéos de marque SaxalWér : une composition, trois formats (16:9, 9:16).
// Les écrans montrés sont de vraies captures de l'app (données fictives).
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { sans, serif } from './fonts';
import C from './theme';
import { timeline } from './scenes';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ease = Easing.bezier(0.33, 0, 0.2, 1);
const XF = 12; // images de fondu entre scènes

const rise = (f, delay = 0, dur = 20) => spring({ frame: f - delay, fps: 30, config: { damping: 200 }, durationInFrames: dur });

// Téléphone : capture réelle 390x844 (@3x) dans un cadre sobre.
const Phone = ({ img, h, f, delay = 0, style }) => {
  const w = Math.round((h * 390) / 844);
  const a = rise(f, delay, 24);
  const zoom = interpolate(f, [0, 240], [1, 1.035], clamp);
  return (
    <div style={{ position: 'absolute', width: w + 28, height: h + 28, borderRadius: h * 0.045, background: '#231A16', boxShadow: '0 30px 80px rgba(20,30,25,0.35)', opacity: a, transform: `translateY(${(1 - a) * 80}px)`, ...style }}>
      <div style={{ position: 'absolute', left: 14, top: 14, width: w, height: h, borderRadius: h * 0.035, overflow: 'hidden', background: C.beige }}>
        <Img src={staticFile(img)} style={{ width: w, height: h, transform: `scale(${zoom})`, transformOrigin: '50% 0%' }} />
      </div>
    </div>
  );
};

const Logo = ({ size, light, f, delay = 0 }) => {
  const a = rise(f, delay, 22);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.3, opacity: a }}>
      <Img src={staticFile('kit/logo.png')} style={{ width: size, height: size, borderRadius: size / 2, background: light ? C.beige : 'transparent' }} />
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size * 0.42, letterSpacing: size * 0.08, color: light ? C.beige : C.deepGreen }}>SAXALWÉR</div>
    </div>
  );
};

const Character = ({ src, f, style, delay = 6 }) => {
  const a = rise(f, delay, 28);
  const drift = interpolate(f, [0, 300], [0, -18]);
  return <Img src={staticFile(src)} style={{ position: 'absolute', opacity: a, transform: `translateY(${(1 - a) * 50 + drift}px)`, ...style }} />;
};

const Statement = ({ s, f, W, H, V }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.deepGreen} 0%, #12302A 100%)` }}>
    <Character src={s.character} f={f} style={V ? { height: H * 0.5, right: -40, bottom: -10 } : { height: H * 0.96, right: -W * 0.02, bottom: -20 }} />
    <div style={{ position: 'absolute', left: V ? 72 : 140, top: V ? 260 : 0, bottom: V ? undefined : 0, width: V ? W - 144 : W * 0.47, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {s.lines.map((l, i) => {
        const a = rise(f, 8 + i * 22, 22);
        const last = i === s.lines.length - 1 && s.lines.length > 2;
        return (
          <div key={i} style={{ fontFamily: last ? sans : serif, fontWeight: last ? 500 : 700, fontSize: last ? 44 : V ? 78 : 76, lineHeight: 1.15, color: last ? C.gold : C.beige, marginTop: last ? 40 : 6, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
            {l}
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

const Reveal = ({ s, f, W, H, V }) => {
  const a = rise(f, 0, 26);
  const b = rise(f, 14, 24);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.beige} 0%, #EFE6D6 100%)` }}>
      <Character src={s.character} f={f} delay={10} style={V ? { height: H * 0.46, left: '50%', marginLeft: -H * 0.46 * 0.4, bottom: 0 } : { height: H * 0.92, right: W * 0.01, bottom: 0 }} />
      <div style={{ position: 'absolute', left: V ? 72 : 150, top: V ? 300 : 0, bottom: V ? undefined : 0, width: V ? W - 144 : W * 0.46, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${0.9 + 0.1 * a})`, transformOrigin: 'left center' }}>
          <Logo size={V ? 120 : 130} f={f} />
        </div>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: V ? 76 : 80, lineHeight: 1.1, color: C.terracotta, marginTop: 40, whiteSpace: 'pre-line', opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>{s.tagline}</div>
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: V ? 40 : 38, lineHeight: 1.35, color: C.cocoa, marginTop: 28, opacity: rise(f, 28, 22) }}>{s.line}</div>
      </div>
    </AbsoluteFill>
  );
};

const Feature = ({ s, f, W, H, V }) => {
  const a = rise(f, 10, 22);
  const text = (
    <>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.terracotta, textTransform: 'uppercase' }}>{s.kicker}</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: V ? 76 : 80, lineHeight: 1.08, color: C.deepGreen, marginTop: 18 }}>{s.title}</div>
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: V ? 38 : 38, lineHeight: 1.35, color: C.cocoa, marginTop: 24 }}>{s.line}</div>
    </>
  );
  if (V) {
    const ph = H * 0.6;
    return (
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.beige} 0%, #EFE6D6 100%)` }}>
        <div style={{ position: 'absolute', left: 72, right: 72, top: 130, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>{text}</div>
        <Phone img={s.img} h={ph} f={f} style={{ left: 110, top: H - ph - 110 }} />
        <Character src={s.character} f={f} delay={14} style={{ height: H * 0.4, right: -70, bottom: 0 }} />
      </AbsoluteFill>
    );
  }
  const ph = H * 0.84;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(90deg, #EFE6D6 0%, ${C.beige} 60%)` }}>
      <Character src={s.character} f={f} delay={14} style={{ height: H * 0.8, left: W * 0.02, bottom: 0 }} />
      <Phone img={s.img} h={ph} f={f} style={{ left: W * 0.27, top: (H - ph) / 2 - 14 }} />
      <div style={{ position: 'absolute', left: W * 0.52, width: W * 0.4, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: a, transform: `translateX(${(1 - a) * 30}px)` }}>{text}</div>
    </AbsoluteFill>
  );
};

const Privacy = ({ s, f, W, H, V }) => {
  // Accueil puis écran masqué par le bouton œil (vraies captures).
  const swap = interpolate(f, [s.dur * 30 * 0.45, s.dur * 30 * 0.45 + 10], [0, 1], clamp);
  const chips = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 36 }}>
      {s.chips.map((c, i) => {
        const a = rise(f, 18 + i * 10, 18);
        return <div key={c} style={{ fontFamily: sans, fontWeight: 600, fontSize: 32, color: C.deepGreen, background: C.beige, borderRadius: 40, padding: '14px 28px', opacity: a, transform: `scale(${0.9 + 0.1 * a})` }}>{c}</div>;
      })}
    </div>
  );
  const title = <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 80, lineHeight: 1.08, color: C.beige }}>{s.title}</div>;
  const homeH = V ? H * 0.56 : H * 0.8;
  const home = (style) => (
    <div style={{ position: 'absolute', ...style }}>
      <Phone img={s.imgs[1]} h={homeH} f={f} delay={6} style={{ left: 0, top: 0 }} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: swap }}>
        <Phone img={s.imgs[2]} h={homeH} f={999} style={{ left: 0, top: 0 }} />
      </div>
    </div>
  );
  if (V) {
    return (
      <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.deepGreen} 0%, #12302A 100%)` }}>
        <div style={{ position: 'absolute', left: 72, right: 72, top: 140 }}>{title}{chips}</div>
        {home({ left: (W - (homeH * 390) / 844 - 28) / 2, top: H - homeH - 120 })}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.deepGreen} 0%, #12302A 100%)` }}>
      <Phone img={s.imgs[0]} h={H * 0.8} f={f} style={{ left: W * 0.05, top: H * 0.1 - 14 }} />
      {home({ left: W * 0.285, top: H * 0.1 - 14 })}
      <div style={{ position: 'absolute', left: W * 0.545, width: W * 0.42, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>{title}{chips}</div>
    </AbsoluteFill>
  );
};

const Cta = ({ s, f, W, H, V }) => {
  const a = rise(f, 8, 22);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.beige} 0%, #EFE6D6 100%)` }}>
      <Character src={s.character} f={f} style={V ? { height: H * 0.42, left: '50%', marginLeft: -H * 0.42 * 0.36, bottom: 0 } : { height: H * 0.92, left: W * 0.06, bottom: 0 }} />
      <div style={{ position: 'absolute', left: V ? 72 : W * 0.36, right: V ? 72 : W * 0.06, top: V ? 260 : 0, bottom: V ? undefined : 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: V ? 'center' : 'flex-start', textAlign: V ? 'center' : 'left' }}>
        <Logo size={V ? 110 : 120} f={f} />
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: V ? 88 : 96, lineHeight: 1.05, color: C.deepGreen, marginTop: 40, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>{s.title}</div>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 46, color: C.beige, background: C.terracotta, borderRadius: 60, padding: '18px 44px', marginTop: 36, opacity: rise(f, 18, 20) }}>{s.url}</div>
        <div style={{ fontFamily: sans, fontSize: 26, lineHeight: 1.4, color: C.muted, marginTop: 36, maxWidth: 820, opacity: rise(f, 26, 20) }}>
          Informations éducatives : SaxalWér ne remplace pas une consultation médicale.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VIEWS = { statement: Statement, reveal: Reveal, feature: Feature, privacy: Privacy, cta: Cta };

export const Brand = ({ video }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const V = H > W;
  const tl = timeline(video);
  const idx = Math.max(0, tl.scenes.findIndex((s) => frame >= s.from && frame < s.from + s.frames));
  const cur = tl.scenes[idx];
  const prev = idx > 0 ? tl.scenes[idx - 1] : null;
  const f = frame - cur.from;
  const fade = idx === 0 ? 1 : interpolate(f, [0, XF], [0, 1], { ...clamp, easing: ease });
  const Cur = VIEWS[cur.type];
  const Prev = prev ? VIEWS[prev.type] : null;
  return (
    <AbsoluteFill style={{ background: C.beige }}>
      {Prev && fade < 1 ? <Prev s={prev} f={frame - prev.from} W={W} H={H} V={V} /> : null}
      <AbsoluteFill style={{ opacity: fade }}>
        <Cur s={cur} f={f} W={W} H={H} V={V} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
