# Roman / Objects out of place

React + TypeScript with real Rust/WASM. Five rooms — Folder, Posts, About, Contacts and Playground — mutable letters, a warehouse scene, Aqua/Leopard-era Macintosh windows, an abstract film background and the original compact footer. No backend, analytics or visitor database.

## Development

Install Node 22+, Rust 1.100.1 and the `wasm32-unknown-unknown` target. Run `npm ci`, `npm run build`, `npm test`, or `npm run dev`.

`npm run build:pages` produces the deployable build at the `/romantrnt/` base and validates its asset paths. It checks the approved film checksum and requires its MP4 and poster. It never falls back to the old profile reel.

## Loading reference

The loader uses the actual `ascii-reveal@0.3.0` package and `AsciiSkeleton variant="dither"`, as used by [Wwatcher](https://github.com/romantrnt/wwatcher/blob/8f18dff9e613377f599330eabcd802e6205a3761/ui/app.tsx#L383). The full-area 48-row skeleton and font loading gate were inspected from that source. Skeletons disappear when the relevant assets are ready; reduced motion disables their animation. The package MIT notice is bundled under `public/assets/licenses/`.

## New film

After receiving the user-approved new film, run:

```sh
node scripts/install-film.mjs /absolute/path/to/approved-new-film.mp4
npm run build:pages
npm test
```

The installer creates `public/assets/project-field.mp4` (H.264, yuv420p, faststart, silent background), `public/assets/project-field-poster.webp`, and the checksum in `src/media.json`. The original input remains untouched. No private file IDs or download links belong in the public source.

## Publication

This site lives only on the `personal-site-pages` branch under `site/`. The profile README, icons and GIF at repository root and under `docs/readme/` remain untouched. There is no CNAME.

The source branch contains the original profile files for history, so it must **never** be selected as the Pages publication source. The deploy branch `personal-site-live` must contain only `.nojekyll` and the verified build: root/nested HTML pages and `assets/`. Profile GIFs, source code, rejected previews and private hosting metadata must not be copied there.

The owner confirmed the current mixed-media film on 2026-12-12 and authorized publication. Do not use frames from the profile GIF, the Woody/letters/wall trial, any rejected preview, or the old reel as either video or poster.

After receiving the approved film, run `npm run stage:pages` from `site/`. This runs media, build and path checks, then creates an isolated clean publication directory (by default `../roman-pages-public` beside the repository). It does not copy the source branch root or profile media. The destination must be empty, preventing old rejected files from surviving a merge-copy. `PAGES_STAGE_DIRECTORY` can select another fresh empty directory.

Create the separate `personal-site-live` deployment branch from that clean directory, commit and push normally without force, without changing the existing Pages source (`personal-site-live`, path `/`). Do not merge the profile/source tree into the deployment branch. Check the current source before pushing; stop if it serves another site. Do not alter Pages settings or the profile main branch.

## Credits

Project descriptions and object icons come from the public [romantrnt profile](https://github.com/romantrnt/romantrnt). The warehouse plate is generated, and the interactive clerk is an original SVG drawing. Font and dependency license notices are included with the assets.

## Pages and public material

The five section routes and three forum threads are prebuilt HTML entry points, so direct visits and refresh work without a server rewrite at either Vite base. Folder uses query parameters for its path and selected file. Its images, local approved film, corrected original clerk SVG and literal README excerpts are public artifacts. The forum and About text use the public READMEs of MISHKA (default `mishka` branch), metuxa and Wwatcher. Contacts contains only the public GitHub and LinkedIn profile. No email address, exhibition transcript, visitor data, profile reel or private hosting URL is included.

Playground supports pointer dragging; arrow keys move the focused object, Q/E rotate it and Enter changes a letter through the local Rust/WASM engine. Colour, rotation and reset have explicit controls. The icon artwork and physical folder are original SVG/CSS.

## Current review candidate

The final rework replaces the rejected uniform room template. Folder is a physical open binder; Posts is a dense forum; About is a working CRT channel selector; Contacts is a wall patch panel; Playground uses the actual five hero letters on the warehouse floor. Final publication to the existing Pages branch and owner-only Site was explicitly authorized on 2026-12-12. The approved main scene and corrected clerk contour remain.

### Add a real forum thread

Add one complete record to `src/topics.json`: unique lowercase hyphenated `slug`, `title`, `category`, local `icon`, `lede`, factual `paragraphs`, and public `sources`. This is the only topic list. The forum, thread reader, Vite HTML entries and build validator all use it. Vite creates any missing thread shell during the build and removes that temporary source shell afterwards; the generated HTML remains in dist. Do not add a separate hardcoded route list.

Build both bases with `npm run build:pages` and `npx vite build --outDir dist-root`; validate the second with `node scripts/verify-public-build.mjs dist-root /`. The fourth-thread QA fixture is not part of the product.
