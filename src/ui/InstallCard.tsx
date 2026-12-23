import { isStandalone, useInstallPrompt } from './hooks/useInstall';

export function InstallCard() {
  const install = useInstallPrompt();
  if (isStandalone()) return null;

  return (
    <section className="card practice-card" aria-label="Install">
      <h2>Put it on your phone</h2>
      <p>On iPhone: tap Share, then Add to Home Screen. Do it before you log.</p>
      <p>
        Safari deletes a site's saved data after 7 days of Safari use without a visit, but not a Home Screen app's. The
        app keeps its own results: move any already here with Download backup, then Restore backup in the app.
      </p>
      {install && (
        <div className="practice-actions">
          <button type="button" className="btn btn-primary" onClick={install}>
            Install app
          </button>
        </div>
      )}
    </section>
  );
}
