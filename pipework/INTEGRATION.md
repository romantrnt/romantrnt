# Pipework in a scroll section

Use a same-origin static directory. The supplied example is `section.html#player`. No change to a portfolio is required to try it. The game runs in its own document with local queue emulation and prepared images.

## Install

Extract the contents of the static ZIP directory containing `index.html` to a path such as `/works/pipework/`. Keep file names, subdirectories and the trailing slash. Add the module once on the containing page and choose a lesson number from 1 to 9.

```html
<script type="module" src="/works/pipework/embed.js"></script>
<pipework-player id="pipework" level="6" theme="auto">
  <a href="/works/pipework/?level=6">Open Pipework</a>
</pipework-player>
```

The link is a fallback before the element loads. Native lazy loading may fetch the editor before it enters the viewport. For a strict opt-in, import the module only after opening the section. Keep the element mounted after activation to preserve its state. The module resolves its assets relative to its own URL. Serve it as a separate module from the game directory. An optional parent stylesheet can reserve space or set the preferred height.

```css
pipework-player {
  display: block;
  width: 100%;
  --pipework-offset: var(--site-header-height, 0px);
  --pipework-height: calc(100dvh - var(--pipework-offset));
  block-size: var(--pipework-height);
  scroll-margin-block-start: var(--pipework-offset);
}
```

By default the player fills the viewport below the header. Set the offset to the actual height of any sticky site header. Keep the container full width, without extra frames, padding, a height cap or a second set of controls. Leave at least 320 × 298 CSS pixels. Play appears in the graph's command row. On narrow screens it takes the place of the inactive Run control. Exit and Open standalone share the editor's tab strip. The host can still scroll over them while playing. Avoid an overlay, a touch-action lock or a document-wide wheel handler over the game.

## Theme

The standalone editor follows the system by default. Choose System, Light or Dark in the native theme menu or the pause dialog. Choices persist in local preferences. The bundled frame can follow the same setting without a host theme controller.

For a site with a theme controller, set `theme` to `auto`, `light` or `dark` and `resolved-theme` to `light` or `dark` on the element before connection and whenever the site changes. In auto mode, omit the second attribute to follow the system directly. Read `event.detail.mode` from the bubbling `pipework:theme-request` event on this element, apply it through the site's theme setter and reflect both values. Only an explicit choice in a playing guest emits a request. System changes and host updates do not echo. The native palette service updates graph colors and controls in place.

For a direct bridge, omit the attributes and send `{channel:"pipework/player/1",type:"pipework:theme",mode,resolved}` after `ready` and on changes. Use the exact same-origin frame window and target origin. Accept `{channel:"pipework/player/1",type:"pipework:theme-request",mode}` only from that window and origin. Reject invalid or inconsistent values. Choose one bridge per player. Existing play, park, ready, level, error and synchronous `pipework-exit` events remain compatible. The optional `dock:true` on ready signals shared header support. The optional `quiet:true` lets the player explain a saved preference for disabled attacks. Neither field requires a host action.

## Interaction contract

| State | Behavior |
| --- | --- |
| Loading or idle | A lazy same-origin frame renders a still preview. The frame is inert, skipped by Tab and excluded from pointer hit testing. Touch scrolling, wheel, taps and page keys stay with the host. Only a visible, ready Play button shows the invitation wave. Reduced motion keeps a static ring. |
| Play | Click or tap the Play button or its label, or press Enter or Space on the focused button. A partially visible board is brought into view, then the graph receives focus. Play starts the attack clock unless attacks are disabled. The first scout enters after 3–5 active seconds. Drag, wheel, pinch and shortcuts work inside. Scrolling outside remains native. |
| Exit | The visible Exit button and Escape, including inside a dialog, stop play and return focus to the host Play button without scrolling the page. A pending wire drag is cancelled. Close an open dialog with its close button after resuming. |
| Leave the board | Clicking or focusing outside releases control without taking focus back. Scrolling the whole frame offscreen or hiding the document suspends play. Returning to the section leaves it idle until Play. |
| Resume | The same frame retains edits, camera, selected lesson, damage, results and jobs. Game time, canvas rendering and recurring VueUse frame callbacks stop while parked. Play resumes only the active subscriptions. A fresh lesson fits its first view to the screen. A manually framed view retains its center and zoom on rotation. Resizing can update the still, minimap and selection without advancing game time. |
| Open standalone | The adjacent link navigates this tab to the current lesson from its starting graph. Use Graph → Save As first to keep edits. In the standalone pause menu choose Fullscreen where supported. Embedded mode never requests fullscreen. |

