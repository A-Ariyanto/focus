# How Focus works

Markdown file explaining how key features works, what it does, how it does it, what it stores and which browser permissions it needs. For the reasoning behind the design, see
[Design process](design-process.md).

## Revision history

| Date | Change |
|---|---|
| 15/12/2026 | Initial documentation: Website Blocker |
| 15/12/2026 | Website Blocker: page check no longer watches in-page URL changes |
| 15/12/2026 | Website Blocker: tabs return to the exact original URL, including URLs that contain `%` |
| 18/12/2026 | Added YouTube Focus |

## Contents

- [Website Blocker](#website-blocker)
- [YouTube Focus](#youtube-focus)

## Website Blocker

### What it does

You keep a list of distracting sites. When you visit one of them, or any of
its subdomains, you see a "You are blocked" page instead. For example, blocking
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

## YouTube Focus

### What it does

You choose which distracting parts of YouTube to hide. Each part has its own
switch in the **YouTube** tab of the popup, and a master switch turns all of
them on or off together.

| Switch | What it hides | Default |
|---|---|---|
| Hide Feed | The videos on the homepage | On |
| Hide Sidebar | The related videos beside a video | On |
| Hide Comments | The comments below a video | On |
| Hide Live Chat | The chat on live streams | Off |
| Hide Shorts | The Shorts menu entry, Shorts rows on the homepage and in search results, and the Shorts tab on channel pages | On |
| Hide Nav Sidebar | The navigation menu on the left | Off |
| Hide Notifications | The notification bell | Off |

### How it works

1. **You change a switch.** The popup saves your choice straight away.
   *(`src/popup/components/YouTubeFocus.jsx`)*
2. **A script runs on every YouTube page.** It hides the homepage feed as soon
   as the page starts to load, before it has read your settings, so the feed
   cannot flash on screen. Then it reads your settings and shows the feed again
   if Hide Feed is off. *(`src/content/youtube-focus.js`)*
3. **The script adds its own CSS to the page.** YouTube sends the page as
   normal, with all of its own CSS and content. For each switch that is on, the
   script adds a small stylesheet of its own, which tells the browser not to
   show that part. For example, Hide Comments adds this rule:

   ```css
   ytd-comments#comments { display: none !important; }
   ```

   `display: none` means "do not draw this", and `!important` makes the rule
   win over YouTube's own CSS. Nothing is blocked or deleted: the hidden parts
   still download, they are only not shown. When you turn a switch off, the
   script removes its stylesheet and the part appears again.
   *(`public/content/youtube/`)*

   Two switches do one more thing: Hide Sidebar also centres the video, and
   Hide Notifications also removes the unread count, such as "(3)", from the
   tab title.
4. **Changes apply to open tabs immediately.** You do not need to reload.
5. **It follows you around YouTube.** YouTube changes pages without a full
   reload, so the script checks again each time you move to another page.
   Hide Feed only applies on the homepage, and the feed is hidden before the
   homepage finishes loading.
6. **The master switch overrides the rest.** When it is off, the script removes
   all of its stylesheets and YouTube looks normal. Your other switches keep
   their settings for when you turn it back on.

```mermaid
flowchart LR
  A[Open a YouTube page] --> B[Hide the feed early]
  B --> C[Read your settings]
  C --> D{Master switch on?}
  D -- No --> E[Remove all of our stylesheets]
  D -- Yes --> F[Add a stylesheet for each switch that is on]
  G[You change a switch] --> C
  H[You move to another YouTube page] --> C
```

### What it stores

| Key | Storage area | Contents |
|---|---|---|
| `settings.youtubeFocus` | `chrome.storage.sync`: follows your browser account | `true` or `false` for the master switch (`active`) and for each switch above |

Settings saved by older versions can still contain the removed switches
(`hideTrending`, `hideEndscreen`, `hideMerch`, `disableAutoplay`). They are
ignored.

All of this data stays in your browser. Nothing is sent to a server.

### Permissions

| Permission | Why YouTube Focus needs it |
|---|---|
| `storage` | To save your switches |
| Access to `youtube.com` | To run the script that adds the stylesheets |

### Limits and known issues

- The stylesheets find parts of the page by YouTube's own names for them, such
  as `ytd-comments`. When YouTube renames a part, that switch stops working
  until its stylesheet is updated.
- Hidden parts still download, so YouTube Focus does not save data.
- Hide Shorts does not stop a Shorts link from opening. The video still plays.
- If YouTube shows "Shorts" translated, as in Japanese, the full menu entry and
  the channel tab stay visible.
- Hide Sidebar also hides side panels such as the transcript, and leaves an
  empty space on the right of the video.
- Hide Nav Sidebar leaves an empty space on the left on wide windows.
