// « Construisons SaxalWér ensemble » : une seule composition pour les trois
// formats (16:9, 9:16, 1:1). Écrans : vraies captures de l'app et du site
// (données fictives). Illustrations : kit SaxalWér (personnages fictifs).
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { sans, serif } from './fonts';
import C from './theme';
import { timeline } from './scenes';

const BEIGE = '#F7F0DE';
const DARK = `linear-gradient(160deg, ${C.deepGreen} 0%, #12302A 100%)`;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const rise = (f, d = 0, n = 20) => spring({ frame: f - d, fps: 30, config: { damping: 200 }, durationInFrames: n });
const XF = 10;

// Mise en page : L = paysage, P = portrait, Q = carré.
const useLayout = () => {
  const { width, height } = useVideoConfig();
  const mode = width > height ? 'L' : height > width ? 'P' : 'Q';
  const pick = (l, p, q) => (mode === 'L' ? l : mode === 'P' ? p : q);
  return { mode, pick, width, height };
};

const Logo = ({ size, light, f = 30 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, opacity: rise(f) }}>
    <Img src={staticFile('kit/logo.png')} style={{ width: size, height: size, borderRadius: size / 2, background: light ? BEIGE : 'transparent' }} />
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size * 0.42, letterSpacing: size * 0.08, color: light ? BEIGE : C.deepGreen }}>SAXALWÉR</div>
  </div>
);

const Kicker = ({ children, light, size }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size, letterSpacing: size * 0.18, textTransform: 'uppercase', color: light ? C.gold : C.terracotta }}>{children}</div>
);

const Phone = ({ img, h, f, d = 0, style }) => {
  const w = Math.round((h * 390) / 844);
  const a = rise(f, d, 24);
  return (
    <div style={{ position: 'relative', flex: 'none', width: w + h * 0.024, height: h * 1.024, borderRadius: h * 0.05, background: '#231A16', boxShadow: '0 24px 60px rgba(20,30,25,0.28)', opacity: a, transform: `translateY(${(1 - a) * 60}px)`, ...style }}>
      <div style={{ position: 'absolute', left: h * 0.012, top: h * 0.012, width: w, height: h, borderRadius: h * 0.04, overflow: 'hidden', background: BEIGE }}>
        <Img src={staticFile(img)} style={{ width: w, height: h, transform: `scale(${interpolate(f, [0, 300], [1, 1.03], clamp)})`, transformOrigin: '50% 0%' }} />
      </div>
    </div>
  );
};

const Char = ({ src, f, style }) => {
  const a = rise(f, 6, 26);
  return <Img src={staticFile(src)} style={{ position: 'absolute', opacity: a, transform: `translateY(${(1 - a) * 50 + interpolate(f, [0, 400], [0, -16])}px)`, ...style }} />;
};

const Footer = ({ light }) => {
  const { pick } = useLayout();
  const s = pick(40, 46, 36);
  return (
    <div style={{ position: 'absolute', left: pick(70, 60, 50), right: pick(70, 60, 50), bottom: pick(44, 70, 36), display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: 0.85 }}>
      <Logo size={s} light={light} />
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: s * 0.55, color: light ? BEIGE : C.deepGreen }}>www.saxalwer.com</div>
    </div>
  );
};

const Bullet = ({ text, f, d, size, light }) => {
  const a = rise(f, d, 18);
  return (
    <div style={{ display: 'flex', gap: size * 0.6, alignItems: 'flex-start', opacity: a, transform: `translateX(${(1 - a) * 24}px)` }}>
      <div style={{ flex: 'none', width: size * 0.42, height: size * 0.42, borderRadius: size, background: light ? C.gold : C.terracotta, marginTop: size * 0.42 }} />
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: size, lineHeight: 1.3, color: light ? BEIGE : C.cocoa }}>{text}</div>
    </div>
  );
};

