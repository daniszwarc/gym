import { formatDateTime } from '../../lib/dates';
import { formatWeightValue } from '../../lib/volume';

export default function ProgressChart({ points }) {
  if (!points.length) {
    return null;
  }

  const chartWidth = 320;
  const chartHeight = 180;
  const padding = 16;
  const maxWeight = Math.max(...points.map((point) => point.heaviestWeight), 1);
  const minWeight = Math.min(...points.map((point) => point.heaviestWeight), 0);
  const weightRange = Math.max(maxWeight - minWeight, 1);

  const chartPoints = points.map((point, index) => {
    const x =
      padding +
      (index * (chartWidth - padding * 2)) / Math.max(points.length - 1, 1);
    const y =
      chartHeight -
      padding -
      ((point.heaviestWeight - minWeight) / weightRange) *
        (chartHeight - padding * 2);

    return { ...point, x, y };
  });

  const path = chartPoints
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
    )
    .join(' ');

  return (
    <div className="rounded-[24px] border border-line bg-panel/80 p-4 shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
            Recent Trend
          </p>
          <h3 className="mt-2 text-xl font-semibold text-white">
            Heaviest set by workout
          </h3>
        </div>
        <div className="rounded-full border border-glow/20 bg-glow/10 px-3 py-1 text-xs text-glow">
          Last {points.length}
        </div>
      </div>

      <svg
        className="mt-4 w-full"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        aria-label="Exercise progress chart"
        role="img"
      >
        <defs>
          <linearGradient id="progress-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(110, 231, 183, 0.35)" />
            <stop offset="100%" stopColor="rgba(110, 231, 183, 0.02)" />
          </linearGradient>
        </defs>

        <path
          d={`${path} L ${chartPoints[chartPoints.length - 1].x.toFixed(2)} ${chartHeight - padding} L ${chartPoints[0].x.toFixed(2)} ${chartHeight - padding} Z`}
          fill="url(#progress-fill)"
        />
        <path
          d={path}
          fill="none"
          stroke="#6EE7B7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />

        {chartPoints.map((point) => (
          <circle
            key={point.workoutId}
            cx={point.x}
            cy={point.y}
            fill="#08120f"
            r="5"
            stroke="#fb923c"
            strokeWidth="3"
          />
        ))}
      </svg>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {points.map((point) => (
          <div
            key={point.workoutId}
            className="rounded-2xl border border-line bg-ink/50 px-3 py-3"
          >
            <p className="text-sm font-medium text-white">
              {formatWeightValue(point.heaviestWeight)} {point.unit}
            </p>
            <p className="mt-1 text-xs text-white/55">
              {point.repsAtHeaviest} reps in {point.workoutName}
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-white/40">
              {formatDateTime(point.performedAt)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
