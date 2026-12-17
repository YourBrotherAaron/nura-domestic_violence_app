/**
 * Animated how-tos for the two gestures in the cover app, shown on setup's "Your private way in"
 * cards (the same drawings as the prototype's screens/illustrations.tsx).
 * Both draw a small phone with the cover app on it: title on the backdrop, the habits,
 * the card with the progress ring, nav bar. Each loops every 7 seconds. With reduce motion on, each shows one still
 * frame: the finger on the ring.
 *
 * The timings are the prototype's CSS keyframes, as fractions of the 7 s loop.
 */
import { useEffect, useState, type ComponentType } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';

const LOOP_MS = 7000;

/**
 * Web only: keeps two props off the DOM element, because React warns about them there.
 * `collapsable` is added by Animated and only means something on native; `translateY` is
 * passed on as the standard svg `transform` instead. Native gets the component unchanged.
 */
function forWeb<P extends object>(Shape: ComponentType<P>): ComponentType<P> {
  if (Platform.OS !== 'web') return Shape;
  return function WebSafeShape(props: P) {
    const { collapsable, translateY, ...rest } = props as P & { collapsable?: boolean; translateY?: number };
    const move = translateY == null ? null : { transform: `translate(0 ${translateY})` };
    return <Shape {...(rest as unknown as P)} {...move} />;
  };
}

const AnimatedG = Animated.createAnimatedComponent(forWeb(G));
const AnimatedCircle = Animated.createAnimatedComponent(forWeb(Circle));

// Progress ring in the drawing: centre (56, 159), radius 9, so its length is 2πr ≈ 56.5. Drawn 4 of 6 done.
const RING = 56.5;
const RX = 56;
const RY = 159;
// Hold arc around the ring: radius 13, so its length is 2πr ≈ 81.7.
const ARC = 81.7;

/** 0 -> 1 every 7 s, or a fixed point of the loop when reduce motion is on. */
function useLoop(still: number) {
  const [t] = useState(() => new Animated.Value(still));
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
  }, []);
  useEffect(() => {
    if (reduce) {
      t.setValue(still);
      return;
    }
    t.setValue(0);
    // useNativeDriver: false, because svg props (opacity, strokeDashoffset) are animated
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: LOOP_MS, easing: Easing.linear, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [reduce, still, t]);
  return t;
}

/** Keyframes as [fraction of the loop, value] pairs. */
const at = (t: Animated.Value, frames: [number, number][]) =>
  t.interpolate({ inputRange: frames.map((f) => f[0]), outputRange: frames.map((f) => f[1]), extrapolate: 'clamp' });

/** Shows from `on` until 94 %, gone by 98 % (the dots under the phone and the end marks). */
const showFrom = (t: Animated.Value, on: number) =>
  at(t, [
    [0, 0],
    [on - 0.001, 0],
    [on, 1],
    [0.94, 1],
    [0.98, 0],
    [1, 0],
  ]);

