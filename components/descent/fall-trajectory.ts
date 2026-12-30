import { poses } from "./fall-artwork";

export type Pose = { x: number; y: number; scale: number; angle: number };
type Beat = Pose & { scroll: number };
type Cue = { start: number; end: number };

export const FALL_PATH_CONFIG = [
  { section: "about", x: 0.7, y: 0.19, mobileX: 0.72, mobileY: 0.22, scale: 1.25, angle: -13 },
  { section: "work", x: 0.8, y: 0.35, mobileX: 0.78, mobileY: 0.38, scale: 1.1, angle: 10 },
  { section: "between-work-and-experience", x: 0.72, y: 0.48, mobileX: 0.68, mobileY: 0.52, scale: 1.07, angle: -4 },
  { section: "experience", x: 0.72, y: 0.72, mobileX: 0.68, mobileY: 0.62, scale: 0.91, angle: -12 },
  { section: "footer-approach", x: 0.5, y: 0.72, mobileX: 0.5, mobileY: 0.7, scale: 1.08, angle: 14 },
] as const;

export type Flight = {
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
  lightweightArtwork: boolean;
  beats: Beat[];
  impact: Beat;
  approach: Beat;
  floor: number;
  cues: Cue[];
};

export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const mix = (start: number, end: number, time: number) => start + (end - start) * time;
export const smoothstep = (value: number) => value * value * (3 - 2 * value);

export function artworkAt(cues: Cue[], scroll: number) {
  const from = cues.findIndex(({ end }) => scroll < end);
  if (from < 0) return { from: poses.length - 1, to: poses.length - 1, progress: 0 };
  const { start, end } = cues[from];
  return { from, to: from + 1, progress: smoothstep(clamp((scroll - start) / (end - start))) };
}

// Interpolate neighboring scroll poses with shared tangents so each turn joins smoothly.
export function glide(beats: Beat[], scroll: number): Pose {
  const index = beats.findIndex((beat) => beat.scroll >= scroll);
  if (index <= 0) return beats[index === 0 ? 0 : beats.length - 1];
  const from = beats[index - 1];
  const to = beats[index];
  const before = beats[index - 2] ?? from;
  const after = beats[index + 1] ?? to;
  const length = to.scroll - from.scroll;
  const t = clamp((scroll - from.scroll) / length);
  const smooth = smoothstep(t);

  function interpolate(key: keyof Pose) {
    const startTangent = (to[key] - before[key]) / (to.scroll - before.scroll) * length;
    const endTangent = (after[key] - from[key]) / (after.scroll - from.scroll) * length;
    return mix(from[key], to[key], smooth) + t * (1 - t)
      * ((1 - t) * startTangent - t * endTangent);
  }

  return { x: interpolate("x"), y: interpolate("y"), scale: interpolate("scale"), angle: interpolate("angle") };
}

type FlightLayout = {
  rect: DOMRectReadOnly;
  floor: DOMRectReadOnly;
  sectionTops: { about: number; work: number; experience: number; contact: number };
  routeBounds?: { start: number; end: number };
  viewportWidth: number;
  viewportHeight: number;
  documentHeight: number;
  scroll: number;
  coarsePointer: boolean;
};

