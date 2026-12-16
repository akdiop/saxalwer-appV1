import { Composition } from 'remotion';
import { Community } from './Community';
import { FPS, VIDEOS, timeline } from './scenes';

export const Root = () => (
  <>
    {VIDEOS.map((v) => (
      <Composition key={v.id} id={v.id.replace(/_/g, '-')} component={Community} durationInFrames={timeline(v).durationInFrames} fps={FPS} width={v.width} height={v.height} defaultProps={{ video: v }} />
    ))}
  </>
);
