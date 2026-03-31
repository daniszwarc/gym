import { getExerciseVolume } from '../../lib/stats';
import { formatWeightValue } from '../../lib/volume';
import PrimaryButton from '../common/PrimaryButton';

export default function ExerciseEditor({
  exercise,
  unit,
  onChangeExerciseName,
  onChangeExerciseNotes,
  onAddSet,
  onRemoveExercise,
  onRemoveSet,
  onUpdateSet,
}) {
  return (
    <section className="rounded-[24px] border border-line bg-panel/65 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <label className="text-[11px] uppercase tracking-[0.24em] text-white/45">
            Exercise
          </label>
          <input
            className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none transition placeholder:text-white/25 focus:border-glow/50"
            onChange={(event) => onChangeExerciseName(exercise.id, event.target.value)}
            placeholder="Bench Press"
            value={exercise.name}
          />
        </div>
        <button
          className="min-h-12 rounded-2xl border border-red-400/25 bg-red-400/10 px-4 text-sm font-medium text-red-200 transition hover:bg-red-400/15"
          onClick={() => onRemoveExercise(exercise.id)}
          type="button"
        >
          Delete
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
          {exercise.sets.length} sets
        </p>
        <p className="text-sm font-medium text-glow">
          {formatWeightValue(getExerciseVolume(exercise))} volume
        </p>
      </div>

      <label className="mt-4 block">
        <span className="text-[11px] uppercase tracking-[0.22em] text-white/40">
          Exercise notes
        </span>
        <textarea
          className="mt-2 min-h-24 w-full rounded-2xl border border-line bg-ink/60 px-4 py-3 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
          onChange={(event) =>
            onChangeExerciseNotes(exercise.id, event.target.value)
          }
          placeholder="Tempo, cues, machine setup, or anything worth remembering..."
          value={exercise.notes ?? ''}
        />
      </label>

      <div className="mt-3 space-y-3">
        {exercise.sets.map((set, index) => (
          <div
            key={set.id}
            className="rounded-[20px] border border-line/80 bg-ink/55 p-3"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-white">Set {index + 1}</p>
              <button
                className="text-sm text-white/55 transition hover:text-red-200"
                onClick={() => onRemoveSet(exercise.id, set.id)}
                type="button"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  Reps
                </span>
                <input
                  className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-panel/65 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
                  inputMode="numeric"
                  onChange={(event) =>
                    onUpdateSet(exercise.id, set.id, 'reps', event.target.value)
                  }
                  placeholder="8"
                  value={set.reps}
                />
              </label>

              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  Weight ({unit})
                </span>
                <input
                  className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-panel/65 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
                  inputMode="decimal"
                  onChange={(event) =>
                    onUpdateSet(exercise.id, set.id, 'weight', event.target.value)
                  }
                  placeholder="135"
                  value={set.weight}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <PrimaryButton
        className="mt-4"
        onClick={() => onAddSet(exercise.id)}
        type="button"
        variant="ghost"
      >
        Add Set
      </PrimaryButton>
    </section>
  );
}
