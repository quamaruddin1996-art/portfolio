# The MQ-1 Data Engine, Version 2

Portfolio of Mohammed Quamaruddin, data analyst. One scroll-controlled 3D film: a machine opens, one row of data travels from source to dashboard, and the machine closes again.

- Edit all text in `content.ts`. Replace `public/resume.pdf` for a new résumé.
- A fresh install needs Node 22: `npm ci`, `npm run dev`, `npm run build`.
- Pushing to `main` publishes through GitHub Actions (`.github/workflows/deploy.yml`).
- Version 1 is kept complete in the folder next to this one: `mq1-data-engine-v1-backup`.
- Full guide in Roman Hindi: `GUIDE-HINDI.md`.

Useful addresses: `/quick/` (one page, no 3D), `/projects/healthcare/`, `/projects/business-insights-360/`, `/projects/hospitality/`, `/projects/fmcg-sales/`. Add `?no3d` to switch 3D off, or `?tier=1`, `2` or `3` to force a quality level.

Visitors can run their own CSV at `/#yourdata`. The file is read in their browser only. Nothing is sent or saved. Limits: 1 MB, 5,000 rows, 30 columns.

All dashboard, SQL and chart data is invented for the demo and marked as sample.

## Plugins

Sizes are gzip, in the live site. All versions are pinned, and `npm audit` found 0 known vulnerabilities on 1 January 2027.

| Plugin | What it does here | Licence | Version | Size |
|---|---|---|---|---|
| react, react-dom | Page and controls | MIT | 19.3.1 | 80 kB |
| three | 3D drawing | MIT | 0.188.0 | 233 kB |
| @react-three/fiber | Connects React and Three.js | MIT | 9.8.2 | 50 kB |
| @react-three/drei | Studio light and speed monitor | MIT | 10.7.9 | 3 kB, plus 18 kB it brings |
| postprocessing | Bloom, focus blur, edge smoothing, tone | Zlib | 6.39.7 | 26 kB |
| @react-three/postprocessing | Connects those effects to React | MIT | 3.2.4 | 3 kB |
| n8ao (comes with the above) | Soft contact shadows | CC0-1.0 | 2.1.2 | 43 kB |
| three-mesh-bvh | Fast 3D clicks | MIT | 0.10.1 | 23 kB |
| gsap (ScrollTrigger, SplitText, ScrambleText) | Scroll timing and text motion | GSAP standard no-charge licence | 3.15.1 | 41 kB |
| lenis | Smooth scrolling | MIT | 1.3.32 | 5 kB |
| detect-gpu | Chooses a quality level | MIT | 5.0.70 | 3 kB, plus small self-hosted lookup files |
| sql.js | Real SQL database, loaded on first use | MIT | 1.17.0 | 19 kB + 337 kB |
| d3-array, d3-scale | Dashboard sums and scales | ISC | 3.2.5, 4.0.3 | 8 kB with helpers |
| papaparse (new in Version 2) | Reads the visitor's CSV, loaded on first use | MIT | 5.7.2 | 7 kB |
| lucide-react | Button icons | ISC | 1.98.0 | 2 kB |

Build only, 0 kB in the live site: vite 8.4.6 (MIT), @vitejs/plugin-react 6.4.0 (MIT), typescript 7.1.2 (Apache-2.0), shiki 4.8.3 (MIT), node 22.24.0 and the `@types` packages (`@types/papaparse` 5.5.3, MIT, is new in Version 2).

Considered and not used:

| Tool | Why not |
|---|---|
| WebGPU | The contact shadow and effects plugins draw with WebGL. Switching would remove them, so the site uses WebGL everywhere. |
| Rapier physics | It was not installed in Version 1. The moving parts follow fixed mechanical paths, so they use damped motion in code. |
| Blender, model files, compressed textures | Blender is not on this computer. All shapes and surfaces are made in code, so there are no model or texture files to load. |

Used for testing, not part of this project: Playwright 1.42.1 (Apache-2.0), axe-core 4.14.1 (MPL-2.0), Lighthouse 13.9.1 (Apache-2.0).

## Outside assets

| Type | Source | Licence |
|---|---|---|
| Font: Archivo | Fontsource, 6.0.2 | SIL Open Font License |
| Font: JetBrains Mono | Fontsource, 6.0.2 | SIL Open Font License |
| 3D models, textures, studio lighting, sounds, drawings | None from outside. All made in code | Own work |
| Sample CSV files in `public/samples/` | Invented for this site | Own work |

Font licences are in `public/fonts/`.
