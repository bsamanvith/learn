// A chapter title that springs in, then fades out. Props can be changed from the CLI:
//   npx remotion render TitleCard out/t.mp4 --props='{"title":"Bayes","subtitle":"Updating beliefs"}'
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fonts, palette} from './palette';

export type TitleCardProps = {title: string; subtitle: string};

export const TitleCard: React.FC<TitleCardProps> = ({title, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  // spring() goes 0 → 1 with a little overshoot; it's the usual way to bring something in.
  const enter = spring({frame, fps, config: {damping: 200}});
  const subEnter = spring({frame: frame - 12, fps, config: {damping: 200}});
  // interpolate() maps a frame range to a value range; clamp so it doesn't run past the ends.
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: palette.bg, justifyContent: 'center', alignItems: 'center', opacity: fadeOut}}>
      <div
        style={{
          fontFamily: fonts.display,
          fontSize: 140,
          color: palette.ink,
          transform: `translateY(${(1 - enter) * 60}px)`,
          opacity: enter,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: fonts.body,
          fontSize: 48,
          color: palette.muted,
          marginTop: 24,
          opacity: subEnter,
        }}
      >
        {subtitle}
      </div>
      <div
        style={{
          marginTop: 48,
          height: 6,
          width: 420 * enter,
          backgroundColor: palette.accent,
          borderRadius: 3,
        }}
      />
    </AbsoluteFill>
  );
};
