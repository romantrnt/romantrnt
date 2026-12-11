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


## Approved tram film integration

The new 960×640 H.264 film was supplied and approved separately on 2026-12-11. Its 16 frames (5 fps, 3.2 seconds, no audio) were inspected as a contact sheet: tram, key, umbrella, foil cloud and material landscape; no Woody character, romantrnt lettering or old profile-reel scene. The source SHA-256 was a81f3155f9307a0e9edc9dbd77887e962ca1d054178871158ec4d58897fc2d08. The normalized web copy is recorded in src/media.json with SHA-256 68cf398a7828904fc8c84ce31aee75124912d9b96ac58d4e81281b0ef99d04ad.

The media guard, Pages build, public artifact guard, TypeScript and real Rust/WASM checks passed. The clean deployment tree contains only index.html, assets/ and .nojekyll. No profile documents, profile GIF, rejected previews or private source metadata are included. Live URL checks follow after deployment.
