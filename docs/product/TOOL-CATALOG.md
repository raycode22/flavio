# Tool catalog

This is the scope list, not a list of implemented tools. Each row has a matching [acceptance check](ACCEPTANCE-CRITERIA.md). A tool appears once under its primary category; aliases help discovery. The [PRD](PRODUCT-REQUIREMENTS.md) owns shared behavior and release rules.

## Sidebar categories

**All tools** clears the category filter. The ordered filters below are navigation, not a commitment to release additional tools. Counts include visible development previews, not just working tools.

| Category | Available | Upcoming in the preview |
| --- | --- | --- |
| Image Tools | None yet | — |
| Video and Music/Audio Tools | None yet | — |
| Text Tools | TXT1, TXT2 | — |
| PDF Tools | None yet | — |
| Coding Tools | DEV1, DEV2, DEV3, DEV4 | — |
| Security Tools | None yet | — |
| QR & Barcode Tools | CODE1 | — |
| Math & Conversion | MATH1 | — |

The four empty categories have no cards or routes. The remaining post-launch and long-term candidates below do not populate them.

## Must Have · launch tools

The internal MVP has three tools. The baseline public scope has six, extended to eight by the owner's selection below. The original six accept typed or pasted text, except the UUID generator. They return selectable text and a UTF-8 text download, with a JSON download for formatted JSON. No file importer, engine, network lookup or history is necessary.

| ID | Gate · category | Tool and search aliases | Input → expected result and limits |
| --- | --- | --- | --- |
| TXT1 | MVP · Text Tools | Case converter · uppercase, lowercase | Nonempty text → chosen Unicode upper or lower case, preserving punctuation and whitespace. No locale-specific or title-case promise. |
| TXT2 | MVP · Text Tools | Text formatter · trim, clean whitespace | Multiline text → remove spaces and tabs at line edges, preserving internal spacing, lines and blank lines. Normalize line endings to LF. Reject empty input; an all-whitespace result may be empty and must be identified as such. |
| DEV1 | MVP · Coding Tools | JSON Formatter and Validator · `/tools/json-formatter` · pretty print, minify | One JSON value → valid or invalid status and, if valid, Pretty (two spaces per level) or Compact output. Change insignificant whitespace only; preserve token spelling, order, duplicate keys, strings and numeric precision. Report line and column on malformed input. No schema validation or silent repair. |
| DEV2 | Public · Coding Tools | Base64 text · `/tools/base64` · encode, decode | Nonempty Unicode text ↔ canonical standard padded Base64 of UTF-8 bytes. Preserve text whitespace and a leading U+FEFF. Reject malformed Unicode, Base64 whitespace, invalid alphabet, incorrect padding, nonzero unused bits and invalid UTF-8. No binary uploads, URL-safe variant or encryption claim. |
| DEV3 | Public · Coding Tools | URL component · `/tools/url-component` · percent encode, decode | Nonempty Unicode text ↔ one UTF-8 percent-encoded component. Encode with uppercase hex. Leave only letters A–Z/a–z, digits and `-._~` unescaped. Encode space as `%20` and plus as `%2B`. Decode once, keeping literal `+` unchanged. Reject incomplete Unicode, malformed escapes and invalid UTF-8. Never visit a decoded address. |
| DEV4 | Public · Coding Tools | UUID generator · `/tools/uuid` · GUID, random ID | Generate one lowercase version 4 UUID per deliberate action using `crypto.randomUUID()` in a secure context. Validate the format, version and variant before replacing the result. No settings or batches. No insecure fallback, automatic copying or uniqueness guarantee. |

For text transformations, an empty source needs an actionable message rather than a successful run. Showing, copying and downloading literal results must not execute them. Whitespace significant to an operation must not be silently trimmed by the shared interface.

## Owner-selected additions · implemented in the preview

Shared launch safeguards and offline preparation apply to both additions. Their selection does not imply release acceptance.

| ID | Category · route · aliases | Input and output contract |
| --- | --- | --- |
| CODE1 | QR & Barcode Tools · `/tools/qr-code` · qrcode, square code, png | Nonblank text up to 2,331 UTF-8 bytes, preserving spaces and line breaks, becomes a black-on-white QR preview and `flavio-qr.png`. Reject incomplete Unicode and over-capacity payloads without truncation. Medium error correction and a four-module quiet zone. Links remain inert. Editing/reset clears the preview; unsupported canvas/export reports recovery. |
| MATH1 | Math & Conversion · `/tools/length` · distance, metric, metres, km, cm | Nonnegative decimal text, at most 64 characters after trimming, converts exactly between km, m and cm with output units and no rounding. Decimal point only; no grouping commas, exponent notation or embedded units. Unit edits/swap invalidate the result. Reset restores km to m and clears input/output. Copy or download `flavio-length.txt`. |

## Should Have · remaining post-launch candidates

These are independently releasable candidates, not a bundled commitment. Start with small local operations. Reassess the order after observing support and maintenance costs.

| ID | Category | Next useful outcome | Constraint or reason to defer |
| --- | --- | --- | --- |
| SEC1 | Security and privacy | Compute a local SHA-256 checksum of selected file bytes and compare with a supplied digest | Use an established implementation; explain that matching bytes do not establish authorship or safety. Requires file handling. |
| IMG1 | Images | Resize a static image with aspect lock, convert between supported formats and adjust lossy quality; compare dimensions and byte counts | Verify actual output type, orientation, transparency and metadata handling. Warn before lossy flattening. No promised size reduction. |
| PDF1 | PDF and documents | Merge selected PDFs in chosen order or export a selected page range | Validate page bounds; reject unsupported protected documents without altering them. Review fidelity and library distribution terms first. |

## Could Have · long term

| ID | Category | Candidate outcome | Limiting condition |
| --- | --- | --- | --- |
| AUD1 | Audio | Inspect duration and format, select a playback interval and export a trimmed clip | Declare input/output codec pairs and cut accuracy first; do not assume an MP3 encoder. |
| VID1 | Video | Preview a local video, select a frame and export it as an image | Check actual decoding support, orientation and decoded memory. Defer full transcoding. |
| CODE2 | QR codes and barcodes | Generate a Code 128 barcode for supported text and read QR or Code 128 from a selected image | Return literal decoded data; no camera permission, navigation or execution required. |
| ART1 | Creative and miscellaneous | Preview a two-color gradient and copy the corresponding CSS declaration | Constrain color inputs to valid values; avoid arbitrary markup execution. |

These entries describe the first useful slice of each category. Additional formats, tools, archive export and general workflow editing require separate scope and tests. See [product decisions](PRODUCT-DECISIONS.md) for unresolved questions.
