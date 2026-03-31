import PrimaryButton from '../common/PrimaryButton';

const presets = [45, 60, 90, 120];

export default function RestTimer({
  durationSeconds,
  formattedTime,
  isRunning,
  onPresetSelect,
  onReset,
  onStart,
  onStop,
}) {
  return (
    <section className="rounded-[28px] border border-line bg-panel/80 p-5 shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">
            Rest Timer
          </p>
          <h3 className="mt-3 text-3xl font-semibold text-mist">{formattedTime}</h3>
        </div>
        <div className="rounded-full border border-ember/20 bg-ember/10 px-3 py-1 text-xs font-medium text-amber-200">
          {durationSeconds}s target
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {presets.map((seconds) => {
          const isSelected = durationSeconds === seconds;

          return (
            <button
              key={seconds}
              className={`min-h-11 rounded-2xl border text-sm font-medium transition ${
                isSelected
                  ? 'border-glow/40 bg-glow/15 text-glow'
                  : 'border-line bg-ink/50 text-white/65 hover:bg-white/5'
              }`}
              onClick={() => onPresetSelect(seconds)}
              type="button"
            >
              {seconds}s
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <PrimaryButton onClick={isRunning ? onStop : onStart} type="button">
          {isRunning ? 'Pause' : 'Start'}
        </PrimaryButton>
        <PrimaryButton onClick={onReset} type="button" variant="ghost">
          Reset
        </PrimaryButton>
        <PrimaryButton
          onClick={() => onPresetSelect(90)}
          type="button"
          variant="accent"
        >
          90 sec
        </PrimaryButton>
      </div>
    </section>
  );
}
