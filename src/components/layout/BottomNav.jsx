const tabs = [
  { id: 'dashboard', label: 'Home' },
  { id: 'history', label: 'History' },
  { id: 'library', label: 'Library' },
  { id: 'progress', label: 'Progress' },
];

export default function BottomNav({ current, onNavigate }) {
  return (
    <nav className="sticky bottom-0 mt-6 border-t border-line bg-ink/90 pb-2 pt-3 backdrop-blur">
      <div className="grid grid-cols-4 gap-2 rounded-[24px] border border-line bg-panel/75 p-2 shadow-lift">
        {tabs.map((tab) => {
          const isActive = current === tab.id;

          return (
            <button
              key={tab.id}
              className={`rounded-2xl px-2 py-3 text-xs font-semibold transition ${
                isActive
                  ? 'bg-glow text-ink'
                  : 'bg-transparent text-white/60 hover:bg-white/5 hover:text-white'
              }`}
              onClick={() => onNavigate(tab.id)}
              type="button"
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
