# Flavio · Phase 3.1 npm audit

2026-12-30 UTC, Linux x64, Node 26.15.1 and npm 12.2.3. See [verification](DEVELOPMENT.md#phase-31-verification). These are registry results at a point in time, not proof that every advisory is reachable.

**Application:** after clean installation, `npm audit --json` reported zero findings including dev dependencies. ESLint tooling uses minimatch 11.0.30 and postcss-selector-parser 7.2.1, not the CLI copies. No npm CLI package ships in the browser build.

**Tooling:** in a separate empty directory use a private manifest with only `"dependencies": {"npm": "12.2.3"}`, then `npm install --ignore-scripts --no-audit`, `npm audit --json` and `npm ls --all`. The audit returned **16 affected entries (4 high, 12 moderate)**, not 16 independent advisories. Versions below match the bootstrap lock and installed manifests. The 15 descendants are bundled by npm. Paths start at npm and show a representative chain through the named package to the reported source. Groups follow audit's via relationships (not every possible import); npm aggregates the reported branches. Ranges here are aggregate package ranges, not necessarily the individual advisory bounds.

| Installed | Severity | Audit range | Path after npm | Advisory groups | Audit fix | Potential CLI exposure |
| --- | --- | --- | --- | --- | --- | --- |
| npm 12.2.3 | high | `>=1.1.70` | CLI root | T, P, G, M | 9.6.2 | Installation, initialization and matching |
| tar 7.5.22 | high | `<=8.1.5` | tar | T | 9.6.2 | Archive extraction during installs |
| promzard 4.0.0 | high | `*` | init-package-json → promzard | P | 9.6.2 | Initialization context; not used for verification |
| init-package-json 9.0.0 | high | `*` | init-package-json → promzard | P | 9.6.2 | Package initialization; not a build step |
| glob 13.0.6 | moderate | `9.0.0 - 14.0.5` | glob | G, M | 9.6.2 | CLI file discovery |
| minimatch 10.2.5 | moderate | `7.0.0 - 11.0.7` | minimatch | M | 9.6.2 | Path matching |
| @npmcli/arborist 10.0.5 | moderate | `>=6.2.6` | @npmcli/arborist → minimatch | M | 9.6.2 | Dependency tree operations |
| @npmcli/map-workspaces 6.0.0 | moderate | `3.0.3 - 6.0.0` | @npmcli/map-workspaces → minimatch | M | 9.6.2 | Workspace discovery; no Flavio workspaces |
| libnpmdiff 9.0.5 | moderate | `>=5.0.14` | libnpmdiff → minimatch | M | 9.6.2 | Package diffs; not run |
| libnpmexec 11.0.6 | moderate | `>=5.0.14` | libnpmexec → @npmcli/arborist → minimatch | M | 9.6.2 | Package execution; local test binaries used |
| libnpmfund 8.0.5 | moderate | `>=4.0.14` | libnpmfund → @npmcli/arborist → minimatch | M | 9.6.2 | Funding tree traversal |
| libnpmpack 10.0.5 | moderate | `>=5.0.14` | libnpmpack → @npmcli/arborist → minimatch | M | 9.6.2 | Packaging; no release build with npm pack |
| ignore-walk 9.0.0 | moderate | `6.0.2 - 9.0.0` | pacote → npm-packlist → ignore-walk → minimatch | M | yes | Ignore rules when listing package files |
| tuf-js 6.0.0 | moderate | `1.1.2 - 6.0.2` | @sigstore/tuf → tuf-js → @tufjs/models → minimatch | M | yes | Trust metadata path matching |
| @tufjs/models 5.0.0 | moderate | `1.0.1 - 5.0.2` | @sigstore/tuf → tuf-js → @tufjs/models → minimatch | M | yes | Trust metadata path matching |
| postcss-selector-parser 7.1.6 | moderate | `7.0.0 - 7.1.7` | @npmcli/arborist → @npmcli/query → postcss-selector-parser | S | yes | Dependency selectors; no untrusted query used |

## Remediation decision

The registry's latest npm was 12.2.3. **No compatible complete CLI fix verified.** The audit's 9.6.2 is a forced major downgrade, not an approved fix. “yes” means a boolean fix flag, not a verified update to the pinned bundle. Do not override bundled packages or change the application lock to treat a tooling finding. For each dependent, require a supported npm release incorporating the fixes for its groups; repeat both audits and regression checks before adoption.

- **T:** Installation handles archives even with lifecycle scripts off. Archive integrity, containment, parsing and availability risks remain relevant. Some fixes start at 8.0.0 and others require later versions. Published 8.1.6 is outside the listed ranges and outside npm's `^7.5.22`.
- **P:** Initialization can process unsafe context names. No patched promzard was established (latest 4.0.0); a change to the parent alone is not evidence of resolution.
- **G/M:** Discovery and matching can consume excessive resources or match incorrectly. Published glob 14.0.6 and minimatch 11.0.8 are outside the respective direct ranges but outside npm's 13.x and 10.x constraints. Both branches need review.
- **S:** Selector parsing may consume excessive CPU. Published 7.1.8 is outside the range; the bundled copy is still 7.1.6.

Use isolated, least-privilege builds, reviewed lockfiles and trusted registry inputs; keep lifecycle scripts disabled for this install. Avoid untrusted initialization, package execution, patterns and selectors. No exploit testing, forced fixes, global changes or dependency changes were needed.

## Advisory key

39 distinct direct advisory records. Inherited entries above share these IDs; severity here is per advisory, not the aggregate entry.

| Group | Severity | Affected versions | Registry advisory references |
| --- | --- | --- | --- |
| T · tar | high | `>=7.5.22 <8.0.0` | [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm), [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r), [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83), [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945) |
| T · tar | high | `<8.0.0` | [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4), [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg), [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5), [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh), [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27), [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m), [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv), [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9), [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x), [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r), [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325), [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f) |
| T · tar | high | `>=7.5.5 <8.0.0` | [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73), [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6), [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) |
| T · tar | high | `>=7.5.0 <8.0.0` | [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) |
| T · tar | moderate | `>=7.0.0 <8.0.0` | [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p) |
| T · tar | high | `<8.0.2` | [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp) |
| T · tar | high | `>=7.0.0 <7.5.24` | [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp) |
| T · tar | low | `<8.1.1` | [GHSA-hjrx-998g-jwmr](https://github.com/advisories/GHSA-hjrx-998g-jwmr) |
| T · tar | low | `<=8.1.2` | [GHSA-9pfw-68pj-348w](https://github.com/advisories/GHSA-9pfw-68pj-348w) |
| T · tar | low | `<=8.1.5` | [GHSA-2h56-6pjq-xv8m](https://github.com/advisories/GHSA-2h56-6pjq-xv8m) |
| T · tar | moderate | `>=7.0.0 <8.1.4` | [GHSA-5vw7-xqq4-x9hg](https://github.com/advisories/GHSA-5vw7-xqq4-x9hg) |
| T · tar | moderate | `<=8.0.3` | [GHSA-5mp5-f8vr-fwgg](https://github.com/advisories/GHSA-5mp5-f8vr-fwgg) |
| T · tar | moderate | `<=8.0.2` | [GHSA-qm2x-gh7j-rqqf](https://github.com/advisories/GHSA-qm2x-gh7j-rqqf) |
| T · tar | moderate | `<=8.0.4` | [GHSA-8282-h5g3-523j](https://github.com/advisories/GHSA-8282-h5g3-523j), [GHSA-844h-fxvq-x544](https://github.com/advisories/GHSA-844h-fxvq-x544), [GHSA-p4w4-63wp-74wq](https://github.com/advisories/GHSA-p4w4-63wp-74wq) |
| T · tar | moderate | `>=6.1.9 <8.0.0` | [GHSA-fv35-hr65-fh5c](https://github.com/advisories/GHSA-fv35-hr65-fh5c) |
| P · promzard | high | `<=4.0.0` | [GHSA-fc4x-77cm-c82f](https://github.com/advisories/GHSA-fc4x-77cm-c82f) |
| G · glob | moderate | `>=9.0.0 <13.0.7` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) |
| G · glob | moderate | `>=13.0.5 <=14.0.5` | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) |
| M · minimatch | moderate | `>=7.0.0 <11.0.1` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| M · minimatch | moderate | `>=7.4.0 <=11.0.7` | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |
| S · postcss-selector-parser | moderate | `>=7.0.0 <7.1.8` | [GHSA-67xj-gfww-g738](https://github.com/advisories/GHSA-67xj-gfww-g738) |
