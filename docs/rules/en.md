# HTML-to-Rich-Text-Copier project rules

These rules are the canonical public reference for how this tool parses HTML, sanitizes untrusted content, copies rich text, and publishes updates.

## 1. Purpose

HTML-to-Rich-Text-Copier converts a pasted HTML fragment or document into clipboard-ready rich text. Users paste HTML, analyze it, inspect extracted text and images, preview the sanitized result, and copy it for editors such as Google Docs or email.

## 2. Parsing rules

- Parse HTML with the browser DOM. Do not depend on source-site CSS class names.
- Accept both HTML fragments and full HTML documents.
- Preserve meaningful reading order for headings, paragraphs, lists, tables, links, emphasis, and line breaks.
- Detect images in `img` and `picture` structures.
- Resolve image URLs with fallbacks: lazy-load attributes such as `data-src` and `data-srcset`, then `src`, `srcset`, and `picture > source[srcset]`.
- Keep useful image attributes such as alternative text and dimensions when they are present.

## 3. Security rules

Pasted HTML is untrusted input.

- Do not execute scripts or embedded active content.
- Remove event-handler attributes such as `onclick` and `onerror`.
- Allow only safe URL schemes for links and images. Reject `javascript:` and similar unsafe URLs.
- Render the preview in an isolated iframe without script permission.
- Sanitize content before preview and clipboard export.

## 4. Clipboard rules

- Copy only after an explicit user action.
- Write both `text/html` and `text/plain` when the browser supports it.
- Report unsupported browsers and permission failures with a clear message.
- Remote image URLs may remain externally referenced. Destination editors are not guaranteed to fetch or embed those images.

## 5. PWA rules

- The installable app uses `assets/icon.png` as the source artwork for generated icons.
- The Web App Manifest provides name, short name, start URL, standalone display, theme color, background color, and both standard and maskable icons.
- The Service Worker caches the app shell for offline loading and uses a network-first strategy so updated files are not trapped behind a stale cache.
- HTTPS or localhost is required for installability and Service Worker registration.

## 6. Publishing rules

- Source rules live in `docs/rules/`.
- GitHub Pages publishes the readable rules site from those source files.
- The project README links to the published rules.
- Updating the source rules and publishing again updates the Pages content.

## 7. User workflow

1. Paste a complete HTML fragment.
2. Click **Analyze**.
3. Inspect extracted text, images, and warnings.
4. Review the sanitized preview.
5. Click **Copy Rich Text**.
6. Paste into a rich-text destination.
