export default function SectionCard({ className = '', children }) {
  return (
    <section
      className={`rounded-[28px] border border-line bg-panel/80 p-5 shadow-lift backdrop-blur ${className}`}
    >
      {children}
    </section>
  );
}
