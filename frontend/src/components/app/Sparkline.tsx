export default function Sparkline({ values, className = '' }: { values: number[]; className?: string }) {
  const width = 72;
  const height = 24;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
  const points = values.map((v, i) => {
    const x = pad + i * step;
    const y = pad + (height - pad * 2) * (1 - (v - min) / span);
    return `${x},${y}`;
  });
  const [lastX, lastY] = points[points.length - 1].split(',').map(Number);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className}>
      <polyline points={points.join(' ')} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r="2" fill="currentColor" />
    </svg>
  );
}
