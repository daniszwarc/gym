import { useRef, useState } from 'react';
import EmptyState from '../components/common/EmptyState';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import HistoryCalendar from '../components/history/HistoryCalendar';
import ScreenHeader from '../components/layout/ScreenHeader';
import WorkoutListItem from '../components/history/WorkoutListItem';
import { formatDateTime } from '../lib/dates';
import { getWorkoutPrSummary, getWorkoutSummary } from '../lib/stats';

export default function HistoryPage({
  cloud,
  workouts,
  onExportData,
  onImportData,
  onOpenWorkout,
}) {
  const inputRef = useRef(null);
  const [importMessage, setImportMessage] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [email, setEmail] = useState('');

  const handleImportClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const result = await onImportData(file);
    setImportMessage(result.ok ? 'Backup imported successfully.' : result.message);
    event.target.value = '';
  };

  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="History"
        title="Every logged session"
        description="Review previous workouts, compare volume, and jump back into the details whenever you need a quick reminder."
      />

      <SectionCard className="mb-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
              Data Tools
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              Backup your log
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/65">
              Export your workouts to a JSON file or import a backup onto this
              device.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <PrimaryButton onClick={onExportData} type="button">
            Export JSON
          </PrimaryButton>
          <PrimaryButton onClick={handleImportClick} type="button" variant="ghost">
            Import Backup
          </PrimaryButton>
        </div>

        <input
          ref={inputRef}
          accept="application/json"
          className="hidden"
          onChange={handleFileChange}
          type="file"
        />

        {importMessage ? (
          <p className="mt-4 rounded-2xl border border-line bg-ink/50 px-4 py-3 text-sm text-white/70">
            {importMessage}
          </p>
        ) : null}
      </SectionCard>

      <SectionCard className="mb-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
              Cloud Sync
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              Optional multi-device sync
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/65">
              Sign in with Supabase to sync your local workout data across devices.
            </p>
          </div>
          <div className="rounded-full border border-line bg-ink/50 px-3 py-1 text-xs text-white/60">
            {cloud.isConfigured ? 'Configured' : 'Local only'}
          </div>
        </div>

        {cloud.isConfigured ? (
          cloud.user ? (
            <>
              <p className="mt-4 text-sm text-white/70">
                Signed in as <span className="font-medium text-white">{cloud.user.email}</span>
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <PrimaryButton
                  onClick={cloud.pushToCloud}
                  type="button"
                  disabled={cloud.isBusy}
                >
                  Upload to Cloud
                </PrimaryButton>
                <PrimaryButton
                  onClick={cloud.pullFromCloud}
                  type="button"
                  variant="ghost"
                  disabled={cloud.isBusy}
                >
                  Download to Device
                </PrimaryButton>
              </div>
              <PrimaryButton
                className="mt-3"
                onClick={cloud.signOut}
                type="button"
                variant="ghost"
                disabled={cloud.isBusy}
              >
                Sign Out
              </PrimaryButton>
            </>
          ) : (
            <>
              <input
                className="mt-4 min-h-12 w-full rounded-2xl border border-line bg-ink/60 px-4 text-base text-white outline-none placeholder:text-white/25 focus:border-glow/50"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                value={email}
              />
              <PrimaryButton
                className="mt-3"
                onClick={() => cloud.signIn(email)}
                type="button"
                disabled={cloud.isBusy}
              >
                Send Magic Link
              </PrimaryButton>
            </>
          )
        ) : (
          <p className="mt-4 text-sm leading-6 text-white/65">
            Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your environment,
            then create the table in `supabase/schema.sql`.
          </p>
        )}

        {cloud.message ? (
          <p className="mt-4 rounded-2xl border border-line bg-ink/50 px-4 py-3 text-sm text-white/70">
            {cloud.message}
          </p>
        ) : null}

        {cloud.lastSyncedAt ? (
          <p className="mt-3 text-xs uppercase tracking-[0.18em] text-white/40">
            Last sync {formatDateTime(cloud.lastSyncedAt)}
          </p>
        ) : null}
      </SectionCard>

      <div className="mb-4 grid grid-cols-2 gap-3">
        <PrimaryButton
          onClick={() => setViewMode('list')}
          type="button"
          variant={viewMode === 'list' ? 'primary' : 'ghost'}
        >
          List View
        </PrimaryButton>
        <PrimaryButton
          onClick={() => setViewMode('calendar')}
          type="button"
          variant={viewMode === 'calendar' ? 'primary' : 'ghost'}
        >
          Calendar View
        </PrimaryButton>
      </div>

      {workouts.length ? (
        viewMode === 'calendar' ? (
          <HistoryCalendar workouts={workouts} onOpenWorkout={onOpenWorkout} />
        ) : (
          <div className="space-y-3">
            {workouts.map((workout) => (
              <WorkoutListItem
                key={workout.id}
                onOpenWorkout={onOpenWorkout}
                prSummary={getWorkoutPrSummary(workout, workouts)}
                summary={getWorkoutSummary(workout)}
                workout={workout}
              />
            ))}
          </div>
        )
      ) : (
        <EmptyState
          eyebrow="No history"
          title="You have not saved a workout yet"
          body="Finished sessions show up here with dates, names, exercise counts, and total volume."
          action={
            <PrimaryButton disabled type="button" variant="ghost">
              History fills in automatically
            </PrimaryButton>
          }
        />
      )}
    </div>
  );
}
