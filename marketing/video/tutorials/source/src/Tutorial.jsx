import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sans, serif } from "./fonts";
import { timeline, XFADE } from "./timeline";
import C from "./theme";
const VW = 390;
const VH = 844;
const K = 1.66;
const SW = Math.round(VW * K);
const SH = Math.round(VH * K);
const BEZEL = 16;
const PX = Math.round((1080 - SW) / 2);
const PY = 430;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.bezier(0.33, 0, 0.2, 1);
const center = (b) => ({ x: (b.x + b.w / 2) * K, y: (b.y + b.h / 2) * K });
const Highlight = ({ box, f }) => {
  const appear = interpolate(f, [6, 20], [0, 1], clamp);
  const pulse = 0.5 + 0.5 * Math.sin(f / 9);
  const x = box.x * K;
  const y = box.y * K;
  const w = box.w * K;
  const h = box.h * K;
  return <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <mask id="hole">
          <rect width={SW} height={SH} fill="white" />
          <rect x={x} y={y} width={w} height={h} rx={22} fill="black" />
        </mask>
      </defs>
      <rect width={SW} height={SH} fill={C.cocoa} opacity={0.32 * appear} mask="url(#hole)" />
      <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={22}
    fill="none"
    stroke={C.gold}
    strokeWidth={6}
    opacity={appear}
    style={{ filter: `drop-shadow(0 0 ${10 + 10 * pulse}px rgba(212,175,55,0.75))` }}
  />
    </svg>;
};
const Pointer = ({ box, f, frames }) => {
  const c = center(box);
  const arrive = Math.min(frames * 0.45, 40);
  const press = arrive + 6;
  const t = interpolate(f, [8, arrive], [0, 1], { ...clamp, easing: ease });
  const x = interpolate(t, [0, 1], [c.x + 120, c.x]);
  const y = interpolate(t, [0, 1], [c.y + 220, c.y]);
  const opacity = interpolate(f, [8, 16], [0, 1], clamp);
  const down = interpolate(f, [press - 4, press, press + 6], [1, 0.82, 1], clamp);
  const ripple = interpolate(f, [press, press + 22], [0, 1], clamp);
  return <>
      <div
    style={{
      position: "absolute",
      left: c.x - 70,
      top: c.y - 70,
      width: 140,
      height: 140,
      borderRadius: 70,
      border: `6px solid ${C.gold}`,
      opacity: f > press ? 1 - ripple : 0,
      transform: `scale(${0.3 + ripple})`
    }}
  />
      <div
    style={{
      position: "absolute",
      left: x - 34,
      top: y - 34,
      width: 68,
      height: 68,
      borderRadius: 34,
      background: "rgba(166, 93, 64, 0.55)",
      border: "5px solid white",
      boxShadow: "0 6px 18px rgba(74,47,39,0.45)",
      opacity,
      transform: `scale(${down})`
    }}
  />
    </>;
};
const Screen = ({ beats, frame }) => {
  const idx = Math.max(0, beats.findIndex((b) => frame >= b.from && frame < b.from + b.frames));
  const cur = beats[idx];
  const prev = idx > 0 ? beats[idx - 1] : null;
  const f = frame - cur.from;
  const fade = interpolate(f, [0, XFADE], [0, 1], { ...clamp, easing: ease });
  const scrolled = !!prev?.scroll || false;
  const slide = scrolled ? interpolate(fade, [0, 1], [SH * 0.35, 0]) : 0;
  const zoomTarget = cur.box || cur.tap;
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 46, background: C.beige }}>
      {prev && fade < 1 ? <Img src={staticFile(prev.img)} style={{ position: "absolute", width: SW, height: SH, transform: `translateY(${scrolled ? -(SH * 0.35) * fade : 0}px)` }} /> : null}
      <div style={{ position: "absolute", inset: 0, opacity: idx === 0 ? 1 : fade, transform: `translateY(${slide}px)` }}>
        <Img src={staticFile(cur.img)} style={{ position: "absolute", width: SW, height: SH }} />
        {cur.box ? <Highlight box={cur.box} f={f} /> : null}
        {cur.tap ? <Pointer box={cur.tap} f={f} frames={cur.frames} /> : null}
      </div>
      {zoomTarget ? null : null}
    </div>;
};
const Header = ({ data, beat, frame, count }) => {
  const f = frame - beat.from;
  const inAnim = spring({ frame: f, fps: 30, config: { damping: 200 }, durationInFrames: 14 });
  return <div style={{ position: "absolute", left: 64, right: 64, top: 70, height: 340 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile("kit/logo.png")} style={{ width: 64, height: 64 }} />
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: C.deepGreen }}>SAXALWÉR</div>
        </div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.terracotta, background: "rgba(166,93,64,0.12)", padding: "8px 20px", borderRadius: 30 }}>
          {beat.index + 1} / {count}
        </div>
      </div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.muted, marginTop: 26, letterSpacing: 1 }}>
        {data.title}
      </div>
      <div style={{ opacity: inAnim, transform: `translateY(${(1 - inAnim) * 18}px)` }}>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 66, lineHeight: 1.08, color: C.deepGreen, marginTop: 8 }}>{beat.label}</div>
        {beat.sub ? <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 34, lineHeight: 1.25, color: C.cocoa, marginTop: 12 }}>{beat.sub}</div> : null}
      </div>
    </div>;
};
const Progress = ({ frame, total }) => <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "rgba(26,60,52,0.10)" }}>
    <div style={{ height: 10, width: `${frame / total * 100}%`, background: C.terracotta }} />
  </div>;