const Statement = ({ s, f }) => {
  const { pick, mode } = useLayout();
  const light = !!s.dark;
  const first = !s.kicker;
  return (
    <AbsoluteFill style={{ background: light ? DARK : BEIGE }}>
      {s.character && mode !== 'Q' ? <Char src={s.character} f={f} style={pick({ height: 860, right: 200, bottom: 0 }, { height: 820, right: -40, bottom: 0 }, {})} /> : null}
      <div style={{ position: 'absolute', left: pick(140, 80, 80), right: pick(s.character ? 820 : 140, 80, 80), top: pick(0, 260, 0), bottom: pick(0, s.character ? 820 : 0, 0), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {first ? <div style={{ marginBottom: pick(60, 80, 50) }}><Logo size={pick(110, 120, 100)} light={light} f={f} /></div> : null}
        {s.kicker ? <Kicker light={light} size={pick(28, 34, 28)}>{s.kicker}</Kicker> : null}
        {s.lines.map((l, i) => {
          const a = rise(f, 10 + i * (first ? 45 : 70), 22);
          const big = first || i === s.lines.length - 1;
          return <div key={i} style={{ fontFamily: serif, fontWeight: 700, fontSize: big ? pick(84, 92, 74) : pick(56, 62, 50), lineHeight: 1.1, color: light ? (i === 1 ? C.gold : BEIGE) : (big ? C.deepGreen : C.cocoa), marginTop: pick(34, 44, 30), opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>{l}</div>;
        })}
      </div>
      <Footer light={light} />
    </AbsoluteFill>
  );
};

const Gallery = ({ s, f }) => {
  const { pick, mode } = useLayout();
  const imgs = mode === 'Q' ? s.imgs.slice(0, 4) : s.imgs;
  const h = pick(560, 520, 470);
  return (
    <AbsoluteFill style={{ background: BEIGE }}>
      <div style={{ position: 'absolute', left: pick(120, 70, 60), right: pick(120, 70, 60), top: pick(70, 150, 60) }}>
        <Kicker size={pick(28, 34, 26)}>{s.kicker}</Kicker>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: pick(70, 76, 58), lineHeight: 1.05, color: C.deepGreen, marginTop: 14, opacity: rise(f, 4) }}>{s.title}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: pick(270, 430, 230), display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: pick(26, 30, 22), padding: pick('0 60px', '0 70px', '0 20px') }}>
        {imgs.map((img, i) => <Phone key={img} img={img} h={h} f={f} d={10 + i * 8} />)}
      </div>
      <div style={{ position: 'absolute', left: pick(140, 80, 60), right: pick(140, 80, 60), bottom: pick(130, 200, 110), textAlign: 'center', fontFamily: sans, fontWeight: 500, fontSize: pick(32, 36, 28), lineHeight: 1.35, color: C.cocoa, opacity: rise(f, 60) }}>{s.caption}</div>
      <Footer />
    </AbsoluteFill>
  );
};

const Feature = ({ s, f }) => {
  const { pick, mode } = useLayout();
  const text = (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Kicker size={pick(28, 34, 24)}>{s.kicker}</Kicker>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: pick(72, 76, 52), lineHeight: 1.05, color: C.deepGreen, marginTop: 14, marginBottom: pick(36, 40, 22), opacity: rise(f, 4) }}>{s.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: pick(24, 26, 14) }}>
        {s.points.map((p, i) => <Bullet key={p} text={p} f={f} d={24 + i * 22} size={pick(34, 36, 26)} />)}
      </div>
    </div>
  );
  if (mode === 'P') {
    return (
      <AbsoluteFill style={{ background: BEIGE }}>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 140 }}>{text}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center' }}><Phone img={s.imgs[0]} h={820} f={f} d={6} /></div>
        <Footer />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: BEIGE }}>
      <div style={{ position: 'absolute', left: pick(170, 0, 60), top: pick(80, 0, 90) }}><Phone img={s.imgs[0]} h={pick(880, 0, 820)} f={f} d={6} /></div>
      <div style={{ position: 'absolute', left: pick(760, 0, 500), right: pick(140, 0, 50), top: 0, bottom: pick(60, 0, 80), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>{text}</div>
      <Footer />
    </AbsoluteFill>
  );
};

const Chips = ({ items, f, d, size }) => (
  <div style={{ display: 'flex', gap: size * 0.6, flexWrap: 'wrap', justifyContent: 'center' }}>
    {items.map((c, i) => { const a = rise(f, d + i * 14); return <div key={c} style={{ fontFamily: sans, fontWeight: 700, fontSize: size, color: i === 1 ? C.deepGreen : BEIGE, background: [C.terracotta, C.gold, C.cocoa][i], borderRadius: size * 2, padding: `${size * 0.45}px ${size * 1.1}px`, opacity: a, transform: `scale(${0.85 + 0.15 * a})` }}>{c}</div>; })}
  </div>
);

