// Every video ("composition") is listed here. Its id is the name you render:
//   npx remotion render TitleCard out/title.mp4
import {Composition} from 'remotion';
import {LossCurve} from './LossCurve';
import {TitleCard, type TitleCardProps} from './TitleCard';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TitleCard"
        component={TitleCard}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{title: 'Gradient descent', subtitle: 'Walking downhill, one step at a time'} satisfies TitleCardProps}
      />
      <Composition id="LossCurve" component={LossCurve} durationInFrames={180} fps={30} width={1920} height={1080} />
    </>
  );
};
