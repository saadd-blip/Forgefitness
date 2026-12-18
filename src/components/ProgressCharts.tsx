"use client";

export interface ChartPoint {
  label: string;
  value: number;
}

export function SimpleLineChart({
  title,
  unit,
  points,
  emptyText = "No records logged yet.",
}: {
  title: string;
  unit: string;
  points: ChartPoint[];
  emptyText?: string;
}) {
  if (points.length === 0) {
    return (
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
        <h3 className="text-sm font-bold text-[#171A19]">{title}</h3>
        <p className="mt-8 text-center text-xs text-[#747B76] pb-6">
          {emptyText}
        </p>
      </div>
    );
  }

  const width = 460;
  const height = 170;
  const padX = 32;
  const padY = 22;

  const vals = points.map((p) => p.value);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const span = maxVal - minVal || 1;

  const coords = points.map((p, i) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (i / (points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((p.value - minVal) / span) * (height - padY * 2);
    return { x, y, ...p };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const latest = points[points.length - 1];

  return (
    <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-[#171A19]">{title}</h3>
        <span className="text-sm font-extrabold text-[#286B52]">
          {latest.value} {unit}
        </span>
      </div>
      <div className="mt-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full min-w-[300px]"
          role="img"
          aria-label={title}
        >
          {/* Baseline grid */}
          <line
            x1={padX}
            y1={height - padY}
            x2={width - padX}
            y2={height - padY}
            stroke="#E6E9E5"
            strokeWidth="1"
          />
          <line
            x1={padX}
            y1={padY}
            x2={width - padX}
            y2={padY}
            stroke="#E6E9E5"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          {coords.length > 1 && (
            <polyline
              fill="none"
              stroke="#286B52"
              strokeWidth="2.5"
              points={polyline}
            />
          )}
          {coords.map((c, idx) => (
            <g key={`${c.label}-${idx}`}>
              <circle cx={c.x} cy={c.y} r="4" fill="#171A19" stroke="#FFFFFF" strokeWidth="1.5" />
              <text
                x={c.x}
                y={height - 5}
                textAnchor="middle"
                fontSize="9"
                fill="#747B76"
              >
                {c.label.slice(5)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export function SimpleBarChart({
  title,
  unit,
  points,
  emptyText = "No records logged yet.",
}: {
  title: string;
  unit: string;
  points: ChartPoint[];
  emptyText?: string;
}) {
  if (points.length === 0) {
    return (
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
        <h3 className="text-sm font-bold text-[#171A19]">{title}</h3>
        <p className="mt-8 text-center text-xs text-[#747B76] pb-6">
          {emptyText}
        </p>
      </div>
    );
  }

  const maxVal = Math.max(...points.map((p) => p.value), 1);

  return (
    <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-[#171A19]">{title}</h3>
        <span className="text-xs font-semibold text-[#747B76]">
          Max: {maxVal} {unit}
        </span>
      </div>
      <div className="mt-4 flex h-36 items-end gap-2 border-b border-[#E6E9E5] pb-2">
        {points.slice(-10).map((p, idx) => {
          const pct = Math.max(8, Math.round((p.value / maxVal) * 100));
          return (
            <div
              key={`${p.label}-${idx}`}
              className="flex flex-1 flex-col items-center justify-end gap-1 h-full"
            >
              <span className="text-[10px] font-semibold text-[#171A19]">
                {p.value}
              </span>
              <div
                className="w-full max-w-[28px] rounded-t bg-[#286B52] transition-all"
                style={{ height: `${pct}%` }}
                title={`${p.label}: ${p.value} ${unit}`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-2">
        {points.slice(-10).map((p, idx) => (
          <div
            key={`lbl-${p.label}-${idx}`}
            className="flex-1 truncate text-center text-[10px] text-[#747B76]"
          >
            {p.label.slice(5)}
          </div>
        ))}
      </div>
    </div>
  );
}