const Call = ({ s, f }) => {
  const { pick } = useLayout();
  return (
    <AbsoluteFill style={{ background: DARK, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: pick(1500, 920, 920), textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Kicker light size={pick(30, 36, 28)}>{s.kicker}</Kicker>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: pick(96, 100, 82), lineHeight: 1.05, color: BEIGE, margin: `${pick(26, 34, 24)}px 0 ${pick(60, 80, 50)}px`, opacity: rise(f, 4), transform: `scale(${0.94 + 0.06 * rise(f, 4)})` }}>{s.title}</div>
        <Chips items={s.chips} f={f} d={30} size={pick(48, 52, 44)} />
      </div>
      <Footer light />
    </AbsoluteFill>
  );
};

const Points = ({ s, f }) => {
  const { pick } = useLayout();
  const light = !!s.dark;
  const cols = s.columns ? pick(3, 1, 2) : 1;
  const size = s.columns ? pick(32, 36, 27) : pick(36, 38, 28);
  const step = Math.min(22, Math.round(140 / s.points.length));
  return (
    <AbsoluteFill style={{ background: light ? DARK : BEIGE }}>
      <div style={{ position: 'absolute', left: pick(140, 80, 70), right: pick(140, 80, 70), top: 0, bottom: pick(90, 140, 80), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Kicker light={light} size={pick(28, 34, 26)}>{s.kicker}</Kicker>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: pick(76, 80, 60), lineHeight: 1.05, color: light ? BEIGE : C.deepGreen, marginTop: 14, marginBottom: pick(48, 56, 34), opacity: rise(f, 4) }}>{s.title}</div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, columnGap: pick(50, 0, 36), rowGap: s.columns ? pick(30, 26, 20) : pick(26, 34, 18) }}>
          {s.points.map((p, i) => <Bullet key={p} text={p} f={f} d={20 + i * step} size={size} light={light} />)}
        </div>
      </div>
      <Footer light={light} />
    </AbsoluteFill>
  );
};

const Cta = ({ s, f }) => {
  const { pick, mode } = useLayout();
  const links = ['www.saxalwer.com/participer-aux-tests', 'www.saxalwer.com/partenaires', 'contact@saxalwer.com'];
  return (
    <AbsoluteFill style={{ background: DARK }}>
      {mode === 'L' ? <Char src={s.character} f={f} style={{ height: 760, right: 40, bottom: 0 }} /> : null}
      {mode === 'P' ? <Char src={s.character} f={f} style={{ height: 620, left: 0, right: 0, margin: '0 auto', bottom: 0 }} /> : null}
      <div style={{ position: 'absolute', left: pick(140, 70, 70), right: pick(780, 70, 70), top: pick(0, 170, 0), bottom: pick(0, 640, 0), display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: pick('flex-start', 'center', 'center'), textAlign: pick('left', 'center', 'center') }}>
        <Logo size={pick(100, 110, 90)} light f={f} />
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: pick(84, 88, 72), lineHeight: 1.05, color: C.gold, margin: `${pick(40, 46, 34)}px 0`, opacity: rise(f, 10) }}>{s.title}</div>
        <div style={{ alignSelf: pick('flex-start', 'center', 'center') }}><Chips items={s.chips} f={f} d={24} size={pick(36, 40, 34)} /></div>
        <div style={{ marginTop: pick(46, 50, 40), display: 'flex', flexDirection: 'column', gap: 12 }}>
          {links.map((l, i) => <div key={l} style={{ fontFamily: sans, fontWeight: i === 0 ? 700 : 500, fontSize: pick(36, 40, 34), color: BEIGE, opacity: rise(f, 60 + i * 12) }}>{l}</div>)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const RENDER = { statement: Statement, gallery: Gallery, feature: Feature, call: Call, points: Points, cta: Cta };

const Scene = ({ s }) => {
  const f = useCurrentFrame();
  const Comp = RENDER[s.type];
  const fadeIn = s.index === 0 ? 1 : interpolate(f, [0, XF], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: fadeIn }}><Comp s={s} f={f} /></AbsoluteFill>;
};

export const Community = ({ video }) => {
  const { scenes } = timeline(video);
  return (
    <AbsoluteFill style={{ background: BEIGE }}>
      {scenes.map((s) => (
        <Sequence key={s.index} from={s.from} durationInFrames={s.frames + (s.index < scenes.length - 1 ? XF : 0)}>
          <Scene s={s} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
