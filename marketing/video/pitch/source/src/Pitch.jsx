// Pitch financement SaxalWér (1920x1080) : la même composition sert au
// français et à l'anglais. Écrans : vraies captures de l'app (données
// fictives). Illustrations : kit SaxalWér (personnages fictifs).
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { sans, serif } from './fonts';
import C from './theme';
import { ASK_AMOUNT, timeline } from './scenes';

const BEIGE = '#F7F0DE';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const rise = (f, d = 0, n = 20) => spring({ frame: f - d, fps: 30, config: { damping: 200 }, durationInFrames: n });
const XF = 12;

const Logo = ({ size = 70, light, f = 30 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, opacity: rise(f) }}>
    <Img src={staticFile('kit/logo.png')} style={{ width: size, height: size, borderRadius: size / 2, background: light ? BEIGE : 'transparent' }} />
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size * 0.42, letterSpacing: size * 0.08, color: light ? BEIGE : C.deepGreen }}>SAXALWÉR</div>
  </div>
);

const Corner = ({ light }) => (
  <div style={{ position: 'absolute', left: 70, bottom: 50, opacity: 0.85 }}><Logo size={46} light={light} /></div>
);

const Kicker = ({ children, color = C.terracotta }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 28, letterSpacing: 5, textTransform: 'uppercase', color }}>{children}</div>
);

const Char = ({ src, f, style }) => {
  const a = rise(f, 6, 26);
  return <Img src={staticFile(src)} style={{ position: 'absolute', opacity: a, transform: `translateY(${(1 - a) * 50 + interpolate(f, [0, 400], [0, -20])}px)`, ...style }} />;
};

const Phone = ({ img, h, f, d = 0, style }) => {
  const w = Math.round((h * 390) / 844);
  const a = rise(f, d, 24);
  return (
    <div style={{ position: 'absolute', width: w + 24, height: h + 24, borderRadius: h * 0.05, background: '#231A16', boxShadow: '0 30px 70px rgba(20,30,25,0.30)', opacity: a, transform: `translateY(${(1 - a) * 70}px)`, ...style }}>
      <div style={{ position: 'absolute', left: 12, top: 12, width: w, height: h, borderRadius: h * 0.04, overflow: 'hidden', background: BEIGE }}>
        <Img src={staticFile(img)} style={{ width: w, height: h, transform: `scale(${interpolate(f, [0, 260], [1, 1.03], clamp)})`, transformOrigin: '50% 0%' }} />
      </div>
    </div>
  );
};

const Title = ({ s, f, L }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.deepGreen} 0%, #12302A 100%)` }}>
    <Char src={s.character} f={f} style={{ height: 980, right: 60, bottom: 0 }} />
    <div style={{ position: 'absolute', left: 140, top: 0, bottom: 0, width: 900, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${0.92 + 0.08 * rise(f)})`, transformOrigin: 'left center' }}><Logo size={150} light f={f} /></div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: C.gold, marginTop: 50, opacity: rise(f, 14) }}>{s.tagline[L]}</div>
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 40, color: 'rgba(247,240,222,0.88)', marginTop: 30, opacity: rise(f, 26) }}>{s.sub[L]}</div>
    </div>
  </AbsoluteFill>
);

const Problem = ({ s, f, L }) => (
  <AbsoluteFill style={{ background: BEIGE }}>
    <Char src={s.character} f={f} style={{ height: 960, right: 20, bottom: 0 }} />
    <div style={{ position: 'absolute', left: 140, top: 0, bottom: 0, width: 960, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Kicker>{s.kicker[L]}</Kicker>
      {s.lines[L].map((l, i) => {
        const a = rise(f, 14 + i * 75, 22);
        return <div key={i} style={{ fontFamily: serif, fontWeight: 700, fontSize: 58, lineHeight: 1.15, color: C.deepGreen, marginTop: 36, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>{l}</div>;
      })}
    </div>
    <Corner />
  </AbsoluteFill>
);

const Solution = ({ s, f, L }) => (
  <AbsoluteFill style={{ background: BEIGE }}>
    <Char src={s.character} f={f} style={{ height: 960, left: 60, bottom: 0 }} />
    <div style={{ position: 'absolute', left: 720, right: 120, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Kicker>{s.kicker[L]}</Kicker>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 78, lineHeight: 1.05, color: C.deepGreen, marginTop: 24, opacity: rise(f, 4) }}>{s.title[L]}</div>
      <div style={{ display: 'flex', gap: 20, marginTop: 50, flexWrap: 'wrap' }}>
        {s.chips[L].map((c, i) => { const a = rise(f, 30 + i * 14); return <div key={c} style={{ fontFamily: sans, fontWeight: 600, fontSize: 36, color: BEIGE, background: [C.deepGreen, C.terracotta, C.cocoa][i], borderRadius: 50, padding: '16px 38px', opacity: a, transform: `scale(${0.9 + 0.1 * a})` }}>{c}</div>; })}
      </div>
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 32, color: C.cocoa, marginTop: 44, opacity: rise(f, 80) }}>{s.note[L]}</div>
    </div>
    <Corner />
  </AbsoluteFill>
);

const Bullets = ({ items, f, d = 20, light, size = 36 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 44 }}>
    {items.map((p, i) => {
      const a = rise(f, d + i * 16, 18);
      return (
        <div key={i} style={{ display: 'flex', gap: 22, alignItems: 'flex-start', opacity: a, transform: `translateX(${(1 - a) * 24}px)` }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: light ? C.gold : C.terracotta, marginTop: size * 0.42, flexShrink: 0 }} />
          <div style={{ fontFamily: sans, fontWeight: 500, fontSize: size, lineHeight: 1.3, color: light ? BEIGE : C.cocoa }}>{p}</div>
        </div>
      );
    })}
  </div>
);

const Feature = ({ s, f, L }) => {
  const h = 880;
  const w = Math.round((h * 390) / 844) + 24;
  const two = s.imgs.length > 1;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(90deg, #EFE6D6 0%, ${BEIGE} 55%)` }}>
      <Phone img={s.imgs[0]} h={h} f={f} style={{ left: 120, top: (1080 - h) / 2 - 12 }} />
      {two ? <Phone img={s.imgs[1]} h={h} f={f} d={10} style={{ left: 120 + w + 36, top: (1080 - h) / 2 - 12 }} /> : null}
      <div style={{ position: 'absolute', left: two ? 1140 : 720, right: 110, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Kicker>{s.kicker[L]}</Kicker>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: two ? 64 : 76, lineHeight: 1.05, color: C.deepGreen, marginTop: 20, opacity: rise(f, 4) }}>{s.title[L]}</div>
        <Bullets items={s.points[L]} f={f} size={two ? 32 : 36} />
      </div>
      {L === 'en' ? <div style={{ position: 'absolute', right: 110, bottom: 46, fontFamily: sans, fontSize: 20, color: C.muted }}>App screens shown in French · available in French and Wolof</div> : null}
    </AbsoluteFill>
  );
};

