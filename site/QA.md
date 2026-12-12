# Approved film release — 2026-12-12

The owner confirmed the new mixed-media loop and explicitly authorized Pages publication. The earlier pending/withdrawn entries below are historical. Current film: 960×640, 5.4 seconds, 5 fps, H.264, silent; web SHA-256 `e499abbf9d2ce01b3ab9efa2d29faba1e3d93608588890a127a87812727a4680`. All 27 input frames inspected: courtyard/puddle, umbrella, knitted cloud and paper plane; no Woody, lettering, tram or profile-reel frames.

Production build, TypeScript, public asset-path guard and real WASM tests pass. The exact production build plays the approved loop after scrolling at a 333 CSS-pixel viewport; project dialog stays within the viewport. Pages source is still unconfigured at the prepublication check; public verification follows deployment.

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
