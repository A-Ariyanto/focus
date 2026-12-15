/**
 * Focus — Content Script: Lightweight Enforcer
 *
 * Fallback for the background SW's webNavigation.onBeforeNavigate handler.
 * The primary blocking happens in the background service worker.
 *
 * This content script:
 *   1. Checks the page once on injection
 *   2. Checks again when the blocklist or settings change
 *
 * Blocking is by domain, and in-page navigation (pushState, replaceState,
 * popstate) cannot change the domain, so it does not need to be watched.
 */

(function () {
  'use strict';

  // ===========================================================================
  // Domain Helpers
  // ===========================================================================

  function getCurrentDomain() {
    try {
      return window.location.hostname.replace(/^www\./, '').toLowerCase();
    } catch {
      return '';
    }
  }

  function isDomainBlocked(domain, blocklist) {
    for (const blocked of blocklist) {
      if (domain === blocked || domain.endsWith('.' + blocked)) {
        return true;
      }
    }
    return false;
  }

  // ===========================================================================
  // Blocking Check
  // ===========================================================================

  /**
   * Check if the current page should be blocked.
   * If so, redirect to the extension's blocked.html page.
   */
  async function checkAndRedirect() {
    const domain = getCurrentDomain();
    if (!domain) return;

    // Don't check if we're already on the blocked page
    if (window.location.href.includes(chrome.runtime.id)) return;

    try {
      const [blocklistResult, settingsResult] = await Promise.all([
        chrome.storage.local.get('blocklist'),
        chrome.storage.sync.get('settings'),
      ]);

      const blocklist = blocklistResult.blocklist || [];
      const settings = settingsResult.settings || { blockingEnabled: true };

      if (settings.blockingEnabled && isDomainBlocked(domain, blocklist)) {
        const blockedUrl = chrome.runtime.getURL('blocked.html')
          + '?url=' + encodeURIComponent(window.location.href);
        window.location.href = blockedUrl;
      }
    } catch (err) {
      // Storage read may fail if extension context is invalidated — ignore
    }
  }

  // ===========================================================================
  // Storage Change Listener
  // ===========================================================================

  chrome.storage.onChanged.addListener((changes, area) => {
    if ((area === 'local' && changes.blocklist) ||
        (area === 'sync' && changes.settings)) {
      checkAndRedirect();
    }
  });

  // ===========================================================================
  // Initialization
  // ===========================================================================

  // Immediate check on injection
  checkAndRedirect();
})();
