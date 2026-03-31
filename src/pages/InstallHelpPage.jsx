import PrimaryButton from '../components/common/PrimaryButton';
import SectionCard from '../components/common/SectionCard';
import ScreenHeader from '../components/layout/ScreenHeader';

export default function InstallHelpPage({ isStandalone, onBack }) {
  return (
    <div className="flex flex-1 flex-col pb-4">
      <ScreenHeader
        eyebrow="Install Guide"
        title="Put it on your home screen"
        description="This app works best as a full-screen PWA on iPhone, with offline history and quick gym access."
        action={
          <button
            className="rounded-full border border-line px-4 py-2 text-sm text-white/70"
            onClick={onBack}
            type="button"
          >
            Back
          </button>
        }
      />

      <SectionCard className="bg-gradient-to-br from-panel via-panel to-ink">
        <p className="text-[11px] uppercase tracking-[0.28em] text-glow/75">
          Status
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-white">
          {isStandalone ? 'Installed and running standalone' : 'Open in Safari to install'}
        </h2>
        <p className="mt-3 text-sm leading-6 text-white/65">
          {isStandalone
            ? 'You are already using the app in standalone mode. Your history and recent screens stay accessible even without a connection after the app has loaded once.'
            : 'On iPhone, installation happens from Safari. Chrome on iPhone uses Safari underneath, but the Add to Home Screen flow is most reliable when you open the app directly in Safari.'}
        </p>
      </SectionCard>

      <section className="mt-6 space-y-4">
        <SectionCard className="p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
            1. Open the right URL
          </p>
          <p className="mt-3 text-sm leading-6 text-white/70">
            On your iPhone, open the workout logger in Safari using the network
            URL from your computer, like `http://192.168.x.x:5174/`.
          </p>
        </SectionCard>

        <SectionCard className="p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
            2. Use Share
          </p>
          <p className="mt-3 text-sm leading-6 text-white/70">
            Tap the Share button in Safari, then scroll and choose `Add to Home
            Screen`.
          </p>
        </SectionCard>

        <SectionCard className="p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
            3. Launch from the icon
          </p>
          <p className="mt-3 text-sm leading-6 text-white/70">
            Open the app from your home screen to get the standalone experience,
            no Safari address bar, larger viewport, and better gym-floor feel.
          </p>
        </SectionCard>
      </section>

      <SectionCard className="mt-6">
        <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">
          Tips
        </p>
        <ul className="mt-3 space-y-3 text-sm leading-6 text-white/70">
          <li>Load the app once while online before relying on offline history.</li>
          <li>If an older screen appears, close the old home-screen app and reopen after a refresh.</li>
          <li>Use the export tool in History to keep a backup before switching devices.</li>
        </ul>

        <PrimaryButton className="mt-5" onClick={onBack} type="button">
          Back to App
        </PrimaryButton>
      </SectionCard>
    </div>
  );
}
