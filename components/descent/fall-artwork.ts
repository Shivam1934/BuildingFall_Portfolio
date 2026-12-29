import { portrait } from "../../content/portfolio";

export const canvasWidth = 560;
export const canvasHeight = Math.round(canvasWidth * portrait.height / portrait.width);
export const canvasPad = 46;
// Head and hand positions are normalized to each sprite (x=left→right, y=top→bottom).
// release  = falling backward arms wide
// glide    = floating arm stretched out
// roll     = tumbling legs up hands splayed
// bracing  = falling flat body extended
// landing  = crouching low hand on ground
// seated   = sitting in chair with yo-yo (982x807 image, 686x819 canvas ratio)
const release    = { name: "release", src: "/images/my-char-release.webp",  head: 0.08, hand: [0.72, 0.30], string: 56, swing: -9  } as const;
const spaceGlide = { name: "glide",   src: "/images/my-char-glide.webp",    head: 0.14, hand: [0.80, 0.42], string: 66, swing: 15  } as const;
export const poses = [
  { name: "seated",  src: "",                                        head: 0.22, hand: [0.26, 0.40], string: 46, swing: 0   },
  release,
  spaceGlide,
  { name: "roll",    src: "/images/my-char-roll.webp",             head: 0.10, hand: [0.72, 0.28], string: 73, swing: -14 },
  { name: "glide",   src: "/images/my-char-bracing.webp",          head: 0.16, hand: [0.75, 0.38], string: 66, swing: 5   },
  { name: "release", src: "/images/my-char-kick.webp",             head: 0.16, hand: [0.75, 0.38], string: 56, swing: -16 },
  { name: "bank",    src: "/images/my-char-bracing.webp",          head: 0.16, hand: [0.75, 0.38], string: 61, swing: -16 },
  { name: "tumble",  src: "/images/my-char-tumble2.webp",           head: 0.10, hand: [0.72, 0.28], string: 50, swing: 15  },
  { name: "glide",   src: "/images/my-char-shout.webp",            head: 0.14, hand: [0.80, 0.42], string: 66, swing: 9   },
  { name: "landing", src: "/images/my-char-landing.webp",          head: 0.10, hand: [0.42, 0.52], string: 45, swing: -25 },
] as const;
export const expressionScale = { seated: 0, release: 0.10, glide: 0, roll: 0.13, bank: 0.15, tumble: 0.07, landing: 0 };
type ArtPlacement = { image: HTMLImageElement; offsetY: number; headShift: number };
export const baselineOffset = (index: number) => poses[index].name === "landing" ? 0.064 : 0;

const clampUnit = (value: number) => Math.max(0, Math.min(1, value));

// Let the upper body lead the legs during a pose change. A soft band keeps
// the two silhouettes from appearing as two people across the entire frame.
export function poseBlend(progress: number, height: number, bandWidth: number) {
  const mixture = clampUnit((progress - height * (1 - bandWidth)) / bandWidth);
  return mixture * mixture * (3 - 2 * mixture);
}

// Let the upper torso flex while the shoes hold their positions.
export function bendAt(height: number, amount: number) {
  const weight = clampUnit((0.68 - height) / 0.58);
  return amount * weight * weight * (3 - 2 * weight);
}

// No chair pixels to clip around — full rectangle covers the whole transparent PNG.
export const seatedCutout = "M0 0H686V819H0Z";

export function paintPortrait(
  context: CanvasRenderingContext2D,
  from: ArtPlacement,
  to: ArtPlacement,
  silhouette: Path2D,
  cutSeated: boolean,
  progress: number,
  bend: number,
  bandWidth: number,
) {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvasWidth + 2 * canvasPad, canvasHeight);

  function paint({ image, offsetY, headShift }: ArtPlacement, incoming: boolean) {
    context.save();
    if (cutSeated && !incoming) {
      context.setTransform(canvasWidth / portrait.width, 0, 0, canvasHeight / portrait.height, canvasPad, 0);
      context.clip(silhouette);
    }
    const shiftY = offsetY * canvasHeight;
    const flex = headShift + (cutSeated && !incoming ? 0 : bend);
    if (progress === 0 && flex === 0) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(image, canvasPad, shiftY, canvasWidth, canvasHeight);
      context.restore();
      return;
    }

    context.globalCompositeOperation = incoming ? "lighter" : "source-over";
    const ratio = image.naturalHeight / canvasHeight;
    // Horizontal bands let the silhouette bend and blend without stretching the whole sprite.
    const band = progress === 0 ? 28 : 10;
    for (let top = 0; top < canvasHeight; top += band) {
      const height = Math.min(band, canvasHeight - top);
      const row = top / canvasHeight;
      const blend = poseBlend(progress, (top + height / 2) / canvasHeight, bandWidth);
      const alpha = incoming ? blend : 1 - blend;
      if (alpha < 0.004) continue;
      const sourceTop = Math.max(0, top - shiftY);
      const drawTop = Math.max(top, shiftY);
      const drawHeight = Math.min(top + height - drawTop, canvasHeight - sourceTop);
      if (drawHeight <= 0) continue;
      context.globalAlpha = alpha;
      const shift = bendAt(row, flex);
      const shear = (bendAt((top + height) / canvasHeight, flex) - shift) / height;
      context.setTransform(1, 0, shear, 1, canvasPad + shift - shear * top, 0);
      context.drawImage(image, 0, sourceTop * ratio, image.naturalWidth, drawHeight * ratio, 0, drawTop, canvasWidth, drawHeight);
    }
    context.restore();
  }

  paint(from, false);
  if (progress > 0) paint(to, true);
}