Use `#pipework` on the containing page to link to the element. A direct lesson link such as `/works/pipework/?level=8` opens standalone. An absent or invalid lesson selects 1. Set `level` before connecting the element. Keep it mounted during scrolling and navigation within the section. Unmounting, reloading or following the standalone link ends the in-memory session. The standalone link updates as lessons change. A copied address opens the original exercise. The guest uses a lesson query and replaces its own route. Changing lessons inside the player does not add Back steps to the host. The module never rewrites the host location. The host can read its own lesson query and set the initial `level` before connecting the element.

No host API calls or credentials are needed. The module and frame check the sender window and the exact origin for their private messages. They exchange readiness, activation, release and lesson numbers. Escape dispatches a synchronous event on the owning frame so the Play button receives focus before the next input. This also applies immediately after Play, before the queued activation reaches the editor. A frame already returned to the page ignores late activation. A bare iframe does not implement the input contract. No parent keyboard trap, scroll forwarding, site router, telemetry, model files or server API is needed.

The host enables Play only after the required local resources, first graph and loading animation have finished. The guest removes `#splash-loader` before announcing readiness. If an essential local file is missing, the header shows Retry and input stays with the page. Restore the complete static directory and press Retry. No Google API, Firebase login or remote script exception is needed. The standalone fallback also supports a missing `local.js`. Keep the player mounted while parked, including when implementing scroll reveal effects.

## Files and hosting

- Use local HTTP for testing and an origin shared by both documents. Serve JavaScript as JavaScript and CSS, fonts, SVG, PNG, text and ZIP files with their correct MIME types. Return the real files instead of a site router fallback. Avoid paths containing `/api/`, `/internal/`, `/templates/` or `/manager/`.
- Keep `embed.js`, `embed.css`, `index.html`, `local.js`, `game.css`, `pipework.svg`, `assets/`, `art/` and all other packaged files together. No bundling into the host application is required. Keep the release and its source synchronized on every update.
- The host must allow its own script, stylesheet and frame. The tested host policy was `default-src 'self'; frame-src 'self'; object-src 'none'`. The editor document carries its own CSP including local evaluation for the pinned frontend, inline styles and local data and blob URLs. An additional stricter response policy or a sandboxed opaque origin can prevent startup. Keep host policy separate.
- Embedded drafts stay in the mounted frame. No workflow or graph identifier is sent through the URL or player messages. Standalone Back, Forward and reload can restore a local draft. On leaving a standalone document, a temporary `pipework.v05.visit.<random ticket>` session storage item supports that visit until restored or the tab expires. This is same-origin tab storage. Do not copy it into other storage or analytics.
- Only `pipework.v05.preferences` and `pipework.v05.files` persist in this app's local storage. They hold completed lessons, attack and theme preferences and explicitly saved workflows. Native workspace and client keys are isolated in memory. Storage quotas and restrictions still apply. Export JSON for a portable copy.
- Pipework is an independent adaptation of ComfyUI Frontend 1.45.15, GPL-3.0-only. Preserve the copyright, warranty and attribution notices, LiteGraph's MIT notice and dependency notices. Keep `COPYING.txt`, `credits.txt` and the matching complete `pipework-source.zip` available at the same relative URLs and through Help → About Pipework. For modified distributions include dated changes and corresponding source and build scripts for the shipped version.

## Local checks

With the development source installed and preview running, use `node tests/embed.mjs`, repeat with `--touch`, then run `node tests/embed-escape.mjs` and `node tests/embed-layout.mjs`. Repeat the layout test with `--bounds` to include explicit heights and a quarter-second hold at the destination socket. Run `node tests/suspension.mjs` and repeat with `--touch` to check repeated Play and Exit, resizing and offscreen suspension. Only the test instruments animation callbacks in the child document. `node tests/embed-damage.mjs` records an interrupted job, a suspended bite and a manual repair using the real game clock. Extract the static ZIP into `.cache/packed/` keeping its version directory and run `node tests/packed.mjs` for the separate nested-path and storage test. The tests use one Chromium page with a real iframe. Touch is emulated. Check `node tests/startup.mjs webkit` for direct entry, the example, arrival from another page, Back, Forward and reload. Repeat with `--faults` for genuine local 404s and Retry. Substitute `chromium` and `firefox` for the other engines. Verify that Play never covers a visible splash. Test on target devices before shipping. The example is a fixture independent of any portfolio.
