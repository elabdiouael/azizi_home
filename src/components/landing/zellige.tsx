/**
 * Zellige geometry shared by the storefront: the khatam (eight-pointed star made of
 * two squares) and a lattice of them. Pure SVG, no client JS.
 */

export const KHATAM_CLIP_ID = "khatam-clip";

/** khatam outline in a unit box: outer points every 45°, inner corners where the two squares cross */
export function khatamPoints(cx = 0.5, cy = 0.5, R = 0.5): string {
  const r = (R * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(4)},${(cy + rad * Math.sin(a)).toFixed(4)}`);
  }
  return pts.join(" ");
}

const STAR = khatamPoints();

/** Defines #khatam-clip (objectBoundingBox clip) and #khatam-shape (reusable outline). */
export function KhatamClipDef() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <clipPath id={KHATAM_CLIP_ID} clipPathUnits="objectBoundingBox">
          <polygon points={STAR} />
        </clipPath>
        <polygon id="khatam-shape" points={STAR} />
      </defs>
    </svg>
  );
}

/** A quiet lattice of khatams and the crosses between them, drawn in currentColor. */
export function ZelligeLattice({ className, id = "zellige-lattice" }: { className?: string; id?: string }) {
  const star = khatamPoints(0.5, 0.5, 0.36);
  const corner = (cx: number, cy: number) => khatamPoints(cx, cy, 0.36);
  return (
    <svg aria-hidden="true" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={id} width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(1.2)">
          <g transform="scale(120)" fill="none" stroke="currentColor" strokeWidth={1.6 / 120}>
            <polygon points={star} />
            {[
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
            ].map(([x, y]) => (
              <polygon key={`${x}${y}`} points={corner(x, y)} />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Small solid khatam used as a bullet / separator. */
export function KhatamGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1 1" className={className}>
      <polygon points={STAR} fill="currentColor" />
    </svg>
  );
}
