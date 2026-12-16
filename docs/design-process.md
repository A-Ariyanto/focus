# Focus Design Process

This document captures how the extension UI and interaction model were shaped.

## 1. Product Goal

Focus is a digital wellbeing extension that helps users reduce distraction by:

- tracking time spent on websites
- blocking distracting domains
- showing a calm, clear blocked-page experience
- keeping controls close at hand in the popup
- removing YouTube distractions with granular per-feature control

The design goal was not to make the UI look like a dashboard product. It needed to feel lightweight, direct, and calm enough to support focus rather than compete for attention.

## 2. Design Principles

The UI follows a few consistent principles:

- Low friction: common actions should be visible in one place.
- Soft visual contrast: the interface should feel modern without becoming noisy.
- Clear hierarchy: tracking data, blocking controls, and feedback states should be easy to distinguish.
- Extension-native behavior: the UI must work within Chrome extension constraints, especially CSP and asset loading rules.

## 3. Information Architecture

The popup is split into three primary views:

- Dashboard: shows today's screen time and the top sites by usage.
- Blocklist: manages the blocked domains list and the global blocking toggle.
- YouTube Focus: provides granular toggles for hiding individual YouTube distraction surfaces (feed, sidebar, comments, Shorts, endscreen, merch, sub bar, trending, notification bell, live chat, autoplay).

The blocked page is separate from the popup because it serves a different task: it interrupts distraction without asking for setup or navigation.

## 4. Visual Direction

The visual language uses:

- dark slate backgrounds with gradient accents (dark mode) or a clean light palette (light mode)
- glass-like cards for compact data panels
- violet and cyan accents to suggest energy and clarity
- decorative background elements with color variations for visual depth
- rounded shapes and subtle motion for a calmer feel

A theme toggle lets users switch between dark and light modes. The preference is persisted in `chrome.storage.sync` so it follows the user across devices.

The blocked page does not use this visual direction. It is solid red with a warning sign, a short message and a picture, in both themes. Its job is to stop the user and be readable in one glance.

## 5. Interaction Design

The interaction model is built around small, immediate actions:

- switch between Dashboard, Blocklist, and YouTube Focus with tabs
- add or remove blocked domains from the popup
- toggle blocking on or off with one control
- toggle individual YouTube distraction features on or off independently
- switch between dark and light themes
- show blocked-page context based on the URL that was interrupted

Feedback is kept short and direct. Loading states, error states, and empty states are explicit so the user can tell whether the extension is working.

## 6. Technical Design Choices

The implementation reflects the design goals:

- React is used for popup and blocked-page UI composition.
- Plain background and content scripts are kept for navigation blocking and tracking logic.
- chrome.storage.local stores usage and blocklist data.
- chrome.storage.sync stores settings so the blocker state follows the user.
- The blocked page uses a strict CSP and local assets only.

These choices keep the UI flexible while preserving the reliability required by a browser extension.

## 7. Iteration Notes

The current UI is the result of moving from a vanilla blocked page to a React-based extension entry. That change made the blocked page easier to maintain, but it also required careful handling of build output paths so the popup and blocked page continue to load correctly inside the extension.

In v0.3, the popup grew a third tab for YouTube Focus Mode. The YouTube feature went through two design iterations: the first used a monolithic CSS file with class-scoping on `<html>`, which only allowed an all-or-nothing toggle. The final approach uses individual CSS files per feature injected dynamically via `<link>` tags, giving users independent control over each distraction surface. Dark mode was also added in this version, with decorative background elements to soften the visual feel.

## 8. What This Design Optimizes For

This design prioritizes:

- speed of recognition
- low cognitive load
- easy maintenance
- security compliance
- room for future expansion

## 9. Related Documents

- Architecture decisions: [adr.md](../adr.md)
- Storage model: [schema.md](../schema.md)
- Project overview: [README.md](../README.md)
