// A pulli (dot) kolam drawn procedurally: a grid of dots with a single
// interlaced line looping around them, as drawn on Tamil Nadu thresholds.
// Decorative only, so it is hidden from assistive technology.
export default function Kolam({ size = 7, className = '', animate = true, stroke = '#C6A66B' }) {
  const gap = 40;
  const pad = 24;
  const dim = (size - 1) * gap + pad * 2;
  const c = (i) => pad + i * gap;
  const r = gap / 2;
  const mid = (size - 1) / 2;
  const dots = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) if (Math.abs(x - mid) + Math.abs(y - mid) <= mid) dots.push([c(x), c(y)]);

  // Diamond rings (concentric, rotated squares) passing between dots, with a lobe at each corner.
  const rings = [];
  for (let k = 0; k <= mid; k++) {
    const d = (k + 0.5) * gap;
    const cx = c(mid);
    const lobe = r * 0.9;
    rings.push(
      `M ${cx} ${cx - d} ` +
        `Q ${cx + d / 2 + lobe / 2} ${cx - d / 2 - lobe / 2} ${cx + d} ${cx} ` +
        `Q ${cx + d / 2 + lobe / 2} ${cx + d / 2 + lobe / 2} ${cx} ${cx + d} ` +
        `Q ${cx - d / 2 - lobe / 2} ${cx + d / 2 + lobe / 2} ${cx - d} ${cx} ` +
        `Q ${cx - d / 2 - lobe / 2} ${cx - d / 2 - lobe / 2} ${cx} ${cx - d} Z`,
    );
  }
  const petals = [];
  const cx = c(mid);
  const reach = (mid + 0.5) * gap;
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const tx = cx + dx * (reach + r * 0.9);
    const ty = cx + dy * (reach + r * 0.9);
    petals.push(`M ${cx + dx * (reach - r)} ${cx + dy * (reach - r)} C ${tx + dy * r} ${ty - dx * r} ${tx - dy * r} ${ty + dx * r} ${cx + dx * (reach - r)} ${cx + dy * (reach - r)}`);
  }

  return (
    <svg viewBox={`0 0 ${dim} ${dim}`} className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {[...rings, ...petals].map((d, i) => (
          <path key={i} d={d} pathLength="1" className={animate ? 'kolam-line' : undefined} style={animate ? { animationDelay: `${0.15 + i * 0.12}s` } : undefined} />
        ))}
      </g>
      <g fill={stroke}>
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" className={animate ? 'kolam-dot' : undefined} style={animate ? { animationDelay: `${i * 0.015}s` } : undefined} />
        ))}
      </g>
    </svg>
  );
}
