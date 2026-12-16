import { continueRender, delayRender, staticFile } from 'remotion';

// Polices locales (licence OFL, voir public/fonts/) : Cormorant Garamond pour
// les titres et Inter pour le texte, comme le demande le playbook.
const faces = [
  ['SaxCormorant', 'fonts/cormorant-garamond-latin-700-normal.woff2', '700'],
  ['SaxCormorant', 'fonts/cormorant-garamond-latin-ext-700-normal.woff2', '700'],
  ['SaxCormorant', 'fonts/cormorant-garamond-latin-600-normal.woff2', '600'],
  ['SaxInter', 'fonts/Inter-Regular.otf', '400'],
  ['SaxInter', 'fonts/Inter-Medium.otf', '500'],
  ['SaxInter', 'fonts/Inter-SemiBold.otf', '600'],
  ['SaxInter', 'fonts/Inter-Bold.otf', '700'],
];

if (typeof document !== 'undefined') {
  const handle = delayRender('fonts');
  Promise.all(faces.map(([family, file, weight]) => { const f = new FontFace(family, `url(${staticFile(file)})`, { weight }); document.fonts.add(f); return f.load(); }))
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
}

export const serif = 'SaxCormorant, Georgia, serif';
export const sans = 'SaxInter, Inter, sans-serif';
