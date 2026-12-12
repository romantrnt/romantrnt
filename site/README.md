# Roman / Objects out of place

React + TypeScript with real Rust/WASM. Five public projects, mutable letters, a warehouse scene, Aqua/Leopard-era Macintosh windows, an abstract film background and a dithered footer. No backend, analytics or visitor database.

## Development

Install Node 22+, Rust 1.100.1 and the `wasm32-unknown-unknown` target. Run `npm ci`, `npm run build`, `npm test`, or `npm run dev`.

`npm run build:pages` produces the deployable build at the `/romantrnt/` base and validates its asset paths. It deliberately fails until the new film is approved and its MP4 and poster are present. It never falls back to the old profile reel.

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

The source branch contains the original profile files for history, so it must **never** be selected as the Pages publication source. The deploy branch `personal-site-live` must contain only `index.html`, `.nojekyll` and the verified build's `assets/` directory. Profile GIFs, source code, rejected previews and private hosting metadata must not be copied there.

The owner confirmed the current mixed-media film on 2026-12-12 and authorized publication. Do not use frames from the profile GIF, the Woody/letters/wall trial, any rejected preview, or the old reel as either video or poster.

After receiving the approved film, run `npm run stage:pages` from `site/`. This runs media, build and path checks, then creates an isolated clean publication directory (by default `../roman-pages-public` beside the repository). It does not copy the source branch root or profile media. The destination must be empty, preventing old rejected files from surviving a merge-copy. `PAGES_STAGE_DIRECTORY` can select another fresh empty directory.

Create the separate `personal-site-live` deployment branch from that clean directory, commit and push normally without force, and configure Pages to use that branch with path `/`. Do not merge the profile/source tree into the deployment branch. Before changing settings, verify that Pages and its custom domain remain unused; stop if another site appeared. Preparation commits do not publish while Pages is disabled.

## Credits

Project descriptions and object icons come from the public [romantrnt profile](https://github.com/romantrnt/romantrnt). The warehouse plate is generated, and the interactive clerk is an original SVG drawing. The footer uses a generated Bayer threshold pattern. Font and dependency license notices are included with the assets.
