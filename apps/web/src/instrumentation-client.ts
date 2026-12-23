// Runs before the page's own code. The browser offers "install as an app" only
// once, maybe before the button is there, so the offer is kept for it
// (components/install-button.tsx). This also stops the browser's own banner.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  window.installPrompt = {
    event: event as InstallPrompt['event'],
    manifest:
      document.querySelector<HTMLLinkElement>('link[rel=manifest]')?.href ?? '',
  };
  window.dispatchEvent(new Event('installchange'));
});
window.addEventListener('appinstalled', () => {
  window.installPrompt = null;
  window.dispatchEvent(new Event('installchange'));
});