// Convert measured layout into scroll cues. The frame loop uses this snapshot
// until the layout changes, so it does not have to remeasure the page on scroll.
export function createFallTrajectory({
  rect, floor, sectionTops, routeBounds, viewportWidth, viewportHeight, documentHeight, scroll, coarsePointer,
}: FlightLayout): Flight {
  const mobile = viewportWidth <= 700;
  const floorY = floor.top + scroll;
  const floorX = floor.left + floor.width / 2;
  const airWidth = Math.min(mobile ? Math.min(140, viewportWidth * 0.42) : 260, viewportHeight * 0.38);
  const landingWidth = Math.min(mobile ? 148 : 240, viewportHeight * 0.46);
  const airScale = Math.min(0.68, airWidth / rect.width);
  const landingScale = Math.min(0.78, landingWidth / rect.width);
  const bottomImpactAt = Math.max(1, documentHeight - viewportHeight - clamp(viewportHeight * 0.1, 58, 98));
  // On narrow screens the footer is taller than the viewport, so landing at the
  // page bottom would happen while the landing zone is already scrolled out of
  // view. Land as soon as the ground reaches the lower part of the screen instead.
  const visibleFloorImpact = floorY - viewportHeight * 0.7;
  const impactAt = mobile
    ? Math.max(1, Math.min(bottomImpactAt, visibleFloorImpact))
    : bottomImpactAt;
  const approachAt = Math.max(
    impactAt - clamp(viewportHeight * 0.32, 150, 295),
    Math.min((routeBounds?.end ?? 0) + 80, impactAt - 115),
  );
  const aboutBeat = sectionTops.about + viewportHeight * 0.16;
  const workBeat = sectionTops.work + viewportHeight * 0.16;
  const routeStart = routeBounds?.start ?? sectionTops.experience + viewportHeight * 0.1;
  const routeEnd = routeBounds?.end ?? approachAt;
  const experienceBeat = Math.min(sectionTops.experience + viewportHeight * 0.1, routeStart + 60, approachAt - 170);
  const contactBeat = Math.max(sectionTops.contact - viewportHeight * 0.52, (routeBounds?.end ?? -Infinity) + 45);
  const beats: Beat[] = [];

  const add = (at: number, x: number, y: number, scale: number, angle: number) => {
    const previous = beats.at(-1)?.scroll ?? -1;
    beats.push({ scroll: Math.max(previous + 1, at), x, y, scale, angle });
  };
  const addPathPoint = (at: number, point: (typeof FALL_PATH_CONFIG)[number]) => {
    add(
      at,
      viewportWidth * (mobile ? point.mobileX : point.x),
      viewportHeight * (mobile ? point.mobileY : point.y),
      airScale * point.scale,
      point.angle,
    );
  };

  const seatBottom = rect.bottom + scroll;
  const seatX = rect.left + rect.width / 2;
  add(0, seatX, seatBottom, 1, 0);
  add(42, seatX, seatBottom - 42, 1, 0);
  add(118, seatX + viewportWidth * 0.055, seatBottom - 63, 0.88, -10);
  addPathPoint(aboutBeat, FALL_PATH_CONFIG[0]);
  addPathPoint(workBeat, FALL_PATH_CONFIG[1]);
  addPathPoint(mix(workBeat, experienceBeat, 0.56), FALL_PATH_CONFIG[2]);
  addPathPoint(experienceBeat, FALL_PATH_CONFIG[3]);
  addPathPoint(Math.min(contactBeat, approachAt - 72), FALL_PATH_CONFIG[4]);
  add(approachAt, floorX + (mobile ? 22 : 38),
    Math.min(viewportHeight * 0.53, floorY - impactAt - 54), landingScale * 0.92, -9);

  return {
    width: rect.width, height: rect.height, viewportWidth, viewportHeight,
    lightweightArtwork: mobile || coarsePointer,
    beats, floor: floorY, approach: beats[beats.length - 1],
    impact: { scroll: impactAt, x: floorX, y: floorY - impactAt, scale: landingScale, angle: 0 },
    // Pose cues follow section positions on resize.
    cues: [
      { start: 42, end: 116 },
      { start: Math.max(145, aboutBeat * 0.34), end: Math.max(210, aboutBeat * 0.70) },
      { start: mix(aboutBeat, workBeat, 0.62), end: mix(aboutBeat, workBeat, 0.78) },
      { start: mix(workBeat, experienceBeat, 0.21), end: mix(workBeat, experienceBeat, 0.39) },
      { start: mix(workBeat, experienceBeat, 0.64), end: mix(workBeat, experienceBeat, 0.83) },
      { start: mix(routeStart, routeEnd, 0.24), end: mix(routeStart, routeEnd, 0.35) },
      { start: mix(routeStart, routeEnd, 0.41), end: mix(routeStart, routeEnd, 0.49) },
      { start: mix(routeStart, routeEnd, 0.64), end: mix(routeStart, routeEnd, 0.75) },
      // Airborne poses switch at the midpoint of each cue.
      { start: impactAt - 9, end: impactAt + 9 },
    ],
  };
}
