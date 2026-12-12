# Working candidate — 2026-12-12

Local/source-only continuation from 264bf1a. No production deployment. Existing Pages remains c3713ac (approved cb76223 tree), and the existing owner-only Site remains published version 5. Main/profile media, Pages source, Site audience and other repositories were not changed.

## Implemented and checked

- Five reviewed hand-authored SVG characters are used by the real hero conveyor, spatial video section and section artwork. Their bytes match the review SVG sources. There is no comparison mockup in the application. The corrected smooth clerk contour, face, original oval bubble, letter forms/colours, Rust physics, Wwatcher skeleton, approved film and compact footer remain.
- All five real Mac previews work and link to independent pages. Folder has real nested paths, breadcrumbs, search/sort, 13 actual local public files and image/video/text viewers. Manual sheet flipping supports buttons, horizontal pointer swipe and arrows. Focus now survives repeated flips; a swipe does not accidentally open the next file. Enter opens the selected file and Escape closes its modal.
- Posts has categories, topic rows and three factual thread pages. About and Contacts have independent scenes. Contact book opens/closes by pointer and keyboard, with only the verified public GitHub and LinkedIn links.
- Playground supports pointer dragging, object selection, colour swatches/custom colour, rotation, real WASM shape changes and full reset. Arrow keys move; Shift moves farther; Q/E rotate; Enter mutates letters. Rotation wraps cyclically, a second pointer cannot steal a drag, and cancelled/lost capture ends it. Six mobile colour targets are 44 px high. Main board plus controls fit the wide viewport together.

## Verification

- Vite builds and public-path/privacy guards passed for /romantrnt/ and /. Each final build has nine HTML entry points and 47 files. All 94 HTTP responses were 200 and byte-identical to the built files. Approved MP4 checksum unchanged. No fixture thread, rejected film, profile GIF, private URL or hosting manifest is in either build.
- TypeScript and meaningful Rust/WASM checks pass: identity, independent twelve-state glyph cycles, physics settlement, gravity, vertices and reset. WASM shape changes were also exercised through the browser on both bases.
- Actual browser inspected at 1170 and 333 CSS px, both themes: all five section navigations, real files, direct thread/file entry, refresh, back, modal close, manual page turns, search/category filters, contact book, gameplay controls and video background. No horizontal document overflow observed; all section images loaded. Dark page/board/control surfaces have equal-RGB neutral greys. Approved muted 5.4-second video reached readyState 4 and played while its section was visible.
- Conditional fourth-topic test: temporarily added only a data record, built both bases, visited /posts/qa-fourth-entry/ and /romantrnt/posts/qa-fourth-entry/ and refreshed both successfully. Restored the three real records and rebuilt. No fourth source or output HTML remains. Categories are deduplicated.

## Limits

Managed preview failed: relay could not open browser port 4173 (readiness timeout). As previously authorized, the exact production builds were checked through a loopback server in Cloud Browser; no externally shareable preview link was created. Screenshots are real local production renders, not deployed-site screenshots.

Chrome explicitly blocks DevTools by organization policy, so device/touch emulation could not be enabled. Native mouse pointer dragging/swiping, click controls and keyboard were checked at narrow width. Physical touch and touch emulation are not claimed as tested. Pointer capture, pointer-id/cancel handling and touch-action were inspected. Reduced-motion guards remain for film, springs, skeleton, book and paper animation, but an OS preference change was not performed. Browser extension metadata errors were observed; no application failure appeared during these checks.
