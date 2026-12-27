type Bubble = { x: number; y: number; r: number; delay: number };

/** Bubbles that rise and fade, over and over. Goes inside a scene's <svg>. */
export function Bubbles({ bubbles }: { bubbles: Bubble[] }) {
  return (
    <g fill="none" className="stroke-shoal" strokeWidth="4">
      {bubbles.map(({ x, y, r, delay }) => (
        <circle
          key={`${x} ${y}`}
          cx={x}
          cy={y}
          r={r}
          className="animate-bubble"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </g>
  );
}
