# Flavio · Development preview

Flavio is a local-first browser utility suite. All eight tools are available in this **development preview**:

| Category | Tools and example searches |
| --- | --- |
| Text Tools | Case converter (`uppercase`, `lowercase`), Text formatter (`trim`, `clean whitespace`) |
| Coding Tools | JSON Formatter and Validator (`pretty print`, `minify`), Base64 text (`encode`, `decode`), URL component (`percent encode`), UUID generator (`GUID`, `random ID`) |
| QR & Barcode Tools | QR code generator (`qrcode`, `png`), up to 2,331 UTF-8 bytes, PNG download |
| Math & Conversion | Length converter (`distance`, `metric`), exact kilometers/meters/centimeters |

The other four [sidebar categories](docs/product/TOOL-CATALOG.md#sidebar-categories) have no tools yet. **All tools** clears the category filter. On narrow screens, open **Categories** to choose a filter. UUID generation requires a secure context and `crypto.randomUUID()`.

Search and processing run in your browser, without accounts, uploads or external asset services. The host still receives page and asset requests. Copy or download your result before leaving the tool (UTF-8 `.txt`, `.json` for JSON, or `.png` for QR codes). QR links are not opened. Length input uses a decimal point, no commas or units, and at most 64 characters; results are exact without rounding. Flavio saves an explicit light/dark preference and, on request, static app resources, not inputs or results. Fluent SVG icons and their license are local and available after offline preparation.

In a production build on HTTPS or localhost, open **Privacy & data → Prepare offline access** while online. Wait for **Offline status: ready** before disconnecting. Browser connectivity and installation are separate from readiness. Use the browser’s install option if available, or continue in a tab. Reconnect and prepare again after eviction or clearing. For an available update, save results in every window, close all Flavio tabs and windows, then reopen. Manual device acceptance and [release review](docs/architecture/IMPLEMENTATION-ROADMAP.md#public-release-blockers) remain open.

Use Node 26.15.1 LTS and npm 12.2.3. See the [development guide](docs/development/DEVELOPMENT.md) for prerequisites, toolchain advisories and results.

```sh
npm ci --strict-peer-deps --ignore-scripts
npm run dev
```

Stop with Ctrl+C. Install Chromium once with `npx playwright install chromium`, then run `npm run verify`. For a local production preview, run `npm run build` followed by `npm run preview`. See the [project index](INDEX.md) for product scope and approval gates.
