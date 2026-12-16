// Scénarios des vidéos de marque. Chaque scène : type, durée (s), textes à
// l'écran, voix off (vo) et visuels. Les écrans viennent de vraies captures
// de l'application (données fictives) : voir public/captures/.
const FPS = 30;

const NEED = {
  type: 'statement',
  character: 'kit/reflechissant.png',
  lines: ['Une question sur ton corps,', 'ton cycle, ta contraception…', 'Où trouver une information claire, fiable et discrète ?'],
};
const REVEAL = {
  type: 'reveal',
  character: 'kit/trois_femmes.png',
  tagline: 'Ton corps, ton rythme,\nta paix.',
  line: 'Une application de santé féminine pensée depuis le Sénégal, en français et en wolof.',
};
const F_AI = { type: 'feature', kicker: 'Poser ses questions', title: 'Une assistante qui informe', line: 'Des réponses simples, sans jugement. Une information, jamais un diagnostic.', img: 'captures/T02_07.jpg', character: 'kit/bulles_dialogue.png' };
const F_CYCLE = { type: 'feature', kicker: 'Suivre son cycle', title: 'Ton cycle, à ton rythme', line: 'Repères, phases et conseils, gardés sur ton téléphone.', img: 'captures/T03_04.jpg', character: 'kit/smartphone.png' };
const F_LIB = { type: 'feature', kicker: 'Comprendre', title: 'Des lectures claires', line: 'À lire ou à écouter, en français et en wolof.', img: 'captures/T05_04.jpg', character: 'kit/conversation.png' };
const F_MAP = { type: 'feature', kicker: 'S’orienter', title: 'Trouver un centre de santé', line: 'Les structures proches de toi, pour appeler ou t’y rendre.', img: 'captures/T04_liste.jpg', character: 'kit/guide_centre.png' };
const PRIVACY = {
  type: 'privacy',
  title: 'Discrète et accessible',
  chips: ['Sans compte ni e-mail', 'Code d’ouverture', 'Mode discret', 'Masquage en un geste', 'Mode simplifié', 'Français et wolof'],
  imgs: ['captures/T07_04.jpg', 'captures/T07_01.jpg', 'captures/T07_03.jpg'],
};
const CTA = { type: 'cta', title: 'Découvrez SaxalWér', url: 'www.saxalwer.com', character: 'kit/presentatrice.png' };

const VIDEOS = [
  {
    id: 'saxalwer_site_pitch_60s_16x9', width: 1920, height: 1080,
    scenes: [
      { ...NEED, dur: 8, vo: 'Une question sur ton corps, ton cycle, ta contraception… Où trouver une information claire, fiable et discrète ?' },
      { ...REVEAL, dur: 8, vo: 'Voici SaxalWér. Une application de santé féminine pensée depuis le Sénégal, en français et en wolof.' },
      { ...F_AI, dur: 6, vo: 'Pose tes questions à l’assistante : elle informe, sans jamais poser de diagnostic.' },
      { ...F_CYCLE, dur: 6, vo: 'Suis ton cycle à ton rythme, avec des repères simples.' },
      { ...F_LIB, dur: 6, vo: 'Lis ou écoute des contenus clairs, en français et en wolof.' },
      { ...F_MAP, dur: 6, vo: 'Et trouve un centre de santé près de chez toi.' },
      { ...PRIVACY, dur: 12, vo: 'Pas de compte, pas d’e-mail. Un code d’ouverture, un mode discret, un mode simplifié : c’est toi qui décides.' },
      { ...CTA, dur: 8, vo: 'SaxalWér. Ton corps, ton rythme, ta paix. Découvrez-la sur www.saxalwer.com.' },
    ],
  },
  {
    id: 'saxalwer_social_30s_9x16', width: 1080, height: 1920,
    scenes: [
      { ...NEED, lines: ['Une question sur ton corps ?', 'Ton cycle, ta contraception…'], dur: 3.5, vo: 'Une question sur ton corps, ton cycle ?' },
      { ...REVEAL, dur: 3.5, vo: 'Voici SaxalWér.' },
      { ...F_AI, dur: 7, vo: 'Pose tes questions à l’assistante. Elle informe, sans jamais poser de diagnostic.' },
      { ...F_CYCLE, dur: 7, vo: 'Suis ton cycle à ton rythme, avec des repères simples.' },
      { ...PRIVACY, chips: ['Sans compte ni e-mail', 'Mode discret', 'Français et wolof'], dur: 4.5, vo: 'Sans compte, discrète, en français et en wolof.' },
      { ...CTA, dur: 4.5, vo: 'Découvrez SaxalWér sur www.saxalwer.com.' },
    ],
  },
  {
    id: 'saxalwer_social_15s_9x16', width: 1080, height: 1920,
    scenes: [
      { ...REVEAL, dur: 3.5, vo: 'SaxalWér : ta santé, en toute discrétion.' },
      { ...F_AI, dur: 4, vo: 'Une assistante qui informe.' },
      { ...F_CYCLE, dur: 3.5, vo: 'Ton cycle, à ton rythme.' },
      { ...CTA, dur: 4, vo: 'Découvrez SaxalWér sur www.saxalwer.com.' },
    ],
  },
];

function timeline(v) {
  let t = 0;
  const scenes = v.scenes.map((s, i) => { const start = t; t += s.dur; return { ...s, index: i, start, end: t, from: Math.round(start * FPS), frames: Math.round(s.dur * FPS) }; });
  return { scenes, total: t, durationInFrames: Math.round(t * FPS) };
}

module.exports = { FPS, VIDEOS, timeline };
