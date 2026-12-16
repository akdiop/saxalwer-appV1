import { continueRender, delayRender, staticFile } from "remotion";
const faces = [
  ["SaxPlayfair", "fonts/playfair-display-latin-700-normal.woff2", "700"],
  ["SaxPlayfair", "fonts/playfair-display-latin-ext-700-normal.woff2", "700"],
  ["SaxInter", "fonts/Inter-Regular.otf", "400"],
  ["SaxInter", "fonts/Inter-Medium.otf", "500"],
  ["SaxInter", "fonts/Inter-SemiBold.otf", "600"],
  ["SaxInter", "fonts/Inter-Bold.otf", "700"]
];
if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    faces.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, { weight });
      document.fonts.add(face);
      return face.load();
    })
  ).then(() => continueRender(handle)).catch(() => continueRender(handle));
}
const serif = "SaxPlayfair, Georgia, serif";
const sans = "SaxInter, Inter, sans-serif";
export {
  sans,
  serif
};
