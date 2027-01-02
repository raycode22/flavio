# Dependency and license review

## Eight-tool distribution · 2027-01-02

The owner-selected QR tool adds `uqr` 0.1.3 (MIT) as a lazy browser dependency. `jsqr` 1.4.0 (Apache-2.0) is development-only and independently scans the downloaded PNG in browser tests; no decoder ships in the application. Existing Vue, router, build and test versions are unchanged. This local checkpoint does not claim a fresh registry/advisory or maintenance review.

Fluent 24 Regular paths are stored in [icons](../../src/icons.ts), whose provenance comment records `@iconify-json/fluent` 1.2.63. [The Microsoft MIT notice](../../public/fluent-license.txt) is copied into the distribution; there is no icon network request. The build-generated dependency notice now contains the installed `uqr` license alongside the Vue/router notices. Browser tests compare these texts to local license files. The offline inventory includes all four notices: dependency, Tailwind, Vite and Fluent.

The local validation environment remains Node 26.13.1/npm 11.20.0, not the pinned release toolchain. App license, artwork/brand rights, host terms, tooling-risk acceptance and publication remain owner decisions. The counts and distribution description below belong to the older six-tool lock/build and must not be reused as an inventory of this checkpoint.

## Six-tool distribution · 2027-01-01

The [manifest](../../package.json) matches the [lock](../../package-lock.json) root for dependencies, dev dependencies and engines. `npm ls --all` passed; 203 installed package records match versions, 37 absent records are optional. Of 240 non-root records, MIT 189, Apache-2.0 19, MPL-2.0 12, ISC 7, BSD-2-Clause 7, BlueOak-1.0.0 3, BSD-3-Clause 2 and 0BSD 1. These counts are not a list of distributed packages.

- Ship the entire static build. [Browser checks](../../tests/shell.spec.ts) compare `third-party-licenses.txt` with the installed Vue 3.5.48 reactivity, runtime-core, runtime-dom and shared modules and vue-router 5.7.7. Include `tailwind-license.txt` for Tailwind 4.3.5 CSS and `vite-license.txt` for Vite 8.4.6 core preload code injected into the entry. All three are MIT notices. The [build](../../vite.config.ts) stops for review if the Vite core boundary disappears.
- The JSON and distribution workers use local sources and browser APIs. No external fonts, codec binaries, bundled browser, component kit or Workbox. The manifest, two installation PNGs and SVG matched [local files](../../public) byte for byte. This does not establish ownership.
- Local check used Node 26.13.1/npm 11.20.0. Repeat with the pinned toolchain before release. Retain the [npm tooling disposition](../development/NPM-AUDIT.md); no new advisory clearance. Owner confirmation of application licensing, artwork and brand rights, host terms and approval to distribute remains required.

## Phase 2 experiment

Disposable npm resolution observed on the probe host, 2026-12-29. **Not a production manifest, license grant or security clearance.** Package dates are release activity signals from registry metadata, not support guarantees. [Technical validation](TECHNICAL-VALIDATION.md) records the environment and measured trade-offs.