const Intro = ({ data, frame }) => {
  const a = spring({ frame, fps: 30, config: { damping: 200 }, durationInFrames: 24 });
  const b = spring({ frame: frame - 8, fps: 30, config: { damping: 200 }, durationInFrames: 26 });
  const drift = interpolate(frame, [0, 120], [0, -24]);
  return <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.deepGreen} 0%, #12302A 100%)` }}>
      <Img
    src={staticFile(data.intro.character)}
    style={{ position: "absolute", right: -40, bottom: -10, height: 1250, opacity: b, transform: `translateY(${(1 - b) * 60 + drift}px)` }}
  />
      <div style={{ position: "absolute", left: 72, top: 120, display: "flex", alignItems: "center", gap: 18, opacity: a }}>
        <Img src={staticFile("kit/logo.png")} style={{ width: 84, height: 84, background: C.beige, borderRadius: 42 }} />
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: C.beige }}>SAXALWÉR</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 330, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 30, letterSpacing: 4, color: C.gold }}>TUTORIEL {data.id.slice(1)}</div>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 92, lineHeight: 1.04, color: C.beige, marginTop: 18 }}>{data.title}</div>
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 40, color: "rgba(245,241,230,0.85)", marginTop: 24 }}>{data.subtitle}</div>
      </div>
      <Img
    src={staticFile(data.intro.portrait)}
    style={{ position: "absolute", left: 72, top: 860, width: 260, height: 260, objectFit: "cover", borderRadius: 130, border: `6px solid ${C.gold}`, opacity: b }}
  />
    </AbsoluteFill>;
};
const Outro = ({ data, frame }) => {
  const a = spring({ frame, fps: 30, config: { damping: 200 }, durationInFrames: 24 });
  return <AbsoluteFill style={{ background: C.beige }}>
      <Img src={staticFile(data.outro.character)} style={{ position: "absolute", left: "50%", bottom: 380, height: 860, transform: `translateX(-50%) translateY(${(1 - a) * 40}px)`, opacity: a }} />
      <div style={{ position: "absolute", left: 72, right: 72, top: 150, textAlign: "center", opacity: a }}>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 72, lineHeight: 1.1, color: C.deepGreen }}>{data.outro.line}</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 120, textAlign: "center", opacity: a }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
          <Img src={staticFile("kit/logo.png")} style={{ width: 80, height: 80 }} />
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: C.deepGreen }}>SAXALWÉR</div>
        </div>
        <div style={{ fontFamily: sans, fontSize: 28, lineHeight: 1.4, color: C.muted, marginTop: 22 }}>
          Informations éducatives : SaxalWér ne remplace pas une consultation médicale.
          <br />
          Urgence au Sénégal : SAMU 1515
        </div>
      </div>
    </AbsoluteFill>;
};
const Tutorial = ({ data }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const tl = timeline(data);
  const introEnd = tl.intro * fps;
  const outroStart = Math.round(tl.outroStart * fps);
  if (frame < introEnd) return <Intro data={data} frame={frame} />;
  if (frame >= outroStart) return <Outro data={data} frame={frame - outroStart} />;
  const beat = tl.beats.find((b) => frame >= b.from && frame < b.from + b.frames) || tl.beats[tl.beats.length - 1];
  const enter = spring({ frame: frame - introEnd, fps, config: { damping: 200 }, durationInFrames: 18 });
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.beige} 0%, #EFE6D6 100%)` }}>
      <Header data={data} beat={beat} frame={frame} count={tl.beats.length} />
      <div
    style={{
      position: "absolute",
      left: PX - BEZEL,
      top: PY - BEZEL,
      width: SW + 2 * BEZEL,
      height: SH + 2 * BEZEL,
      borderRadius: 62,
      background: "#231A16",
      boxShadow: "0 30px 70px rgba(74,47,39,0.35)",
      transform: `translateY(${(1 - enter) * 120}px)`,
      opacity: enter
    }}
  >
        <div style={{ position: "absolute", left: BEZEL, top: BEZEL, width: SW, height: SH }}>
          <Screen beats={tl.beats} frame={frame} />
        </div>
      </div>
      <Progress frame={frame} total={durationInFrames} />
    </AbsoluteFill>;
};
export {
  Tutorial
};
