# User workflows

Read with the [tool catalog](TOOL-CATALOG.md) and [verification cases](ACCEPTANCE-CRITERIA.md). The first four journeys cover the public product. Later journeys apply only when their capabilities ship.

## Selected additions · QR and length

**CODE1:** Search for **qrcode** or open **QR & Barcode Tools** (expand **Categories** on a narrow screen). Enter `Flavio café`, choose **Generate QR code**, inspect the preview and select **Download PNG**. Scan the saved image independently to recover the exact text. Links are data, never opened. Keep within 2,331 UTF-8 bytes; some characters need several bytes. An error preserves the source. Editing or Reset makes the old image unavailable. Prepare offline while connected to reopen this route and generate/export without a connection.

**MATH1:** Open **Math & Conversion → Length converter**. Enter `1.25`, choose km to m and **Convert** to see `1250 m`; choosing cm clears that result until another conversion yields `125000 cm`. **Swap units** exchanges the selectors, not the input. Enter `125000` after swapping cm to km to return to `1.25 km`. Results are exact, without rounding or grouping commas. Copy or download the result before leaving. Correct rejected negative, comma-formatted or nonnumeric input in place. Reset clears everything and restores km to m.

## 1. Find and clean a note on a phone · MVP

**Covers UX1, UX2, UX3, TXT1, TXT2, UI1, UI2.** Start at the catalog without signing in. Search for “trim” or open **Text Tools**. Open the formatter, paste the note, run it and compare the separate result with the original. Copy or download the complete result. If copying is denied, select the text manually for a complete preview or download it when the preview is partial. Reset to remove both panes and restore defaults.

“No tools available yet” means the category is empty, not that the search failed. Switch categories to keep the query, or choose **Clear search and filters** to return to All tools and focus search. To change case as a separate task, copy the result deliberately before leaving and paste it into the case converter. Browser Back returns to navigation, not a stored note. A direct tool link contains no note or query content.

If **Opening Flavio…** remains on screen, check connectivity, enable JavaScript if needed and choose **retry this page** to reopen the same address or **return to the catalog**. If even the HTML could not load, reconnect and use the browser’s reload control.

## 2. Correct JSON without losing information · MVP

**Covers DEV1, UX4, PRIV1, PRIV2, PERF2, JOB1.** Choose **Coding Tools** → **JSON Formatter and Validator** or open `/tools/json-formatter`. Paste a value containing a large integer and a missing delimiter. Choose **Format and validate**. Use the reported line and column to correct the preserved source, then rerun and inspect the number in Pretty mode. Switching to **Compact** or editing the source clears the old result. Run again before copying or downloading the full valid `.json` result, even when the preview is partial.

**Cancel** stops a large run without losing the source. Pending results cannot replace a newer edit. An unsupported workload leaves an explanation and a route back to the editable input. Nothing is sent to a remote validator.

## 3. Encode a value or generate an identifier · public

**Covers DEV2, DEV3, DEV4, WEB1, PRIV2.** Open **Base64 text** under **Coding Tools** or search for “encode” or “decode”. Enter text and choose **Encode** → **Convert**. Spaces and line breaks count. For the reverse operation, copy the result before switching to **Decode**, paste it into Source text and choose **Convert**. Use standard Base64 with required padding and no whitespace. Decoded links and markup remain literal text.

On error, correct the focused source and retry. Invalid UTF-8 requires Base64 from UTF-8 text. Editing or switching direction clears the old result. Select the result, use **Copy**, or download the full UTF-8 result as `flavio-base64.txt`. If copying fails, select the text manually or download it if only a preview is shown. **Reset** clears both fields and restores Encode.

For one parameter value, open **Coding Tools** → **URL component** at `/tools/url-component` or search for “percent encode” or “decode”. Enter `a+b /é` and choose **Encode** → **Convert** to get `a%2Bb%20%2F%C3%A9`. Copy before changing direction: edits and direction changes clear the result. Choose **Decode**, paste the encoded component and convert again. A literal `+` stays a plus. Decoded addresses remain text and never open.

Correct malformed escapes or invalid UTF-8 in the focused source and retry. Use **Copy** or download the full result as `flavio-url-component.txt`. If copying fails, select the result manually or download it when the preview is partial. **Reset** clears the fields and errors and restores Encode.

For an identifier, open **Coding Tools** → **UUID generator** at `/tools/uuid` or search for “GUID” or “random ID”. The result starts empty. Choose **Generate** to replace it with one lowercase version 4 UUID. Nothing is copied automatically. Use **Copy**, select the result manually if clipboard access fails, or download the exact identifier as `flavio-uuid.txt` (UTF-8, no trailing newline).

If secure generation is unavailable, fails or returns an invalid identifier, no previous result remains available. Follow the error at **Generate** and retry in a supported browser over HTTPS. Other tools remain available. **Reset** clears the result and messages and returns focus to **Generate**.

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