| Package and observed version | Published | Declared license | Disposition and boundary |
| --- | --- | --- | --- |
| vue 3.5.48 | 2026-12-18 | MIT | Proposed browser runtime; component state and rendering. |
| vue-router 5.7.7 | 2026-12-24 | MIT | Proposed runtime; history and lazy routes. No optional state integrations needed. |
| vite 8.4.6 / @vitejs/plugin-vue 6.1.2 | 2026-12-24 / 2026-12-18 | MIT | Proposed build and Vue SFC compilation. |
| typescript 6.0.3 / vue-tsc 3.4.5 | 2026-04-16 / 2026-12-26 | Apache-2.0 / MIT | Proposed checker pair, development only. Do not upgrade compiler alone. |
| tailwindcss / @tailwindcss/vite 4.3.5 | 2026-11-06 | MIT | Proposed build styling; inspect emitted CSS and retain notices. |
| vitest 5.1.2 / @playwright/test 1.66.1 | 2026-11-25 / 2026-12-17 | MIT / Apache-2.0 | Test only. Browser binaries and shared libraries are separate, not shipped. |
| @nuxt/ui 4.13.3 | 2026-12-16 | MIT | Compatible [standalone integration](https://ui.nuxt.com/docs/getting-started/installation/vue); defer runtime, theme and transitive cost. |
| jsonc-parser 3.3.1 | 2024-06-24 | MIT | Conditional DEV1-only worker dependency. Older release; assess maintenance and strictness again. Full standalone Vite library probe 19.85 kB raw / 6.56 kB Vite gzip, not an incremental app size. |
| vite-plugin-pwa 2.0.0 | 2026-10-03 | MIT | Conditional public build tool. Workbox build/window 7.4.1 MIT resolved; generated worker code ships, window helper only if used. Review lifecycle gaps first. |
| @fontsource/inter 6.0.1 / pngjs 7.0.0 | 2026-12-27 / 2023-02-20 | OFL-1.1 / MIT | Font and icon generation fixtures only. Prefer system fonts and reviewed local assets. No automatic adoption. |

## Compatibility and maintenance

- npm 11.20.0 and Node 26.13.1 worked for the disposable builds. Vite declares Node `^20.19.0` or `>=22.12.0`; use a maintained LTS satisfying the entire selected tree and rerun on that exact version before locking. Plugin Vue accepts Vite 5–8, Tailwind plugin 5.2–8, router accepts Vue `^3.5.34` and Vite `^7.3.0` or `^8.0.0` on the tested lines. These are peer ranges, not tests of every combination.
- TypeScript 7.1.2 (Apache-2.0, 2026-12-17) produced an invalid peer tree: vue-tsc resolved Volar TypeScript and language-service 2.5.0-alpha.3 with a compiler ceiling below 7. Resolving TypeScript 6.0.3 restored a zero exit from `npm ls --all`. Require both typecheck and production build; do not force peers. Recheck prerelease transitives before adoption.
- `vite-plugin-pwa` → `workbox-build` → `glob` 11.1.0 produced a deprecation and security warning. Build-only exposure still matters. Before adopting, seek an updated supported chain, review applicable advisories and rerun offline tests; otherwise use a smaller reviewed manifest/worker path. No audited clean bill of health.
- Nuxt UI → vaul-vue 0.4.1 → VueUse 10.11.1 → vue-demi 0.14.10 triggered an uncovered postinstall warning. Do not globally allow install scripts. The published vaul-vue directory lacked license metadata and a license file. Its npm `gitHead` points to an [upstream MIT license](https://github.com/Elliot-Alexander/vaul-vue/blob/1b1f6dfdba6a775410508884097443d35c9a8690/LICENSE). Verify package correspondence and include the notice if ever redistributed. Excluded from the proposed foundation.

## License boundary and release procedure

Final experiment lock: **680 non-root package records**, including optional platform variants, duplicates and rejected alternatives. Declared counts: MIT 612, Apache-2.0 16, ISC 14, MPL-2.0 12, BlueOak-1.0.0 9, BSD-2-Clause 5, BSD-3-Clause 5, 0BSD 2, and one each OFL-1.1, CC-BY-4.0, CC0-1.0, MIT OR CC0-1.0 and missing. This is not a shipped software inventory. All direct probes were temporary dev dependencies; npm grouping cannot identify bundled code.

1. At each approved adoption inspect registry versions, dates, repository activity, engines, peers, scripts, deprecations and advisories. Use `npm view`, `npm explain`, the resolved lock and package license files. Reproduce with a clean locked install and rerun the relevant probes. No blanket overrides. Reject unresolved rights or unsupported dependencies.
2. Trace actual JS, CSS, injected helpers, workers, fonts, icon sets, assets and any desktop binaries to source versions and licenses. Preserve applicable copyright, permission, disclaimer, attribution and NOTICE text; review Apache change notices and BSD conditions. Review generated output even for build tools. Keep a distributable notices inventory before release.
3. Inspect lightningcss and platform variants (MPL-2.0) for covered file redistribution and source availability obligations. Check caniuse-lite (CC-BY-4.0) attribution if data ships, mdn-data (CC0), type-fest dual choice and BlueOak terms. Do not infer that build-only packages relicense app code. Include font copyrights and OFL terms and check reserved names if bundling or modifying Inter. Verify icon/illustration provenance independently of library licenses.
4. No launch media or native dependencies. Later review each distributed codec build, patents, copyleft/source obligations, WASM binaries, Rust crates and installers separately. Project license, branding rights, hosting terms and publication remain owner decisions. Missing evidence blocks redistribution, not a reason to use a remote fallback.
