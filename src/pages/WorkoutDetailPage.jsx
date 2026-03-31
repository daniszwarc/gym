import EmptyState from '../components/common/EmptyState';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import ScreenHeader from '../components/layout/ScreenHeader';
import { formatDateTime } from '../lib/dates';
import { getExerciseVolume } from '../lib/stats';
import { formatWeightValue } from '../lib/volume';

export default function WorkoutDetailPage({
  onBack,
  onDeleteWorkout,
  onEditWorkout,
  onRepeatWorkout,
  prSummary,
  summary,
  workout,
}) {
  if (!workout) {
    return (
      <div className="flex flex-1 flex-col justify-center">
        <EmptyState
          eyebrow="Missing workout"
          title="That session could not be found"
          body="The workout might have been removed from local storage or the draft was never saved."
          action={
            <PrimaryButton onClick={onBack} type="button">
              Back to History
            </PrimaryButton>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="Workout Details"
        title={workout.name}
        description={formatDateTime(workout.performedAt)}
        action={
          <button
            className="rounded-full border border-line px-4 py-2 text-sm text-white/70"
            onClick={onBack}
            type="button"
          >
            Back
          </button>
        }
      />

      <SectionCard>
        <div className="grid grid-cols-3 gap-3">
          <SummaryBlock label="Exercises" value={summary.exerciseCount} />
          <SummaryBlock label="Sets" value={summary.setCount} />
          <SummaryBlock
            label={`Volume (${workout.unit})`}
            value={formatWeightValue(summary.totalVolume)}
          />
        </div>

        {workout.notes ? (
          <div className="mt-5 rounded-2xl border border-line bg-ink/50 p-4">
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
              Notes
            </p>
            <p className="mt-2 text-sm leading-6 text-white/70">{workout.notes}</p>
          </div>
        ) : null}

        {prSummary?.badges?.length ? (
          <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4">
            <p className="text-[11px] uppercase tracking-[0.24em] text-amber-200/80">
              PR badges
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {prSummary.badges.map((badge) => (
                <span
                  key={badge.exerciseName}
                  className="rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-2 text-xs text-amber-100"
                >
                  {badge.exerciseName}: {badge.labels.join(', ')}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <PrimaryButton
          className="mt-5"
          onClick={() => onEditWorkout(workout)}
          type="button"
        >
          Edit Saved Workout
        </PrimaryButton>

        <PrimaryButton
          className="mt-3"
          onClick={() => onRepeatWorkout(workout)}
          type="button"
          variant="accent"
        >
          Repeat This Workout
        </PrimaryButton>

        <PrimaryButton
          className="mt-3"
          onClick={() => {
            const shouldDelete = window.confirm(
              'Delete this saved workout from your history?'
            );

            if (shouldDelete) {
              onDeleteWorkout(workout.id);
            }
          }}
          type="button"
          variant="ghost"
        >
          Delete Workout
        </PrimaryButton>
      </SectionCard>

      <div className="mt-6 space-y-4">
        {workout.exercises.map((exercise) => (
          <SectionCard key={exercise.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-white">{exercise.name}</p>
                <p className="mt-1 text-sm text-white/55">
                  {exercise.sets.length} sets logged
                </p>
              </div>
              <p className="text-sm font-medium text-glow">
                {formatWeightValue(getExerciseVolume(exercise))} {workout.unit}
              </p>
            </div>

            {exercise.notes ? (
              <div className="mt-4 rounded-2xl border border-line/70 bg-panel/50 p-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                  Exercise notes
                </p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  {exercise.notes}
                </p>
              </div>
            ) : null}

            <div className="mt-4 space-y-2">
              {exercise.sets.map((set, index) => (
                <div
                  key={set.id}
                  className="flex items-center justify-between rounded-2xl border border-line/80 bg-ink/50 px-4 py-3"
                >
                  <p className="text-sm text-white/70">Set {index + 1}</p>
                  <p className="text-base font-medium text-white">
                    {set.reps} reps x {set.weight || 0} {workout.unit}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}

function SummaryBlock({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-ink/55 p-3">
      <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}
