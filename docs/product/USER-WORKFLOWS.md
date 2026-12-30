# User workflows

Read with the [tool catalog](TOOL-CATALOG.md) and [verification cases](ACCEPTANCE-CRITERIA.md). The first four journeys cover the public product. Later journeys apply only when their capabilities ship.

## 1. Find and clean a note on a phone · MVP

**Covers UX1, UX2, UX3, TXT1, TXT2, UI1, UI2.** Start at the catalog without signing in. Search for “trim” or open Text. Open the formatter, paste the note, run it and compare the separate result with the original. Copy or download the result. If copying is denied, select the text manually. Reset to remove both panes and restore defaults.

If no tools match, clear the query and browse again. To change case as a separate task, copy the result deliberately before leaving and paste it into the case converter. Browser Back returns to navigation, not a stored note. A direct tool link contains no note or query content.

## 2. Correct JSON without losing information · MVP

**Covers DEV1, UX4, PRIV1, PRIV2, PERF2, JOB1.** Open `/tools/json-formatter`. Paste a value containing a large integer and a missing delimiter. Choose **Format and validate**. Use the reported line and column to correct the preserved source, then rerun and inspect the number in Pretty mode. Switching to **Compact** or editing the source clears the old result. Run again before copying or downloading the full valid `.json` result, even when the preview is partial.

**Cancel** stops a large run without losing the source. Pending results cannot replace a newer edit. An unsupported workload leaves an explanation and a route back to the editable input. Nothing is sent to a remote validator.

## 3. Encode a value or generate an identifier · public

**Covers DEV2, DEV3, DEV4, WEB1, PRIV2.** Choose Base64 for UTF-8 text or URL component for one parameter. Select the direction, enter text, run and inspect the literal result. To check a round trip, explicitly copy the result into the reverse operation. Bad padding or escapes leave the source available for correction. A decoded link remains text.

For an identifier, open UUID generator, choose Generate and copy only if needed. If secure generation is unavailable, the tool explains why and offers no substitute. Other tools remain available.

## 4. Prepare for travel, recover and clear data · public

**Covers ASSET1, PERF1, OFF1, OFF2, OFF3, PRIV3.** First open the app while connected. Choose offline preparation, inspect remaining resources and wait for confirmed readiness. Installation is optional. Reopen a direct tool link without a connection, perform a transformation and save the result locally.

- If storage is denied, full or evicted, identify unavailable resources and offer retry when storage and connectivity permit. Keep usable tools available. A never-visited offline browser may show its own network error.
- If an update arrives while editing, defer it, finish exporting, then apply it. Failed updates must leave the prior complete version usable where still cached.
- In local data controls, inspect retained data. Cancel clearing to retain it, or confirm clearing all. Report what was removed, including loss of offline readiness, and how to prepare again. Saved downloads are outside Flavio's control.

## 5. Process files independently · post-launch

**Covers FILE1, FILE2, JOB1, BATCH1, IMG1, PDF1, SEC1.** Pick files with a keyboard or touch, or drop them on desktop. Inspect type, size and dimensions where applicable. Review warnings before expensive decoding. Choose an operation, preview its settings and run. For a PDF merge, explicitly order the pages or documents; a merge is one composite job, not a batch of independent conversions.

For independent image jobs, a corrupt item fails alone. Cancel a waiting item or stop a running conversion, download successful results separately and retry only the failed item after correction. A checksum comparison reports match or mismatch without changing the original. Clearing the session releases temporary results, not exported files.

## 6. Use an optional capability · later only

**Covers ENG1, FLOW1, DESK1, EXT1.** Choose a supported local media operation. If a required engine is absent, review its purpose and size, then download while connected or decline. An unavailable codec is different from a missing resource: downloading must not be presented as a fix for an unsupported operation. Retry incomplete downloads or remove a cached engine independently of the toolbox.

For a compatible next step, inspect the previous result, select the destination and confirm the handoff. A failed next step leaves the previous result available within the active flow. Ending the flow clears both. Native permission denial returns to ordinary file selection where possible. A proposed third-party action needs separate informed consent; refusing it must not affect local work.
