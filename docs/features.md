# How Focus works

Markdown file explaining how key features works, what it does, how it does it, what it stores and which browser permissions it needs. For the reasoning behind the design, see
[Design process](design-process.md).

## Revision history

| Date | Change |
|---|---|
| 15/12/2026 | Initial documentation: Website Blocker |
| 15/12/2026 | Website Blocker: page check no longer watches in-page URL changes |
| 15/12/2026 | Website Blocker: tabs return to the exact original URL, including URLs that contain `%` |

## Contents

- [Website Blocker](#website-blocker)

## Website Blocker

### What it does

You keep a list of distracting sites. When you visit one of them, or any of
its subdomains, you see a "Stay Focused" page instead. For example, blocking
`youtube.com` also blocks `m.youtube.com` and `music.youtube.com`, but not
`notyoutube.com`. When you remove a site from the list, or switch blocking
off, tabs showing the blocked page return to the page you were trying to visit.

### How it works

1. **You add a site.** In the popup, open the **Blocklist** tab and type a
   domain or paste a URL. Before the site is saved, the extension removes the
   protocol, the path and `www.`, and changes the text to lowercase. For
   example, `https://www.YouTube.com/watch?v=x` becomes `youtube.com`.
   *(`src/popup/components/Blocklist.jsx`)*
2. **The extension checks each page you open.** When a tab starts to open a
   page, the background script compares the site's domain with the blocklist.
   If the domain matches and blocking is on, the tab is sent to `blocked.html`.
   The original URL goes with it, in the `?url=` part of the address.
   *(`src/background.js`, `webNavigation.onBeforeNavigate`)*
3. **A second check runs on the page itself.** A small script runs on every
   page as soon as the page starts to load, and does the same check again.
   This catches any page that step 2 did not stop in time.
   *(`src/content/enforcer.js`)*
4. **Changes apply to open tabs immediately.** When the blocklist or the
   on/off switch changes, the extension checks every open tab again:
   - A tab on a site that is now blocked goes to the blocked page.
   - A tab on the blocked page goes back to its original URL if that site is
     now allowed.

   *(`src/background.js`, `blockActiveTabs()`)*
5. **The blocked page** is red, with a warning sign above "You are blocked",
   then a picture of a cat and the caption "Lock in twin!".
   *(`src/blocked/App.jsx`)*

```mermaid
flowchart LR
  A[Open a site] --> B{Domain on blocklist<br/>and blocking on?}
  B -- No --> C[Page loads normally]
  B -- Yes --> D["blocked.html?url=…"]
  E[Blocklist or switch changes] --> F[Check all open tabs again]
  F -- site now blocked --> D
  F -- site now allowed --> G[Return to original URL]
```

### What it stores

| Key | Storage area | Contents |
|---|---|---|
| `blocklist` | `chrome.storage.local`: this device only | List of domains, e.g. `["youtube.com", "reddit.com"]` |
| `settings.blockingEnabled` | `chrome.storage.sync`: follows your browser account | `true` or `false`. If it is not set, blocking is on. |

All of this data stays in your browser. Nothing is sent to a server.

### Permissions

| Permission | Why the blocker needs it |
|---|---|
| `webNavigation` | To see when a tab starts to open a page, before the page loads |
| `tabs` | To send a tab to the blocked page, and back again |
| `storage` | To save the blocklist and the on/off switch |
| Host access to all sites (`<all_urls>`) | The page check (step 3) must be able to run on any site you might block |

### Limits and known issues

- A blocked site can show for a moment before the blocked page appears.
- You cannot block `localhost` or another hostname that has no dot in it.
- The blocked page has no "let me through" button. To get past it, switch
  blocking off in the popup.
