import { useDeferredValue, useState } from 'react';
import EmptyState from '../components/common/EmptyState';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import ScreenHeader from '../components/layout/ScreenHeader';
import ExerciseEditor from '../components/workout/ExerciseEditor';
import RestTimer from '../components/workout/RestTimer';
import { useRestTimer } from '../hooks/useRestTimer';
import { useWorkoutSession } from '../hooks/useWorkoutSession';

export default function StartWorkoutPage({
  allExercises,
  draftWorkout,
  onAddCustomExercise,
  onBack,
  onDiscardWorkout,
  onFinishWorkout,
  onPersistWorkout,
}) {
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [customExerciseName, setCustomExerciseName] = useState('');
  const deferredSearch = useDeferredValue(exerciseSearch);
  const timer = useRestTimer(90);
  const {
    addExercise,
    addSet,
    error,
    finalizeWorkout,
    removeExercise,
    removeSet,
    updateExerciseName,
    updateExerciseNotes,
    updateField,
    updateSet,
    updateUnit,
    workout,
  } = useWorkoutSession({
    draftWorkout,
    onChange: onPersistWorkout,
  });

  if (!workout) {
    return null;
  }

  const isEditingSavedWorkout = workout.mode === 'edit' && Boolean(workout.sourceWorkoutId);

  const suggestedExercises = allExercises
    .filter((exercise) =>
      exercise.toLowerCase().includes(deferredSearch.trim().toLowerCase())
    )
    .slice(0, 8);

  const handleSaveWorkout = () => {
    const completedWorkout = finalizeWorkout();

    if (completedWorkout) {
      onFinishWorkout(completedWorkout);
    }
  };

  const handleAddCustomExercise = (event) => {
    event.preventDefault();
    const savedName = onAddCustomExercise(customExerciseName);

    if (savedName) {
      addExercise(savedName);
      setCustomExerciseName('');
    }
  };

  const handleDiscard = () => {
    const shouldDiscard = window.confirm(
      'Discard this in-progress workout? Your saved history will stay intact.'
    );

    if (shouldDiscard) {
      onDiscardWorkout();
    }
  };

  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="Start Workout"
        title={workout.name || (isEditingSavedWorkout ? 'Edit workout' : 'New session')}
        description={
          isEditingSavedWorkout
            ? 'Update the saved workout details below, then save your edits back into history.'
            : 'Build the session one exercise at a time, log each set, and save when you are done.'
        }
        action={
          <button
            className="rounded-full border border-line px-4 py-2 text-sm text-white/70"
            onClick={onBack}
            type="button"
          >
            Close
          </button>
        }
      />

      <SectionCard>
        <div className="space-y-4">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Workout name
            </span>
            <input
              className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Push Day"
              value={workout.name}
            />
          </label>

          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Notes
            </span>
            <textarea
              className="mt-2 min-h-28 w-full rounded-2xl border border-line bg-ink/60 px-4 py-3 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
              onChange={(event) => updateField('notes', event.target.value)}
              placeholder="Felt strong on bench, keep rest short on accessories..."
              value={workout.notes}
            />
          </label>

          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Weight unit
            </p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {['lbs', 'kg'].map((unit) => (
                <button
                  key={unit}
                  className={`min-h-12 rounded-2xl border text-sm font-semibold uppercase transition ${
                    workout.unit === unit
                      ? 'border-glow/40 bg-glow/15 text-glow'
                      : 'border-line bg-ink/50 text-white/65'
                  }`}
                  onClick={() => updateUnit(unit)}
                  type="button"
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-white/42">
              Add exercises
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">Quick picks</h2>
          </div>
          <button
            className="rounded-full border border-line px-4 py-2 text-sm text-white/65"
            onClick={() => addExercise('')}
            type="button"
          >
            Blank exercise
          </button>
        </div>

        <input
          className="mt-4 min-h-12 w-full rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
          onChange={(event) => setExerciseSearch(event.target.value)}
          placeholder="Search your library..."
          value={exerciseSearch}
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {suggestedExercises.map((exercise) => (
            <button
              key={exercise}
              className="rounded-full border border-glow/20 bg-glow/10 px-4 py-2 text-sm text-glow"
              onClick={() => addExercise(exercise)}
              type="button"
            >
              {exercise}
            </button>
          ))}
        </div>

        <form className="mt-4 flex gap-3" onSubmit={handleAddCustomExercise}>
          <input
            className="min-h-12 flex-1 rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
            onChange={(event) => setCustomExerciseName(event.target.value)}
            placeholder="Add custom exercise"
            value={customExerciseName}
          />
          <button
            className="min-h-12 rounded-2xl bg-ember px-4 text-sm font-semibold text-ink"
            type="submit"
          >
            Add
          </button>
        </form>
      </SectionCard>

      <div className="mt-6 space-y-4">
        {workout.exercises.length ? (
          workout.exercises.map((exercise) => (
            <ExerciseEditor
              key={exercise.id}
              exercise={exercise}
              onAddSet={addSet}
              onChangeExerciseName={updateExerciseName}
              onChangeExerciseNotes={updateExerciseNotes}
              onRemoveExercise={removeExercise}
              onRemoveSet={removeSet}
              onUpdateSet={updateSet}
              unit={workout.unit}
            />
          ))
        ) : (
          <EmptyState
            eyebrow="No exercises yet"
            title="Start with one movement"
            body="Choose from the quick picks above or tap the blank exercise button if you want to type everything manually."
          />
        )}
      </div>

      <div className="mt-6">
        <RestTimer
          durationSeconds={timer.durationSeconds}
          formattedTime={timer.formattedTime}
          isRunning={timer.isRunning}
          onPresetSelect={timer.selectPreset}
          onReset={timer.reset}
          onStart={timer.start}
          onStop={timer.stop}
        />
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-100">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <PrimaryButton onClick={handleSaveWorkout} type="button">
          {isEditingSavedWorkout ? 'Save Changes' : 'Finish & Save'}
        </PrimaryButton>
        <PrimaryButton onClick={handleDiscard} type="button" variant="ghost">
          {isEditingSavedWorkout ? 'Cancel Edit' : 'Discard Draft'}
        </PrimaryButton>
      </div>
    </div>
  );
}
