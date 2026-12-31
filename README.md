# Flavio · Development preview

Flavio is a local-first browser utility suite. All six tools are available in this **online development preview**:

| Category | Tools and example searches |
| --- | --- |
| Text Tools | Case converter (`uppercase`, `lowercase`), Text formatter (`trim`, `clean whitespace`) |
| Coding Tools | JSON Formatter and Validator (`pretty print`, `minify`), Base64 text (`encode`, `decode`), URL component (`percent encode`), UUID generator (`GUID`, `random ID`) |

The other five [sidebar categories](docs/product/TOOL-CATALOG.md#sidebar-categories) have no tools yet. **All tools** clears the category filter. UUID generation requires a secure context and `crypto.randomUUID()`.

Search and processing run in your browser, without accounts, uploads or external asset services. The host still receives page and asset requests. Only an explicit light/dark preference is saved by the app. Copy or download your result before leaving the tool (UTF-8 `.txt`, or `.json` for JSON). Manual acceptance, offline preparation, installation support and [release review](docs/architecture/IMPLEMENTATION-ROADMAP.md#public-release-blockers) remain open.

Use Node 26.15.1 LTS and npm 12.2.3. See the [development guide](docs/development/DEVELOPMENT.md) for prerequisites, toolchain advisories and results.

```sh
npm ci --strict-peer-deps --ignore-scripts
npm run dev
```

Stop with Ctrl+C. Install Chromium once with `npx playwright install chromium`, then run `npm run verify`. For a local production preview, run `npm run build` followed by `npm run preview`. See the [project index](INDEX.md) for product scope and approval gates.
