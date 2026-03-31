import { useDeferredValue, useState } from 'react';
import EmptyState from '../components/common/EmptyState';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import ScreenHeader from '../components/layout/ScreenHeader';

export default function ExerciseLibraryPage({
  allExercises,
  customExercises,
  hasActiveWorkout,
  onAddCustomExercise,
  onUseExercise,
}) {
  const [newExercise, setNewExercise] = useState('');
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const filteredExercises = allExercises.filter((exercise) =>
    exercise.toLowerCase().includes(deferredSearch.trim().toLowerCase())
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const savedName = onAddCustomExercise(newExercise);

    if (savedName) {
      setNewExercise('');
    }
  };

  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="Exercises Library"
        title="Keep your favorites ready"
        description="Use the built-in list for fast logging and add custom movements for the exercises you actually train."
      />

      <SectionCard>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Search exercises
            </label>
            <input
              className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Deadlift, pull-up, row..."
              value={search}
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Add custom exercise
            </label>
            <div className="mt-2 flex gap-3">
              <input
                className="min-h-12 flex-1 rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
                onChange={(event) => setNewExercise(event.target.value)}
                placeholder="Chest Supported Row"
                value={newExercise}
              />
              <button
                className="min-h-12 rounded-2xl bg-glow px-4 text-sm font-semibold text-ink"
                type="submit"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </SectionCard>

      {customExercises.length ? (
        <section className="mt-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-white/40">
            Your custom exercises
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {customExercises.map((exercise) => (
              <button
                key={exercise}
                className="rounded-full border border-glow/25 bg-glow/10 px-4 py-2 text-sm text-glow"
                onClick={() => onUseExercise(exercise)}
                type="button"
              >
                {exercise}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-white/40">
            Tap to add
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">Common lifts</h2>
        </div>
        <p className="text-xs text-white/50">
          {hasActiveWorkout ? 'Adds to current draft' : 'Starts a draft'}
        </p>
      </section>

      <div className="mt-4 space-y-3">
        {filteredExercises.length ? (
          filteredExercises.map((exercise) => (
            <button
              key={exercise}
              className="w-full rounded-[22px] border border-line bg-panel/70 px-4 py-4 text-left shadow-lift transition hover:border-glow/40"
              onClick={() => onUseExercise(exercise)}
              type="button"
            >
              <p className="text-base font-medium text-white">{exercise}</p>
            </button>
          ))
        ) : (
          <EmptyState
            eyebrow="No Match"
            title="Nothing matched that search"
            body="Add it as a custom exercise and it will stay in your library for future workouts."
            action={
              <PrimaryButton
                onClick={() => setNewExercise(search)}
                type="button"
                variant="ghost"
              >
                Copy search into custom field
              </PrimaryButton>
            }
          />
        )}
      </div>
    </div>
  );
}
