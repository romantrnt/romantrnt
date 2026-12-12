# Live Pages refinement — 2026-12-12

Pages is now active at https://romantrnt.github.io/romantrnt/, served from the unchanged `personal-site-live` branch root. The owner enabled Pages after the earlier permission block below. Current deployed release: `558a09cee2801c060061b20c15bf8bdb57692df2`; source implementation: `cf56c94`.

- Restored the original `dcf59b0` speech bubble silhouette (48% / 46% / 48% / 18% radii), retaining complete line boxes, safe inner padding, wrapping and responsive clearance. All five quips were checked on the live desktop and narrow site without clipping.
- Restored the exact footer markup from Sites version 2, commit `c07fbbe`, with the existing original desktop/mobile footer CSS. No dither footer markup or generated dither asset is served.
- Shared traffic-light row in both inspectors: three 12×12 px circles, x offsets 0/18/36, y offsets all 0; confirmed on all five live project dialogs at 1180 and 333 CSS px. Red dialog close and Escape work; the previously decorative lights remain decorative.
- Dark surfaces, borders and gradients use neutral equal-RGB greys. Browser computed styles confirm neutral page/header, panels, title gradients, buttons, captions, bubble, footer and backdrop. Dark warehouse background is greyscale; the approved video, original character, object art, letters and system lights keep their authored colours.
- Removed the letter hover labels from the DOM; no native title or tooltip remains. Real mouse hover changed M from variant 1 to 2 with zero tooltip nodes, click changed it to 3, and Enter activation worked. Accessible names and pointer cursor remain.
- Live URL returned HTTP 200 with fresh hashed assets on normal reload (no cache-busting query): `index-C4kmK65S.js` and `index-BmTEwbHa.css`. All 29 production files returned 200 and matched the local dist byte for byte, including MP4, poster, WASM and fonts.
- Both themes were inspected visually wide and narrow; five project dialogs stayed within the 333 px viewport. All images loaded, no horizontal overflow, footer links remained visible. The approved 5.4 s muted loop plays after scrolling, readyState 4; actual live MP4 URL uses `/romantrnt/assets/project-field.mp4`. Rust/WASM running state and letter mutations were verified live. Loader remains the same ascii-reveal implementation.
- Build/path/media checks, TypeScript and meaningful WASM tests passed. No real touchscreen or separate physical mobile device was available; native mouse, click and keyboard plus a 333 CSS-pixel browser viewport were used.
- `main`, profile README/GIF, Sites access and Pages source/domain settings were not changed. No rejected media is in the deployed tree.

Earlier preparation/publication notes below are historical.

---

# Approved film release — 2026-12-12

The owner confirmed the new mixed-media loop and explicitly authorized Pages publication. The earlier pending/withdrawn entries below are historical. Current film: 960×640, 5.4 seconds, 5 fps, H.264, silent; web SHA-256 `e499abbf9d2ce01b3ab9efa2d29faba1e3d93608588890a127a87812727a4680`. All 27 input frames inspected: courtyard/puddle, umbrella, knitted cloud and paper plane; no Woody, lettering, tram or profile-reel frames.

Production build, TypeScript, public asset-path guard and real WASM tests pass. The exact production build plays the approved loop after scrolling at a 333 CSS-pixel viewport; project dialog stays within the viewport. Pages source was unconfigured at the prepublication check. Deployment attempt and final state are recorded below.

## Publication attempt and final verification

