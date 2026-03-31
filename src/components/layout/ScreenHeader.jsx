export default function ScreenHeader({
  eyebrow,
  title,
  description,
  action,
  compact = false,
}) {
  return (
    <header className={compact ? 'pb-4' : 'pb-6'}>
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="text-[11px] uppercase tracking-[0.34em] text-glow/70">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-mist">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </header>
  );
}