const Points = ({ s, f, L }) => (
  <AbsoluteFill style={{ background: s.dark ? `linear-gradient(160deg, ${C.deepGreen} 0%, #12302A 100%)` : BEIGE }}>
    <div style={{ position: 'absolute', left: 160, right: 160, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Kicker color={s.dark ? C.gold : C.terracotta}>{s.kicker[L]}</Kicker>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 84, lineHeight: 1.05, color: s.dark ? BEIGE : C.deepGreen, marginTop: 22, opacity: rise(f, 4) }}>{s.title[L]}</div>
      {s.ask && ASK_AMOUNT ? <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 44, color: C.gold, marginTop: 26, opacity: rise(f, 12) }}>{ASK_AMOUNT[L]}</div> : null}
      <Bullets items={s.points[L]} f={f} d={18} light={s.dark} size={40} />
    </div>
    <Corner light={s.dark} />
  </AbsoluteFill>
);

const Cta = ({ s, f, L }) => (
  <AbsoluteFill style={{ background: BEIGE }}>
    <Char src={s.character} f={f} style={{ height: 960, left: 90, bottom: 0 }} />
    <div style={{ position: 'absolute', left: 720, right: 120, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Logo size={120} f={f} />
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 96, lineHeight: 1.05, color: C.deepGreen, marginTop: 44, opacity: rise(f, 8) }}>{s.title[L]}</div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: C.cocoa, marginTop: 44, opacity: rise(f, 18) }}>Aïdalaye Diop · {L === 'fr' ? 'Fondatrice' : 'Founder'}</div>
      <div style={{ display: 'flex', gap: 20, marginTop: 26, opacity: rise(f, 26) }}>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 36, color: BEIGE, background: C.terracotta, borderRadius: 50, padding: '14px 36px' }}>saxalwer.com</div>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 36, color: BEIGE, background: C.deepGreen, borderRadius: 50, padding: '14px 36px' }}>contact@saxalwer.com</div>
      </div>
      <div style={{ fontFamily: sans, fontSize: 24, color: C.muted, marginTop: 40, opacity: rise(f, 34) }}>
        {L === 'fr' ? 'Dakar, Sénégal · SaxalWér informe et oriente, sans poser de diagnostic.' : 'Dakar, Senegal · SaxalWér informs and guides, and never diagnoses.'}
      </div>
    </div>
  </AbsoluteFill>
);

const VIEWS = { title: Title, problem: Problem, solution: Solution, feature: Feature, points: Points, cta: Cta };

export const Pitch = ({ video }) => {
  const frame = useCurrentFrame();
  const L = video.lang;
  const tl = timeline(video);
  const idx = Math.max(0, tl.scenes.findIndex((s) => frame >= s.from && frame < s.from + s.frames));
  const cur = tl.scenes[idx];
  const prev = idx > 0 ? tl.scenes[idx - 1] : null;
  const f = frame - cur.from;
  const fade = prev ? interpolate(f, [0, XF], [0, 1], clamp) : 1;
  const Cur = VIEWS[cur.type];
  const Prev = prev ? VIEWS[prev.type] : null;
  return (
    <AbsoluteFill style={{ background: BEIGE }}>
      {Prev && fade < 1 ? <Prev s={prev} f={frame - prev.from} L={L} /> : null}
      <AbsoluteFill style={{ opacity: fade }}><Cur s={cur} f={f} L={L} /></AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(frame / tl.durationInFrames) * 100}%`, background: C.terracotta }} />
    </AbsoluteFill>
  );
};
