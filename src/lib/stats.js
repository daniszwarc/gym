import { getMonthKey } from './dates';
import { formatWeightValue, getSetVolume, normalizeName, parseNumber } from './volume';

const REP_RANGES = [
  { label: '1-5 reps', min: 1, max: 5 },
  { label: '6-8 reps', min: 6, max: 8 },
  { label: '9-12 reps', min: 9, max: 12 },
  { label: '13+ reps', min: 13, max: Infinity },
];

function getRepRangeLabel(reps) {
  return (
    REP_RANGES.find((range) => reps >= range.min && reps <= range.max)?.label ?? null
  );
}

export function sortWorkoutsByDate(workouts) {
  return [...workouts].sort(
    (left, right) => new Date(right.performedAt) - new Date(left.performedAt)
  );
}

export function getWorkoutSummary(workout) {
  const setCount = workout.exercises.reduce(
    (total, exercise) => total + exercise.sets.length,
    0
  );

  return {
    exerciseCount: workout.exercises.length,
    setCount,
    totalVolume: getWorkoutVolume(workout),
  };
}

export function getExerciseVolume(exercise) {
  return exercise.sets.reduce((total, set) => total + getSetVolume(set), 0);
}

export function getWorkoutVolume(workout) {
  return workout.exercises.reduce(
    (total, exercise) => total + getExerciseVolume(exercise),
    0
  );
}

export function buildDashboardStats(workouts) {
  const currentMonthKey = getMonthKey(new Date().toISOString());
  const totalVolume = workouts.reduce(
    (total, workout) => total + getWorkoutVolume(workout),
    0
  );

  const workoutsThisMonth = workouts.filter(
    (workout) => getMonthKey(workout.performedAt) === currentMonthKey
  ).length;

  const totalSets = workouts.reduce(
    (total, workout) => total + getWorkoutSummary(workout).setCount,
    0
  );

  return {
    totalVolumeLabel: formatWeightValue(totalVolume),
    totalWorkouts: workouts.length,
    totalSets,
    workoutsThisMonth,
  };
}

export function getRecentWorkouts(workouts, limit = 3) {
  return sortWorkoutsByDate(workouts).slice(0, limit);
}

export function mergeExerciseNames(...lists) {
  const names = new Map();

  lists.flat().forEach((name) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    const key = normalizeName(trimmedName);

    if (!names.has(key)) {
      names.set(key, trimmedName);
    }
  });

  return [...names.values()].sort((left, right) => left.localeCompare(right));
}

export function buildExerciseProgress(workouts) {
  const exerciseMap = new Map();

  sortWorkoutsByDate(workouts).forEach((workout) => {
    workout.exercises.forEach((exercise) => {
      const exerciseKey = normalizeName(exercise.name);

      if (!exerciseKey) {
        return;
      }

      if (!exerciseMap.has(exerciseKey)) {
        exerciseMap.set(exerciseKey, {
          name: exercise.name,
          personalBests: REP_RANGES.map((range) => ({
            label: range.label,
            bestWeight: 0,
            reps: null,
            performedAt: null,
          })),
          recentSets: [],
          history: [],
        });
      }

      const target = exerciseMap.get(exerciseKey);
      let heaviestSet = null;
      let totalVolume = 0;

      exercise.sets.forEach((set) => {
        const reps = parseNumber(set.reps);
        const weight = parseNumber(set.weight);

        if (reps <= 0) {
          return;
        }

        totalVolume += getSetVolume(set);

        if (
          !heaviestSet ||
          weight > heaviestSet.weight ||
          (weight === heaviestSet.weight && reps > heaviestSet.reps)
        ) {
          heaviestSet = { reps, weight };
        }

        target.recentSets.push({
          workoutId: workout.id,
          workoutName: workout.name,
          performedAt: workout.performedAt,
          reps,
          weight,
          unit: workout.unit,
        });

        REP_RANGES.forEach((range, index) => {
          if (reps < range.min || reps > range.max) {
            return;
          }

          const existing = target.personalBests[index];

          if (
            weight > existing.bestWeight ||
            (weight === existing.bestWeight &&
              new Date(workout.performedAt) > new Date(existing.performedAt ?? 0))
          ) {
            target.personalBests[index] = {
              label: range.label,
              bestWeight: weight,
              reps,
              performedAt: workout.performedAt,
            };
          }
        });
      });

      if (heaviestSet) {
        target.history.push({
          workoutId: workout.id,
          workoutName: workout.name,
          performedAt: workout.performedAt,
          unit: workout.unit,
          heaviestWeight: heaviestSet.weight,
          repsAtHeaviest: heaviestSet.reps,
          totalVolume,
        });
      }
    });
  });

  return [...exerciseMap.values()]
    .map((exercise) => ({
      ...exercise,
      recentSets: exercise.recentSets.slice(0, 6),
      history: [...exercise.history]
        .sort(
          (left, right) =>
            new Date(left.performedAt) - new Date(right.performedAt)
        )
        .slice(-8),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export function getWorkoutPrSummary(workout, workouts) {
  const workoutDate = new Date(workout.performedAt);
  const priorWorkouts = workouts.filter(
    (candidate) =>
      candidate.id !== workout.id &&
      new Date(candidate.performedAt) < workoutDate
  );
  const previousBestByRange = new Map();

  priorWorkouts.forEach((priorWorkout) => {
    priorWorkout.exercises.forEach((exercise) => {
      const exerciseKey = normalizeName(exercise.name);

      exercise.sets.forEach((set) => {
        const reps = parseNumber(set.reps);
        const weight = parseNumber(set.weight);
        const rangeLabel = getRepRangeLabel(reps);

        if (!exerciseKey || !rangeLabel || reps <= 0) {
          return;
        }

        const key = `${exerciseKey}:${rangeLabel}`;
        previousBestByRange.set(
          key,
          Math.max(previousBestByRange.get(key) ?? Number.NEGATIVE_INFINITY, weight)
        );
      });
    });
  });

  const badges = workout.exercises
    .map((exercise) => {
      const exerciseKey = normalizeName(exercise.name);
      const labels = new Set();

      exercise.sets.forEach((set) => {
        const reps = parseNumber(set.reps);
        const weight = parseNumber(set.weight);
        const rangeLabel = getRepRangeLabel(reps);

        if (!exerciseKey || !rangeLabel || reps <= 0) {
          return;
        }

        const key = `${exerciseKey}:${rangeLabel}`;
        const previousBest =
          previousBestByRange.get(key) ?? Number.NEGATIVE_INFINITY;

        if (weight > previousBest) {
          labels.add(rangeLabel);
          previousBestByRange.set(key, weight);
        }
      });

      return labels.size
        ? { exerciseName: exercise.name, labels: [...labels] }
        : null;
    })
    .filter(Boolean);

  return {
    badges,
    prExerciseCount: badges.length,
  };
}
