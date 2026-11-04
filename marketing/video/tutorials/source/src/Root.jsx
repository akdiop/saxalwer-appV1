import { Composition } from "remotion";
import { Tutorial } from "./Tutorial";
import { DATA } from "./data";
import { timeline, FPS } from "./timeline";
const Root = () => <>
    {DATA.map((d) => <Composition
  key={d.id}
  id={`${d.id}-${d.slug}`}
  component={Tutorial}
  durationInFrames={timeline(d).durationInFrames}
  fps={FPS}
  width={1080}
  height={1920}
  defaultProps={{ data: d }}
/>)}
  </>;
export {
  Root
};
