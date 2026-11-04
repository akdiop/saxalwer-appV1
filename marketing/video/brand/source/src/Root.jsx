import { Composition } from 'remotion';
import { Brand } from './Brand';
import { FPS, VIDEOS, timeline } from './scenes';

export const Root = () => (
  <>
    {VIDEOS.map((v) => (
      <Composition key={v.id} id={v.id.replace(/_/g, '-')} component={Brand} durationInFrames={timeline(v).durationInFrames} fps={FPS} width={v.width} height={v.height} defaultProps={{ video: v }} />
    ))}
  </>
);
