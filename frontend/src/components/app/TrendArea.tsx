'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { animate } from 'animejs';

function smoothLine(points: [number, number][]) {
  if (points.length < 2) return '';
  const d: string[] = [`M ${points[0][0]},${points[0][1]}`];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 === points.length ? i + 1 : i + 2];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d.push(`C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2[0]},${p2[1]}`);
  }
  return d.join(' ');
}

export default function TrendArea({
  values,
  labels,
  pointLabels,
  height = 180,
}: {
  values: number[];
  labels: string[];
  /** Full-length label per data point (for the hover tooltip), independent of the sparser axis `labels`. */
  pointLabels?: string[];
  height?: number;
}) {
  const width = 640;
  const padX = 18;
  const padTop = 18;
  const padBottom = 28;
  const lineRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const fillId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const plotH = height - padTop - padBottom;
  const step = values.length > 1 ? (width - padX * 2) / (values.length - 1) : 0;

  const points: [number, number][] = values.map((v, i) => {
    const x = padX + i * step;
    const y = padTop + plotH - ((v - min) / span) * plotH;
    return [x, y];
  });

  const linePath = smoothLine(points);
  const areaPath = `${linePath} L ${points[points.length - 1][0]},${height - padBottom} L ${points[0][0]},${
    height - padBottom
  } Z`;
  const [lastX, lastY] = points[points.length - 1];

  useEffect(() => {
    const line = lineRef.current;
    const dot = dotRef.current;
    if (!line) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const length = line.getTotalLength();
    if (reduced) {
      line.style.strokeDasharray = 'none';
      if (dot) animate(dot, { scale: [1, 1.3, 1], duration: 2200, loop: true, ease: 'inOutSine' });
      return;
    }
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;
    const anim = animate(line, {
      strokeDashoffset: [length, 0],
      duration: 1000,
      ease: 'outQuad',
    });
    let pulse: ReturnType<typeof animate> | undefined;
    if (dot) {
      dot.style.opacity = '0';
      animate(dot, { opacity: [0, 1], duration: 300, delay: 950 });
      pulse = animate(dot, { scale: [1, 1.35, 1], duration: 2200, loop: true, delay: 1000, ease: 'inOutSine' });
    }
    return () => {
      anim.revert();
      pulse?.revert();
    };
  }, [linePath]);

  function indexFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return null;
    const fraction = (clientX - rect.left) / rect.width;
    const xUser = fraction * width;
    const idx = Math.round((xUser - padX) / (step || 1));
    return Math.min(values.length - 1, Math.max(0, idx));
  }

  function handlePointerMove(e: React.PointerEvent<SVGRectElement>) {
    const idx = indexFromClientX(e.clientX);
    if (idx !== null) setHoverIdx(idx);
  }

  function handlePointerLeave(e: React.PointerEvent<SVGRectElement>) {
    if (e.pointerType === 'mouse') setHoverIdx(null);
  }

  const hover = hoverIdx !== null ? points[hoverIdx] : null;
  const hoverLabel = hoverIdx !== null ? (pointLabels ?? labels)[hoverIdx] : undefined;
  const hoverValue = hoverIdx !== null ? values[hoverIdx] : undefined;
  const hoverLeftPct = hover ? Math.min(92, Math.max(8, (hover[0] / width) * 100)) : 0;

  return (
    <div className="w-full">
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full touch-none"
          style={{ height }}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={fillId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2B7F5C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2B7F5C" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={padX}
              x2={width - padX}
              y1={padTop + plotH * f}
              y2={padTop + plotH * f}
              stroke="#000"
              strokeOpacity="0.04"
              strokeWidth="1"
            />
          ))}
          <path d={areaPath} fill={`url(#${fillId})`} />
          <path ref={lineRef} d={linePath} fill="none" stroke="#2B7F5C" strokeWidth="2.5" strokeLinecap="round" />
          <circle ref={dotRef} cx={lastX} cy={lastY} r="5.5" fill="#2B7F5C" stroke="white" strokeWidth="2" />

          {hover && (
            <g className="pointer-events-none">
              <line x1={hover[0]} x2={hover[0]} y1={padTop} y2={height - padBottom} stroke="#2B7F5C" strokeOpacity="0.35" strokeWidth="1.5" />
              <circle cx={hover[0]} cy={hover[1]} r="5" fill="white" stroke="#2B7F5C" strokeWidth="2.5" />
            </g>
          )}

          <rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="transparent"
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="cursor-crosshair"
          />
        </svg>

        {hover && hoverLabel !== undefined && (
          <div
            className="pointer-events-none absolute top-0 -translate-y-[calc(100%+10px)] rounded-[10px] border border-black/[0.06] bg-white px-3 py-2 text-xs shadow-[0_8px_20px_-8px_rgba(16,24,40,0.25)]"
            style={{ left: `${hoverLeftPct}%`, transform: 'translate(-50%, calc(-100% - 10px))' }}
          >
            <p className="font-semibold text-ink">{hoverValue}</p>
            <p className="text-[10px] text-ink-faint">{hoverLabel}</p>
          </div>
        )}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-ink-faint">
        {labels.map((l, i) => (
          <span key={i} className={i === labels.length - 1 ? 'font-medium text-ink-secondary' : ''}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}
