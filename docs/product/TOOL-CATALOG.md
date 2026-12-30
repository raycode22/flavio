# Tool catalog

This is the scope list, not a list of implemented tools. Each row has a matching [acceptance check](ACCEPTANCE-CRITERIA.md). A tool appears once under its primary category; aliases help discovery. The [PRD](PRODUCT-REQUIREMENTS.md) owns shared behavior and release rules.

## Must Have · launch tools

The internal MVP has three tools. The initial public release has six total. They accept typed or pasted text, except the generator. All return selectable text and a UTF-8 text download, with a JSON download for formatted JSON. No file importer, engine, network lookup or history is necessary.

| ID | Gate · category | Tool and search aliases | Input → expected result and limits |
| --- | --- | --- | --- |
| TXT1 | MVP · Text | Case converter · uppercase, lowercase | Nonempty text → chosen Unicode upper or lower case, preserving punctuation and whitespace. No locale-specific or title-case promise. |
| TXT2 | MVP · Text | Text formatter · trim, clean whitespace | Multiline text → remove spaces and tabs at line edges, preserving internal spacing, lines and blank lines. Normalize line endings to LF. Reject empty input; an all-whitespace result may be empty and must be identified as such. |
| DEV1 | MVP · Developer | JSON Formatter and Validator · `/tools/json-formatter` · pretty print, minify | One JSON value → valid or invalid status and, if valid, Pretty (two spaces per level) or Compact output. Change insignificant whitespace only; preserve token spelling, order, duplicate keys, strings and numeric precision. Report line and column on malformed input. No schema validation or silent repair. |
| DEV2 | Public · Developer | Base64 text · encode, decode | Unicode text ↔ standard padded Base64 of UTF-8 bytes. Reject malformed alphabet, padding or invalid decoded UTF-8. No binary uploads, URL-safe variant or encryption claim. |
| DEV3 | Public · Developer | URL component · percent encode, decode | Text ↔ UTF-8 percent-encoded component. Leave only letters A–Z/a–z, digits and `-._~` unescaped. Space is `%20`; literal plus is not a form space. Reject malformed escapes and invalid UTF-8. Never visit a decoded address. |
| DEV4 | Public · Developer | UUID generator · GUID, random ID | Generate one lowercase version 4 UUID per deliberate action using established cryptographically secure platform randomness. No insecure fallback, automatic copying or uniqueness guarantee. |

For text transformations, an empty source needs an actionable message rather than a successful run. Showing, copying and downloading literal results must not execute them. Whitespace significant to an operation must not be silently trimmed by the shared interface.

## Should Have · post-launch, in proposed order

These are independently releasable candidates, not a bundled commitment. Start with small local operations. Reassess the order after observing support and maintenance costs.

| ID | Category | Next useful outcome | Constraint or reason to defer |
| --- | --- | --- | --- |
| CODE1 | QR codes and barcodes | Turn plain text into a previewable, downloadable QR image | Verify round-trip scanning and payload capacity; no remote generation or automatic URL opening. |
| SEC1 | Security and privacy | Compute a local SHA-256 checksum of selected file bytes and compare with a supplied digest | Use an established implementation; explain that matching bytes do not establish authorship or safety. Requires file handling. |
| MATH1 | Mathematics and conversion | Convert between meters, centimeters and kilometers with units and explicit rounding | Small scope; validate decimal conventions and avoid implying precision not displayed. |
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
