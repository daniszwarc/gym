import { useEffect, useMemo, useState, startTransition } from 'react';
import BottomNav from './components/layout/BottomNav';
import DashboardPage from './pages/DashboardPage';
import ExerciseLibraryPage from './pages/ExerciseLibraryPage';
import HistoryPage from './pages/HistoryPage';
import InstallHelpPage from './pages/InstallHelpPage';
import ProgressPage from './pages/ProgressPage';
import StartWorkoutPage from './pages/StartWorkoutPage';
import WorkoutDetailPage from './pages/WorkoutDetailPage';
import { exerciseLibrary } from './data/exerciseLibrary';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useCloudSync } from './hooks/useCloudSync';
import {
  APP_STORAGE_KEY,
  createEditableWorkout,
  createEmptyWorkout,
  defaultAppState,
} from './lib/defaults';
import { formatLongDate } from './lib/dates';
import {
  buildDashboardStats,
  buildExerciseProgress,
  getRecentWorkouts,
  getWorkoutSummary,
  mergeExerciseNames,
  sortWorkoutsByDate,
} from './lib/stats';

const MAIN_SCREENS = ['dashboard', 'history', 'library', 'progress'];

export default function App() {
  const [appState, setAppState] = useLocalStorage(APP_STORAGE_KEY, defaultAppState);
  const [screen, setScreen] = useState({ name: 'dashboard' });
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const standaloneMediaQuery = window.matchMedia('(display-mode: standalone)');

    const updateStandaloneState = () => {
      setIsStandalone(
        standaloneMediaQuery.matches || window.navigator.standalone === true
      );
    };

    updateStandaloneState();
    standaloneMediaQuery.addEventListener('change', updateStandaloneState);

    return () => {
      standaloneMediaQuery.removeEventListener('change', updateStandaloneState);
    };
  }, []);

  const workouts = useMemo(
    () => sortWorkoutsByDate(appState.workouts),
    [appState.workouts]
  );
  const allExercises = useMemo(
    () => mergeExerciseNames(exerciseLibrary, appState.customExercises),
    [appState.customExercises]
  );
  const recentWorkouts = useMemo(() => getRecentWorkouts(workouts, 4), [workouts]);
  const dashboardStats = useMemo(
    () => buildDashboardStats(workouts),
    [workouts]
  );
  const progressData = useMemo(
    () => buildExerciseProgress(workouts),
    [workouts]
  );
  const selectedWorkout =
    screen.name === 'detail'
      ? workouts.find((workout) => workout.id === screen.workoutId) ?? null
      : null;

  const navigateTo = (name) => {
    setScreen({ name });
  };

  const saveState = (updater) => {
    setAppState((current) => {
      const nextState =
        typeof updater === 'function' ? updater(current) : updater;
      return {
        ...defaultAppState,
        ...nextState,
        workouts: sortWorkoutsByDate(nextState.workouts ?? current.workouts ?? []),
        customExercises: mergeExerciseNames(nextState.customExercises ?? current.customExercises ?? []),
      };
    });
  };

  const applyImportedAppState = (incomingState) => {
    saveState({
      ...defaultAppState,
      ...incomingState,
      workouts: Array.isArray(incomingState.workouts) ? incomingState.workouts : [],
      customExercises: Array.isArray(incomingState.customExercises)
        ? incomingState.customExercises
        : [],
      preferredUnit: incomingState.preferredUnit === 'kg' ? 'kg' : 'lbs',
    });
  };

  const cloud = useCloudSync({
    appState,
    onApplyRemoteState: applyImportedAppState,
  });

  const startWorkout = (seedExerciseName = '') => {
    if (appState.activeWorkout?.exercises?.length) {
      const shouldReplaceDraft = window.confirm(
        'Start a new workout and replace your current draft?'
      );

      if (!shouldReplaceDraft) {
        return;
      }
    }

    const draftWorkout = createEmptyWorkout(appState.preferredUnit, seedExerciseName);
    saveState((current) => ({
      ...current,
      activeWorkout: draftWorkout,
    }));
    setScreen({ name: 'workout' });
  };

  const resumeWorkout = () => {
    if (appState.activeWorkout) {
      setScreen({ name: 'workout' });
    } else {
      startWorkout();
    }
  };

  const persistWorkoutDraft = (draftWorkout) => {
    saveState((current) => ({
      ...current,
      activeWorkout: draftWorkout,
      preferredUnit: draftWorkout.unit,
    }));
  };

  const discardWorkoutDraft = () => {
    saveState((current) => ({
      ...current,
      activeWorkout: null,
    }));
    setScreen({ name: 'dashboard' });
  };

  const finishWorkout = (workout) => {
    saveState((current) => ({
      ...current,
      workouts:
        workout.mode === 'edit'
          ? [
              workout,
              ...current.workouts.filter(
                (existingWorkout) => existingWorkout.id !== workout.id
              ),
            ]
          : [workout, ...current.workouts],
      activeWorkout: null,
      preferredUnit: workout.unit,
    }));
    setScreen({ name: 'detail', workoutId: workout.id });
  };

  const openWorkoutDetail = (workoutId) => {
    setScreen({ name: 'detail', workoutId });
  };

  const deleteWorkout = (workoutId) => {
    saveState((current) => ({
      ...current,
      workouts: current.workouts.filter((workout) => workout.id !== workoutId),
    }));
    setScreen({ name: 'history' });
  };

  const addCustomExercise = (exerciseName) => {
    const cleanedName = exerciseName.trim();

    if (!cleanedName) {
      return '';
    }

    saveState((current) => ({
      ...current,
      customExercises: [...current.customExercises, cleanedName],
    }));

    return cleanedName;
  };

  const addExerciseToDraft = (exerciseName) => {
    const cleanedName = exerciseName.trim();

    if (!cleanedName) {
      return;
    }

    const currentDraft = appState.activeWorkout;

    if (!currentDraft) {
      startWorkout(cleanedName);
      return;
    }

    const nextExercise = {
      id: crypto.randomUUID(),
      name: cleanedName,
      sets: [{ id: crypto.randomUUID(), reps: '8', weight: '' }],
    };

    persistWorkoutDraft({
      ...currentDraft,
      exercises: [...currentDraft.exercises, nextExercise],
    });
    setScreen({ name: 'workout' });
  };

  const repeatWorkout = (workout) => {
    const draftWorkout = createEmptyWorkout(workout.unit);
    draftWorkout.name = workout.name;
    draftWorkout.notes = workout.notes ?? '';
    draftWorkout.exercises = workout.exercises.map((exercise) => ({
      id: crypto.randomUUID(),
      name: exercise.name,
      sets: exercise.sets.map((set) => ({
        id: crypto.randomUUID(),
        reps: set.reps,
        weight: set.weight,
      })),
    }));

    saveState((current) => ({
      ...current,
      activeWorkout: draftWorkout,
    }));
    setScreen({ name: 'workout' });
  };

  const editWorkout = (workout) => {
    if (appState.activeWorkout?.exercises?.length) {
      const shouldReplaceDraft = window.confirm(
        'Replace your current draft with this saved workout for editing?'
      );

      if (!shouldReplaceDraft) {
        return;
      }
    }

    saveState((current) => ({
      ...current,
      activeWorkout: createEditableWorkout(workout),
    }));
    setScreen({ name: 'workout' });
  };

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      appState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);

    link.href = downloadUrl;
    link.download = `workout-logger-backup-${dateStamp}.json`;
    link.click();
    URL.revokeObjectURL(downloadUrl);
  };

  const importData = async (file) => {
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const incomingState = parsed.appState ?? parsed;

      applyImportedAppState(incomingState);

      startTransition(() => {
        setScreen({ name: 'history' });
      });
      return { ok: true };
    } catch (error) {
      console.error('Failed to import workout data:', error);
      return { ok: false, message: 'That file could not be imported.' };
    }
  };

  const renderScreen = () => {
    if (screen.name === 'workout') {
      return (
        <StartWorkoutPage
          draftWorkout={appState.activeWorkout}
          allExercises={allExercises}
          onPersistWorkout={persistWorkoutDraft}
          onFinishWorkout={finishWorkout}
          onDiscardWorkout={discardWorkoutDraft}
          onAddCustomExercise={addCustomExercise}
          onBack={() => setScreen({ name: 'dashboard' })}
        />
      );
    }

    if (screen.name === 'history') {
      return (
        <HistoryPage
          cloud={cloud}
          workouts={workouts}
          onOpenWorkout={openWorkoutDetail}
          onExportData={exportData}
          onImportData={importData}
        />
      );
    }

    if (screen.name === 'install') {
      return (
        <InstallHelpPage
          isStandalone={isStandalone}
          onBack={() => setScreen({ name: 'dashboard' })}
        />
      );
    }

    if (screen.name === 'library') {
      return (
        <ExerciseLibraryPage
          allExercises={allExercises}
          customExercises={appState.customExercises}
          onAddCustomExercise={addCustomExercise}
          onUseExercise={addExerciseToDraft}
          hasActiveWorkout={Boolean(appState.activeWorkout)}
        />
      );
    }

    if (screen.name === 'progress') {
      return (
        <ProgressPage
          exerciseProgress={progressData}
          onStartWorkout={startWorkout}
        />
      );
    }

    if (screen.name === 'detail') {
      return (
        <WorkoutDetailPage
          workout={selectedWorkout}
          prSummary={
            selectedWorkout ? getWorkoutPrSummary(selectedWorkout, workouts) : null
          }
          summary={selectedWorkout ? getWorkoutSummary(selectedWorkout) : null}
          onBack={() => setScreen({ name: 'history' })}
          onDeleteWorkout={deleteWorkout}
          onEditWorkout={editWorkout}
          onRepeatWorkout={repeatWorkout}
        />
      );
    }

    return (
      <DashboardPage
        todayLabel={formatLongDate(new Date().toISOString())}
        activeWorkout={appState.activeWorkout}
        allWorkouts={workouts}
        isStandalone={isStandalone}
        recentWorkouts={recentWorkouts}
        stats={dashboardStats}
        onStartWorkout={() => startWorkout()}
        onResumeWorkout={resumeWorkout}
        onOpenWorkout={openWorkoutDetail}
        onOpenHistory={() => navigateTo('history')}
        onOpenInstallHelp={() => navigateTo('install')}
      />
    );
  };

  const showBottomNav = MAIN_SCREENS.includes(screen.name);

  return (
    <main className="min-h-screen bg-ink bg-hero-radial text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-safe-bottom pt-safe-top">
        {renderScreen()}
        {showBottomNav ? (
          <BottomNav current={screen.name} onNavigate={navigateTo} />
        ) : null}
      </div>
    </main>
  );
}
