import { useEffect, useState } from 'react';
import EmptyState from '../components/common/EmptyState';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import ScreenHeader from '../components/layout/ScreenHeader';
import ProgressChart from '../components/progress/ProgressChart';
import { formatDateTime } from '../lib/dates';
import { formatWeightValue } from '../lib/volume';

export default function ProgressPage({ exerciseProgress, onStartWorkout }) {
  const [selectedExercise, setSelectedExercise] = useState(
    exerciseProgress[0]?.name ?? ''
  );

  useEffect(() => {
    if (!exerciseProgress.length) {
      return;
    }

    const stillExists = exerciseProgress.some(
      (exercise) => exercise.name === selectedExercise
    );

    if (!stillExists) {
      setSelectedExercise(exerciseProgress[0].name);
    }
  }, [exerciseProgress, selectedExercise]);

  const activeExercise =
    exerciseProgress.find((exercise) => exercise.name === selectedExercise) ?? null;

  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="Progress"
        title="See your strongest work"
        description="Pick an exercise to view simple personal bests by rep range and a compact feed of your latest logged sets."
      />

      {!exerciseProgress.length ? (
        <EmptyState
          eyebrow="No data"
          title="Progress appears after your first saved workout"
          body="Once you log a few sessions, this screen will surface your heaviest sets for different rep ranges."
          action={
            <PrimaryButton onClick={onStartWorkout} type="button">
              Start a Workout
            </PrimaryButton>
          }
        />
      ) : (
        <>
          <SectionCard>
            <label className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Exercise
            </label>
            <select
              className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none focus:border-glow/50"
              onChange={(event) => setSelectedExercise(event.target.value)}
              value={selectedExercise}
            >
              {exerciseProgress.map((exercise) => (
                <option key={exercise.name} value={exercise.name}>
                  {exercise.name}
                </option>
              ))}
            </select>
          </SectionCard>

          {activeExercise ? (
            <>
              <div className="mt-6">
                <ProgressChart points={activeExercise.history} />
              </div>

              <section className="mt-6 grid grid-cols-2 gap-3">
                {activeExercise.personalBests.map((best) => (
                  <SectionCard key={best.label} className="p-4">
                    <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
                      {best.label}
                    </p>
                    <p className="mt-3 text-2xl font-semibold text-white">
                      {best.performedAt
                        ? best.bestWeight > 0
                          ? formatWeightValue(best.bestWeight)
                          : 'Bodyweight'
                        : '—'}
                    </p>
                    <p className="mt-2 text-sm text-white/55">
                      {best.performedAt
                        ? `${best.reps} reps on ${formatDateTime(best.performedAt)}`
                        : 'No logged set yet'}
                    </p>
                  </SectionCard>
                ))}
              </section>

              <section className="mt-6 grid grid-cols-2 gap-3">
                <SectionCard className="p-4">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
                    Logged workouts
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-white">
                    {activeExercise.history.length}
                  </p>
                </SectionCard>
                <SectionCard className="p-4">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">
                    Best volume
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-white">
                    {activeExercise.history.length
                      ? formatWeightValue(
                          Math.max(
                            ...activeExercise.history.map((point) => point.totalVolume)
                          )
                        )
                      : '—'}
                  </p>
                </SectionCard>
              </section>

              <section className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.28em] text-white/40">
                  Recent sets
                </p>
                <div className="mt-3 space-y-3">
                  {activeExercise.recentSets.map((set, index) => (
                    <SectionCard key={`${set.workoutId}-${index}`} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-base font-medium text-white">
                            {set.weight > 0
                              ? `${formatWeightValue(set.weight)} ${set.unit}`
                              : 'Bodyweight / no load'}
                          </p>
                          <p className="mt-1 text-sm text-white/60">
                            {set.reps} reps in {set.workoutName}
                          </p>
                        </div>
                        <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                          {formatDateTime(set.performedAt)}
                        </p>
                      </div>
                    </SectionCard>
                  ))}
                </div>
              </section>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
