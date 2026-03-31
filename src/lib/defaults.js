export const APP_STORAGE_KEY = 'fitness-workout-logger-app-state';

export const defaultAppState = {
  workouts: [],
  customExercises: [],
  preferredUnit: 'lbs',
  activeWorkout: null,
};

export function createWorkoutId() {
  return crypto.randomUUID();
}

export function createSet() {
  return {
    id: crypto.randomUUID(),
    reps: '8',
    weight: '',
  };
}

export function createExercise(name = '') {
  return {
    id: crypto.randomUUID(),
    name,
    notes: '',
    sets: [createSet()],
  };
}

export function createEmptyWorkout(unit = 'lbs', seedExerciseName = '') {
  return {
    id: createWorkoutId(),
    mode: 'new',
    sourceWorkoutId: null,
    name: '',
    notes: '',
    unit,
    createdAt: new Date().toISOString(),
    performedAt: null,
    exercises: seedExerciseName ? [createExercise(seedExerciseName)] : [],
  };
}

export function createEditableWorkout(workout) {
  return {
    id: createWorkoutId(),
    mode: 'edit',
    sourceWorkoutId: workout.id,
    name: workout.name,
    notes: workout.notes ?? '',
    unit: workout.unit,
    createdAt: new Date().toISOString(),
    performedAt: workout.performedAt,
    exercises: workout.exercises.map((exercise) => ({
      id: crypto.randomUUID(),
      name: exercise.name,
      notes: exercise.notes ?? '',
      sets: exercise.sets.map((set) => ({
        id: crypto.randomUUID(),
        reps: String(set.reps),
        weight: String(set.weight),
      })),
    })),
  };
}
