import { Composition } from 'remotion';
import { Pitch } from './Pitch';
import { FPS, VIDEOS, timeline } from './scenes';

export const Root = () => (
  <>
    {VIDEOS.map((v) => (
      <Composition key={v.id} id={v.id.replace(/_/g, '-')} component={Pitch} durationInFrames={timeline(v).durationInFrames} fps={FPS} width={1920} height={1080} defaultProps={{ video: v }} />
    ))}
  </>
);
