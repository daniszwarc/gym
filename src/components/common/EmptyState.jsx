export default function EmptyState({ eyebrow, title, body, action }) {
  return (
    <section className="rounded-[28px] border border-dashed border-line bg-panel/70 px-5 py-6 text-center shadow-lift">
      <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">
        {eyebrow}
      </p>
      <h3 className="mt-3 text-lg font-semibold text-mist">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/65">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </section>
  );
}