- Source pushed normally to `personal-site-pages`, release commit `e919e3f85b35bcddf8e5d3e25fe78f2545e267d5`.
- Clean deploy artifact pushed normally to `personal-site-live`, commit `564f7137a9da69b91f351226d51f72bfec0d3875`. The branch root contains only `.nojekyll`, `index.html`, and `assets/`; current assets contain only the confirmed film/poster, no rejected movies or profile GIF.
- The browser-tested production dist is byte-identical to the canonical publication dist (30 files). Tests passed at 1180 and 333 CSS pixels: both themes, all five project dialogs, keyboard letter activation, WASM running, readable labels, no horizontal overflow, video duration 5.4 s / readyState 4 / muted / loop / no controls. The movie plays in its visible section and pauses offscreen. This is desktop browser testing at narrow width, not a real touchscreen/device test. Earlier reduced-motion implementation checks remain applicable; no new OS preference emulation was performed during this release.
- POST `repos/romantrnt/romantrnt/pages` with legacy source branch `personal-site-live`, path `/`, was denied: HTTP 403 `Resource not accessible by integration`. No setting change occurred; readback confirms `has_pages=false`, GET Pages API 404, and unauthenticated `https://romantrnt.github.io/romantrnt/` returns 404. Public interaction/media verification could therefore not run. The failed creation was not retried without new rights.
- `main` remains `3dce90dc10a2cd004db953e921bd4ceb6b873245`; no profile README/GIF or other site/access changes were made.
- To complete: with Pages write and Administration write permissions, enable Pages from `personal-site-live` root `/` (Deploy from a branch), then wait for the GitHub Pages build and verify the returned public URL. Do not choose the source branch or main.

---

# Pages preparation checks

Prepared 2026-12-11. This is a source checkpoint pending the approved new abstract film, not a published final website.

- Existing repository: public `romantrnt/romantrnt`, only `main` existed before preparation.
- Pages inspection returned 404 / `has_pages=false`; there was no workflow, CNAME or deployment environment. The project Pages URL returned 404. No other live site was replaced.
- Source is isolated under `site/` on `personal-site-pages`. Root profile README, `docs/readme/` assets and existing root assets are preserved.
- Vite production output was built with `/romantrnt/` and served locally at that subpath for browser checks. CSS, font, image, dither mask and WASM paths were validated against the real generated files.
- The current Wwatcher implementation was read at commit `8f18dff9e613377f599330eabcd802e6205a3761`: `ui/app.tsx` DitherStage and BootSkeleton, `public/style.css`, and its pinned `ascii-reveal@0.3.0` dependency. The same package and dither skeleton variant are used here.
- Desktop browser check at 1180 CSS pixels: both global themes, original warehouse, all five project windows, close button, Escape, source links and dithered footer. The window style was updated to the requested 2005–2010 Aqua/Leopard era.
- Narrow browser check at 333 CSS pixels: all five windows remained inside the viewport and scrollable; project targets did not overlap; all images loaded; there was no horizontal overflow. Both theme palettes reached header, warehouse, project area, open windows and footer.
- Real Rust/WASM loaded at the subpath and displayed its running state. Unit checks cover all twelve glyph states per letter, physics, reset and independent counters.
- The separate old video player and scene-settings strip are absent. The old reel is not included in the site assets.
- The film installer was checked against an isolated synthetic encoding fixture outside the site. The fixture is never copied into the real source or build. The actual media manifest remains `approved=false`.
- Final build/media guard fails deliberately while the approved film is missing. No final Pages publication has happened, and video playback plus the eventual live Pages URL remain unverified.
- Real touchscreen input was not independently verified; native button clicks and keyboard activation were exercised.

Completion: install the user-approved film with `node scripts/install-film.mjs <absolute-input-path>` from `site/`, run `npm run stage:pages`, inspect and commit the staged build, recheck Pages/domain settings, enable the separate clean personal-site-live branch source, push normally, and verify the actual returned Pages URL and its media in a browser.


## Rejected-media exclusion

The profile GIF remains unchanged in repository history and `docs/readme/`, but those files must not be served by Pages. The source branch is not a deployment artifact. Publication staging now copies only the verified dist index and assets into a fresh empty directory for a separate `personal-site-live` branch. Its root allowlist excludes profile/source directories. The build validator rejects GIFs, unexpected movie files and known old-reel references. The real media manifest is still unapproved; no new or rejected film has been connected or published.



## Withdrawn tram candidate

The tram MP4 was supplied as approved, inspected and built, but the owner rejected it while Git pushes were completing. Both prepared source and deployment branches had received it; Pages itself had not been enabled and the Pages URL still returned 404. The candidate video and its poster are removed from the current branches by ordinary follow-up commits, and src/media.json is reset to approved=false with no checksum. The inactive deployment build is replaced by the earlier no-film state. No main/profile files or branch history are rewritten. Previous Git commits retain the withdrawn files in history because force-push and branch deletion are prohibited. Await a newly confirmed MP4 before any publication.
