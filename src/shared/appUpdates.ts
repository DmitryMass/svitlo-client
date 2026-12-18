// Workbox precaches each release before taking control. A first install or a
// hard refresh can start without a controller and must not reload the page.
export function startAppUpdates(browser: Window = window) {
  const { document, navigator } = browser;
  if (!navigator.serviceWorker) return;

  const workers = navigator.serviceWorker;
  let controller = workers.controller;
  let registration: ServiceWorkerRegistration | undefined;
  let busy = false;
  let lastCheck = -Infinity;
  let pendingReload = false;
  let reloading = false;

  function canResume() {
    return (
      !document.hidden &&
      navigator.onLine &&
      !document.querySelector('dialog[open]')
    );
  }

  function applyUpdate() {
    if (!pendingReload || reloading || !canResume()) return;
    if (controller?.state !== 'activated') return;
    reloading = true;
    browser.location.reload();
  }

  function onControllerChange() {
    const next = workers.controller;
    if (next === controller) return;
    controller?.removeEventListener('statechange', applyUpdate);
    pendingReload = !!controller && !!next;
    controller = next;
    if (!pendingReload) return;
    controller?.addEventListener('statechange', applyUpdate);
    applyUpdate();
  }

  async function check() {
    if (pendingReload) return applyUpdate();
    if (
      !canResume() ||
      busy ||
      registration?.installing ||
      registration?.waiting
    )
      return;
    // Resume, focus and pageshow often arrive together on a phone.
    const now = Date.now();
    if (now - lastCheck < 60_000) return;
    busy = true;
    lastCheck = now;
    try {
      if (!registration) {
        registration = await workers.register('/sw.js', {
          updateViaCache: 'none',
        });
      } else {
        await registration.update();
      }
    } catch {
      // A failed version check must leave the working offline copy in place.
      lastCheck = -Infinity;
    } finally {
      busy = false;
    }
  }

  workers.addEventListener('controllerchange', onControllerChange);
  document.addEventListener('visibilitychange', check);
  document.addEventListener('close', check, true);
  browser.addEventListener('focus', check);
  browser.addEventListener('pageshow', check);
  browser.addEventListener('online', check);
  browser.setInterval(check, 30 * 60_000);
  void check();
}
