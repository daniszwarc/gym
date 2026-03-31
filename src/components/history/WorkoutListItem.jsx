import { formatDateTime } from '../../lib/dates';
import { formatWeightValue } from '../../lib/volume';

export default function WorkoutListItem({
  workout,
  summary,
  onOpenWorkout,
  prSummary,
}) {
  return (
    <button
      className="w-full rounded-[24px] border border-line bg-panel/80 p-4 text-left shadow-lift transition hover:border-glow/40"
      onClick={() => onOpenWorkout(workout.id)}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/45">
            {formatDateTime(workout.performedAt)}
          </p>
          <h3 className="mt-2 text-lg font-semibold text-white">
            {workout.name || 'Workout'}
          </h3>
        </div>
        <div className="rounded-full border border-glow/20 bg-glow/10 px-3 py-1 text-xs font-medium text-glow">
          {workout.unit}
        </div>
      </div>

      {prSummary?.prExerciseCount ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-200">
            {prSummary.prExerciseCount} PR
            {prSummary.prExerciseCount > 1 ? 's' : ''}
          </span>
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-3 gap-3 text-sm text-white/70">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
            Exercises
          </p>
          <p className="mt-1 text-base font-semibold text-white">
            {summary.exerciseCount}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
            Sets
          </p>
          <p className="mt-1 text-base font-semibold text-white">
            {summary.setCount}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
            Volume
          </p>
          <p className="mt-1 text-base font-semibold text-white">
            {formatWeightValue(summary.totalVolume)}
          </p>
        </div>
      </div>
    </button>
  );
}
