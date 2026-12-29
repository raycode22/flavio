# Civit · Foundation preview

Civit (working name; repository originally Flavio) is a local-first browser utility suite in development. Browse six upcoming tools, filter the catalog and choose a theme. **No tools or offline functionality are available yet.** No backend, accounts or external asset services are required.

Use Node 26.15.1 LTS and npm 12.2.3. See the [development guide](docs/development/DEVELOPMENT.md) for prerequisites, toolchain advisories and results.

```sh
npm ci --strict-peer-deps --ignore-scripts
npm run dev
```

Stop with Ctrl+C. Install Chromium once with `npx playwright install chromium`, then run `npm run verify`. For a local production preview, run `npm run build` followed by `npm run preview`. See the [project index](INDEX.md) for product scope and approval gates.
