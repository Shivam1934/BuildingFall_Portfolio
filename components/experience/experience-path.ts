export const experiencePathSize = { width: 1000, height: 1080 };
export const experienceWaypoints = [
  { x: 700, y: 135 },
  { x: 380, y: 405 },
  { x: 660, y: 675 },
  { x: 600, y: 945 },
];

const curves = [
  [720, 46, 708, 102, 700, 135],
  [690, 228, 390, 260, 380, 405],
  [370, 540, 675, 530, 660, 675],
  [650, 780, 605, 850, 600, 945],
  [595, 990, 600, 1045, 600, 1080],
];

export const mobileRouteInset = 23;

export function experiencePath(width: number, height: number, mobile = false) {
  if (mobile) {
    const x = width - mobileRouteInset;
    const row = height / experienceWaypoints.length;
    return `M${x + 5} 0 C${x + 5} ${row * .15} ${x} ${row * .3} ${x} ${row * .5}`
      + experienceWaypoints.map((_, index) => {
        const from = row * (index + .5);
        const to = Math.min(height, from + row);
        const bend = x + (index % 2 === 0 ? -8 : 8);
        return `C${bend} ${from + (to - from) / 3} ${bend} ${to - (to - from) / 3} ${x} ${to}`;
      }).join("");
  }

  const scaleX = width / experiencePathSize.width;
  const scaleY = height / experiencePathSize.height;
  return `M${720 * scaleX} 0` + curves.map(([x1, y1, x2, y2, x, y]) =>
    `C${x1 * scaleX} ${y1 * scaleY} ${x2 * scaleX} ${y2 * scaleY} ${x * scaleX} ${y * scaleY}`,
  ).join("");
}
