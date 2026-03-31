import { useMemo, useState } from 'react';
import { formatDateTime } from '../../lib/dates';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryCalendar({ workouts, onOpenWorkout }) {
  const [monthDate, setMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState(null);

  const monthLabel = monthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const workoutsByDay = useMemo(() => {
    const map = new Map();
    workouts.forEach((workout) => {
      const date = new Date(workout.performedAt);
      const key = date.toISOString().slice(0, 10);

      if (!map.has(key)) {
        map.set(key, []);
      }

      map.get(key).push(workout);
    });
    return map;
  }, [workouts]);

  const monthGrid = useMemo(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const firstWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let index = 0; index < firstWeekday; index += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      const key = date.toISOString().slice(0, 10);
      cells.push({
        day,
        key,
        workouts: workoutsByDay.get(key) ?? [],
      });
    }

    return cells;
  }, [monthDate, workoutsByDay]);

  const selectedDayWorkouts = selectedDayKey ? workoutsByDay.get(selectedDayKey) ?? [] : [];

  return (
    <section className="rounded-[28px] border border-line bg-panel/80 p-4 shadow-lift">
      <div className="flex items-center justify-between gap-3">
        <button
          className="rounded-full border border-line px-4 py-2 text-sm text-white/70"
          onClick={() =>
            setMonthDate(
              (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1)
            )
          }
          type="button"
        >
          Prev
        </button>
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
            Calendar View
          </p>
          <h3 className="mt-2 text-xl font-semibold text-white">{monthLabel}</h3>
        </div>
        <button
          className="rounded-full border border-line px-4 py-2 text-sm text-white/70"
          onClick={() =>
            setMonthDate(
              (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1)
            )
          }
          type="button"
        >
          Next
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-2">
        {weekdays.map((day) => (
          <p
            key={day}
            className="text-center text-[11px] uppercase tracking-[0.2em] text-white/35"
          >
            {day}
          </p>
        ))}

        {monthGrid.map((cell, index) =>
          cell ? (
            <button
              key={cell.key}
              className={`min-h-16 rounded-2xl border px-2 py-2 text-left transition ${
                selectedDayKey === cell.key
                  ? 'border-glow/40 bg-glow/12'
                  : cell.workouts.length
                    ? 'border-ember/25 bg-ember/10'
                    : 'border-line bg-ink/45'
              }`}
              onClick={() => setSelectedDayKey(cell.key)}
              type="button"
            >
              <p className="text-sm font-medium text-white">{cell.day}</p>
              <p className="mt-1 text-[11px] text-white/55">
                {cell.workouts.length
                  ? `${cell.workouts.length} workout${cell.workouts.length > 1 ? 's' : ''}`
                  : 'Rest'}
              </p>
            </button>
          ) : (
            <div key={`blank-${index}`} />
          )
        )}
      </div>

      {selectedDayWorkouts.length ? (
        <div className="mt-5 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
            Selected day
          </p>
          {selectedDayWorkouts.map((workout) => (
            <button
              key={workout.id}
              className="w-full rounded-2xl border border-line bg-ink/50 px-4 py-3 text-left"
              onClick={() => onOpenWorkout(workout.id)}
              type="button"
            >
              <p className="text-base font-medium text-white">{workout.name}</p>
              <p className="mt-1 text-sm text-white/60">
                {formatDateTime(workout.performedAt)}
              </p>
            </button>
          ))}
        </div>
      ) : selectedDayKey ? (
        <p className="mt-5 text-sm text-white/55">
          No workouts saved for that day.
        </p>
      ) : null}
    </section>
  );
}
