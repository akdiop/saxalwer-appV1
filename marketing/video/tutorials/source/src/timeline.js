// Minutage partagé par la composition Remotion et par les scripts qui
// génèrent les SRT / storyboards. Toutes les durées en secondes.
const FPS = 30;
const INTRO = 4;
const OUTRO = 5;
const XFADE = 10; // images de fondu entre deux écrans

function timeline(data) {
  let t = INTRO;
  const beats = data.beats.map((b, i) => {
    const start = t;
    t += b.dur;
    return { ...b, index: i, start, end: t, from: Math.round(start * FPS), frames: Math.round(b.dur * FPS) };
  });
  const total = t + OUTRO;
  return { fps: FPS, intro: INTRO, outro: OUTRO, outroStart: t, total, durationInFrames: Math.round(total * FPS), beats };
}

module.exports = { FPS, INTRO, OUTRO, XFADE, timeline };
