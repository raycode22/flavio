# Flavio · Development preview

Flavio is a local-first browser utility suite in development. Search for **Case converter** (`uppercase`, `lowercase`), **Text formatter** (`trim`, `clean whitespace`) or **JSON Formatter and Validator** (`pretty print`, `minify`). All three internal MVP tools process input in your browser. Copy the result or download it as UTF-8 `.txt` or `.json` before leaving the tool. No backend, accounts or external asset services are required. Manual acceptance, three public tools, offline preparation and release review remain pending.

Use Node 26.15.1 LTS and npm 12.2.3. See the [development guide](docs/development/DEVELOPMENT.md) for prerequisites, toolchain advisories and results.

```sh
npm ci --strict-peer-deps --ignore-scripts
npm run dev
```

Stop with Ctrl+C. Install Chromium once with `npx playwright install chromium`, then run `npm run verify`. For a local production preview, run `npm run build` followed by `npm run preview`. See the [project index](INDEX.md) for product scope and approval gates.
