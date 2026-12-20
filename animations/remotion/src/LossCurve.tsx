// A loss curve drawn in SVG, with a dot taking gradient-descent steps along it.
// Everything is a pure function of the frame number, which is what Remotion needs:
// the same frame must always draw the same picture.
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {fonts, palette} from './palette';

const W = 1500;
const H = 760;
const xMin = -3;
const xMax = 4;
const yMax = 9;

const loss = (w: number) => 0.5 * (w - 1) ** 2 + 0.5;
const grad = (w: number) => w - 1;
const sx = (w: number) => ((w - xMin) / (xMax - xMin)) * W;
const sy = (y: number) => H - (y / yMax) * H;

// Precompute the gradient-descent iterates: w ← w − η·L'(w).
const eta = 0.45;
const steps: number[] = [-2.6];
for (let i = 0; i < 8; i++) steps.push(steps[i] - eta * grad(steps[i]));

const curvePath = Array.from({length: 141}, (_, i) => {
  const w = xMin + (i / 140) * (xMax - xMin);
  return `${i === 0 ? 'M' : 'L'}${sx(w).toFixed(1)},${sy(loss(w)).toFixed(1)}`;
}).join(' ');

export const LossCurve: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 0–1 s: draw the curve. After that: one step every 12 frames.
  const draw = interpolate(frame, [0, fps], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const t = Math.max(0, (frame - fps) / 12);
  const i = Math.min(Math.floor(t), steps.length - 2);
  const local = Easing.inOut(Easing.quad)(Math.min(1, t - i));
  const w = steps[i] + (steps[i + 1] - steps[i]) * local;
  const slope = grad(w);

  return (
    <AbsoluteFill style={{backgroundColor: palette.bg, padding: 80}}>
      <div style={{fontFamily: fonts.display, fontSize: 64, color: palette.ink}}>Gradient descent</div>
      <div style={{fontFamily: fonts.mono, fontSize: 36, color: Math.abs(slope) > 0.05 ? palette.bad : palette.good}}>
        w = {w.toFixed(2)}   slope = {slope.toFixed(2)}
      </div>
      <svg width={W} height={H} style={{marginTop: 30, overflow: 'visible'}}>
        <line x1={0} y1={H} x2={W} y2={H} stroke={palette.muted} strokeWidth={3} />
        <path
          d={curvePath}
          fill="none"
          stroke={palette.ink}
          strokeWidth={5}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
        {frame >= fps && (
          <>
            <line x1={sx(w)} y1={H} x2={sx(w)} y2={sy(loss(w))} stroke={palette.muted} strokeDasharray="10 10" strokeWidth={3} />
            <circle cx={sx(w)} cy={sy(loss(w))} r={18} fill={palette.accent} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