/** The phone and the cover app on it, shared by both drawings. */
function CoverPhone({ cover }: { cover: string }) {
  const { colors: c, ui, coverBackdrop, coverDesign } = useNuraTheme();
  const grouped = coverDesign === 'nura';
  const rows = [50, 67, 84, 101, 118];
  return (
    <>
      <Rect x={30} y={10} width={100} height={200} rx={16} fill={c.surface} stroke={c.onSurface} strokeWidth={2} />
      {coverBackdrop === 'on' && <Path d="M31 59V26a15 15 0 0 1 15-15h68a15 15 0 0 1 15 15v33z" fill={ui.coverBackdrop} />}
      <Rect x={70} y={16} width={20} height={4} rx={2} fill={c.onSurface} />
      <SvgText x={42} y={40} fontSize={11} fontWeight="bold" fill={c.onSurface}>
        {cover}
      </SvgText>
      <Rect x={40} y={RY - 17} width={80} height={34} rx={6} fill="none" stroke={c.outlineVar} strokeWidth={1.2} />
      <Circle cx={RX} cy={RY} r={9} fill="none" stroke={c.containerHigh} strokeWidth={3} />
      <Circle
        cx={RX}
        cy={RY}
        r={9}
        fill="none"
        stroke={c.primary}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={RING}
        strokeDashoffset={RING / 3}
        transform={`rotate(-90 ${RX} ${RY})`}
      />
      <SvgText x={RX} y={RY + 2} textAnchor="middle" fontSize={5.5} fontWeight="bold" fill={c.onSurface}>
        4/6
      </SvgText>
      <Rect x={72} y={RY - 6} width={38} height={4} rx={2} fill={c.outlineVar} />
      <Rect x={72} y={RY + 2} width={26} height={3} rx={1.5} fill={c.containerHigh} />
      {/* the habits: one card with dividers and square checks (A), or a card each with round checks (B) */}
      {grouped && <Rect x={40} y={50} width={80} height={85} rx={6} fill={c.surface} stroke={c.outlineVar} strokeWidth={1.2} />}
      {rows.map((y, i) => {
        const check = { fill: i < 4 ? c.primary : 'none', stroke: i < 4 ? c.primary : c.onSurfaceVar, strokeWidth: 1 };
        return (
          <G key={y}>
            {!grouped && <Rect x={40} y={y + 1} width={80} height={15} rx={5} fill={c.surface} stroke={c.outlineVar} strokeWidth={1} />}
            {grouped && i > 0 && <Line x1={55} y1={y} x2={116} y2={y} stroke={c.outlineVar} strokeWidth={0.8} />}
            <Circle cx={48} cy={y + 8.5} r={3} fill={c.primary} />
            <Rect x={55} y={y + 7} width={[34, 40, 26, 30, 36][i]} height={3} rx={1.5} fill={c.onSurfaceVar} />
            {grouped ? <Rect x={108} y={y + 5.5} width={6} height={6} rx={1} {...check} /> : <Circle cx={111} cy={y + 8.5} r={3.2} {...check} />}
          </G>
        );
      })}
      <Line x1={31} y1={186} x2={129} y2={186} stroke={c.containerHigh} strokeWidth={1} />
      {[43, 68, 92, 117].map((x, i) => (
        <Rect key={x} x={x - 3.5} y={193} width={7} height={7} rx={2} fill={i === 0 ? c.onSurface : 'none'} stroke={c.onSurface} strokeWidth={1} />
      ))}
    </>
  );
}

/** Finger coming in from the lower right, its tip at the ring. `y` moves it along itself (0 = on the ring). */
function Finger({ y, opacity }: { y: Animated.AnimatedInterpolation<number>; opacity: Animated.AnimatedInterpolation<number> }) {
  const { colors: c } = useNuraTheme();
  return (
    <G transform={`translate(${RX + 1} ${RY + 2}) rotate(-45)`}>
      <AnimatedG opacity={opacity} translateY={y}>
        <Rect x={-11} y={-2} width={22} height={110} rx={11} fill={c.surface} stroke={c.onSurface} strokeWidth={2} />
        <Rect x={-6.5} y={3} width={13} height={15} rx={5.5} fill="none" stroke={c.onSurface} strokeWidth={1.3} />
        <Line x1={-7} y1={34} x2={7} y2={34} stroke={c.onSurface} strokeWidth={1.2} strokeLinecap="round" />
      </AnimatedG>
    </G>
  );
}

/** Three dots under the phone that fill one by one: taps in one drawing, seconds in the other. */
function Counter({ t, on }: { t: Animated.Value; on: [number, number, number] }) {
  const { colors: c } = useNuraTheme();
  return (
    <>
      {[68, 80, 92].map((x, i) => (
        <G key={x}>
          <Circle cx={x} cy={222} r={3.5} fill="none" stroke={c.onSurface} strokeWidth={1.2} />
          <AnimatedCircle cx={x} cy={222} r={3.5} fill={c.onSurface} opacity={showFrom(t, on[i])} />
        </G>
      ))}
    </>
  );
}

