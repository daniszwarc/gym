import EmptyState from '../components/common/EmptyState';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import ScreenHeader from '../components/layout/ScreenHeader';
import WorkoutListItem from '../components/history/WorkoutListItem';
import { getWorkoutPrSummary, getWorkoutSummary } from '../lib/stats';

export default function DashboardPage({
  activeWorkout,
  allWorkouts,
  isStandalone,
  onOpenInstallHelp,
  onOpenHistory,
  onOpenWorkout,
  onResumeWorkout,
  onStartWorkout,
  recentWorkouts,
  stats,
  todayLabel,
}) {
  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="Fitness Workout Logger"
        title="Train hard. Log fast."
        description="Track today’s work, keep your history offline, and build momentum one session at a time."
        action={!isStandalone ? (
          <button
            className="rounded-full border border-line px-4 py-2 text-sm text-white/70"
            onClick={onOpenInstallHelp}
            type="button"
          >
            Install
          </button>
        ) : null}
      />

      <SectionCard className="overflow-hidden bg-gradient-to-br from-panel via-panel to-ink">
        <p className="text-[11px] uppercase tracking-[0.34em] text-glow/80">
          Today
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-white">{todayLabel}</h2>
        <p className="mt-3 max-w-sm text-sm leading-6 text-white/68">
          Start a new workout in seconds, or jump back into the draft you were
          building between sets.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3">
          <PrimaryButton onClick={onStartWorkout} type="button">
            Start New Workout
          </PrimaryButton>
          {activeWorkout ? (
            <PrimaryButton onClick={onResumeWorkout} type="button" variant="ghost">
              Resume {activeWorkout.name || 'Untitled Workout'}
            </PrimaryButton>
          ) : null}
        </div>
      </SectionCard>

      <section className="mt-6 grid grid-cols-2 gap-3">
        <StatCard label="This month" value={stats.workoutsThisMonth} />
        <StatCard label="Total workouts" value={stats.totalWorkouts} />
        <StatCard label="Total sets" value={stats.totalSets} />
        <StatCard label="Total volume" value={stats.totalVolumeLabel} />
      </section>

      <div className="mt-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-white/40">
            Recent
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">Latest sessions</h2>
        </div>
        <button
          className="text-sm font-medium text-glow"
          onClick={onOpenHistory}
          type="button"
        >
          View all
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {recentWorkouts.length ? (
          recentWorkouts.map((workout) => (
            <WorkoutListItem
              key={workout.id}
              onOpenWorkout={onOpenWorkout}
              prSummary={getWorkoutPrSummary(workout, allWorkouts)}
              summary={getWorkoutSummary(workout)}
              workout={workout}
            />
          ))
        ) : (
          <EmptyState
            eyebrow="Fresh Start"
            title="No workouts saved yet"
            body="Your finished sessions will appear here with volume, exercise count, and quick access to details."
            action={
              <PrimaryButton onClick={onStartWorkout} type="button">
                Log Your First Workout
              </PrimaryButton>
            }
          />
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <SectionCard className="p-4">
      <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
    </SectionCard>
  );
}
