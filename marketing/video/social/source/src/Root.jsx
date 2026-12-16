import { Composition, Still } from 'remotion';
import { Cover, Social } from './Social';
import { FPS, VIDEOS, timeline } from './scenes';

export const Root = () => (
  <>
    {VIDEOS.map((v) => (
      <Composition key={v.id} id={v.id.replace(/_/g, '-')} component={Social} durationInFrames={timeline(v).durationInFrames} fps={FPS} width={1080} height={1920} defaultProps={{ video: v }} />
    ))}
    {VIDEOS.map((v) => (
      <Still key={`c-${v.id}`} id={`cover-${v.id.replace(/_/g, '-')}`} component={Cover} width={1080} height={1920} defaultProps={{ video: v }} />
    ))}
  </>
);
