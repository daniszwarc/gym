import { useEffect, useState } from 'react';
import { createExercise, createSet, createWorkoutId } from '../lib/defaults';
import { parseNumber } from '../lib/volume';

export function useWorkoutSession({ draftWorkout, onChange }) {
  const [workout, setWorkout] = useState(draftWorkout);
  const [error, setError] = useState('');

  useEffect(() => {
    setWorkout(draftWorkout);
  }, [draftWorkout?.id]);

  useEffect(() => {
    if (!workout) {
      return;
    }

    onChange(workout);
  }, [onChange, workout]);

  const updateField = (field, value) => {
    setError('');
    setWorkout((current) => ({ ...current, [field]: value }));
  };

  const updateUnit = (unit) => {
    setWorkout((current) => ({ ...current, unit }));
  };

  const addExercise = (name = '') => {
    setError('');
    setWorkout((current) => ({
      ...current,
      exercises: [...current.exercises, createExercise(name)],
    }));
  };

  const updateExerciseName = (exerciseId, name) => {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) =>
        exercise.id === exerciseId ? { ...exercise, name } : exercise
      ),
    }));
  };

  const updateExerciseNotes = (exerciseId, notes) => {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) =>
        exercise.id === exerciseId ? { ...exercise, notes } : exercise
      ),
    }));
  };

  const removeExercise = (exerciseId) => {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.filter((exercise) => exercise.id !== exerciseId),
    }));
  };

  const addSet = (exerciseId) => {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) =>
        exercise.id === exerciseId
          ? { ...exercise, sets: [...exercise.sets, createSet()] }
          : exercise
      ),
    }));
  };

  const updateSet = (exerciseId, setId, field, value) => {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) =>
        exercise.id === exerciseId
          ? {
              ...exercise,
              sets: exercise.sets.map((set) =>
                set.id === setId ? { ...set, [field]: value } : set
              ),
            }
          : exercise
      ),
    }));
  };

  const removeSet = (exerciseId, setId) => {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) => {
        if (exercise.id !== exerciseId) {
          return exercise;
        }

        const remainingSets = exercise.sets.filter((set) => set.id !== setId);

        return {
          ...exercise,
          sets: remainingSets.length > 0 ? remainingSets : [createSet()],
        };
      }),
    }));
  };

  const finalizeWorkout = () => {
    const cleanedExercises = workout.exercises
      .map((exercise) => ({
        ...exercise,
        name: exercise.name.trim(),
        notes: (exercise.notes ?? '').trim(),
        sets: exercise.sets
          .map((set) => ({
            ...set,
            reps: String(parseNumber(set.reps) || ''),
            weight: String(parseNumber(set.weight) || ''),
          }))
          .filter((set) => parseNumber(set.reps) > 0 || parseNumber(set.weight) > 0),
      }))
      .filter((exercise) => exercise.name && exercise.sets.length > 0);

    if (!cleanedExercises.length) {
      setError('Add at least one named exercise with one logged set before saving.');
      return null;
    }

    return {
      ...workout,
      id:
        workout.mode === 'edit' && workout.sourceWorkoutId
          ? workout.sourceWorkoutId
          : createWorkoutId(),
      name: workout.name.trim() || 'Workout Session',
      notes: workout.notes.trim(),
      mode: workout.mode ?? 'new',
      sourceWorkoutId: workout.sourceWorkoutId ?? null,
      performedAt:
        workout.mode === 'edit' && workout.performedAt
          ? workout.performedAt
          : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      exercises: cleanedExercises,
    };
  };

  return {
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
  };
}