/** The way in: a finger taps the progress ring 3 times (a ripple and a dot for each), then Nura opens. */
export function TapRingArt({ cover }: { cover: string }) {
  const { colors: c } = useNuraTheme();
  const t = useLoop(0.16);
  const fingerY = at(t, [
    [0, 150],
    [0.04, 150],
    [0.12, 10],
    [0.16, 0],
    [0.19, 10],
    [0.23, 0],
    [0.26, 10],
    [0.3, 0],
    [0.34, 10],
    [0.44, 150],
    [1, 150],
  ]);
  const fingerOpacity = at(t, [
    [0, 0],
    [0.04, 0],
    [0.08, 1],
    [0.34, 1],
    [0.44, 0],
    [1, 0],
  ]);
  // one ripple per tap: appears at half strength and grows out to nothing
  const tapsAt = [0.16, 0.23, 0.3];
  const ripple: [number, number][] = [[0, 0]];
  const rippleScale: [number, number][] = [[0, 0.6]];
  tapsAt.forEach((s) => {
    ripple.push([s - 0.001, 0], [s, 0.5], [s + 0.04, 0]);
    rippleScale.push([s - 0.001, 0.6], [s, 0.8], [s + 0.04, 1.6]);
  });
  ripple.push([1, 0]);
  rippleScale.push([1, 1.6]);
  const nura = at(t, [
    [0, 0],
    [0.38, 0],
    [0.43, 1],
    [0.92, 1],
    [0.98, 0],
    [1, 0],
  ]);

  return (
    <Svg
      viewBox="0 0 160 232"
      width="100%"
      height="100%"
      accessibilityRole="image"
      accessibilityLabel={`Animation: a finger taps the progress ring in ${cover} 3 times, then Nura opens`}>
      <Defs>
        <ClipPath id="ti-screen">
          <Rect x={31} y={11} width={98} height={198} rx={15} />
        </ClipPath>
      </Defs>
      <CoverPhone cover={cover} />
      <G transform={`translate(${RX} ${RY})`}>
        <AnimatedG scale={at(t, rippleScale)} opacity={at(t, ripple)}>
          <Circle r={13} fill="none" stroke={c.onSurface} strokeWidth={1.5} />
        </AnimatedG>
      </G>
      {/* Nura opens: title, a few rows, the three capture buttons in the action colour */}
      <AnimatedG opacity={nura} clipPath="url(#ti-screen)">
        <Rect x={31} y={11} width={98} height={198} fill={c.surface} />
        <Rect x={70} y={16} width={20} height={4} rx={2} fill={c.onSurface} />
        <SvgText x={42} y={44} fontSize={13} fontWeight="bold" fill={c.onSurface}>
          Nura
        </SvgText>
        {[58, 78, 98].map((y) => (
          <Rect key={y} x={42} y={y} width={76} height={16} rx={5} fill="none" stroke={c.outlineVar} strokeWidth={1.2} />
        ))}
        {[140, 156, 172].map((y) => (
          <Rect key={y} x={42} y={y} width={76} height={12} rx={6} fill={c.action} />
        ))}
        <Line x1={31} y1={192} x2={129} y2={192} stroke={c.containerHigh} strokeWidth={1} />
      </AnimatedG>
      <Finger y={fingerY} opacity={fingerOpacity} />
      <Counter t={t} on={[0.16, 0.23, 0.3]} />
    </Svg>
  );
}

/**
 * The hidden recording: a finger presses the progress ring and keeps holding it. An arc around
 * the ring fills over 3 seconds and a dot fills each second; then the ring turns orange and a
 * small "rec" mark shows the recording has started, the finger lets go, and the cover app stays on screen (Nura never opens).
 */
export function HoldRingArt({ cover }: { cover: string }) {
  const { colors: c, ui } = useNuraTheme();
  const t = useLoop(0.3);
  const fingerY = at(t, [
    [0, 150],
    [0.04, 150],
    [0.12, 10],
    [0.14, 0],
    [0.6, 0],
    [0.64, 10],
    [0.74, 150],
    [1, 150],
  ]);
  const fingerOpacity = at(t, [
    [0, 0],
    [0.04, 0],
    [0.08, 1],
    [0.64, 1],
    [0.74, 0],
    [1, 0],
  ]);
  const arcOffset = at(t, [
    [0, ARC],
    [0.14, ARC],
    [0.57, 0],
    [1, 0],
  ]);
  const arcOpacity = at(t, [
    [0, 0],
    [0.14, 0],
    [0.141, 1],
    [0.57, 1],
    [0.62, 0],
    [1, 0],
  ]);

  return (
    <Svg
      viewBox="0 0 160 232"
      width="100%"
      height="100%"
      accessibilityRole="image"
      accessibilityLabel={`Animation: a finger holds the progress ring in ${cover} for 3 seconds, and a recording starts in secret`}>
      <CoverPhone cover={cover} />
      <AnimatedCircle
        cx={RX}
        cy={RY}
        r={13}
        fill="none"
        stroke={c.onSurface}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeDasharray={ARC}
        strokeDashoffset={arcOffset}
        opacity={arcOpacity}
        transform={`rotate(-90 ${RX} ${RY})`}
      />
      <AnimatedCircle
        cx={RX}
        cy={RY}
        r={9}
        fill="none"
        stroke={ui.coverFocus}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={RING}
        strokeDashoffset={RING / 3}
        opacity={showFrom(t, 0.58)}
        transform={`rotate(-90 ${RX} ${RY})`}
      />
      <AnimatedG opacity={showFrom(t, 0.58)}>
        <Circle cx={103} cy={18} r={2} fill={c.onSurface} />
        <SvgText x={107} y={20} fontSize={6} fontWeight="600" fill={c.onSurface}>
          rec
        </SvgText>
      </AnimatedG>
      <Finger y={fingerY} opacity={fingerOpacity} />
      <Counter t={t} on={[0.283, 0.426, 0.57]} />
    </Svg>
  );
}
