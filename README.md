[English](./README.md) | [繁體中文](./README_zh_tw.md)

# HTML-to-Rich-Text-Copier

A browser tool that converts a pasted HTML fragment into clipboard-ready rich text. Paste HTML, analyze extracted text and images, preview the sanitized result, and copy it into editors such as Google Docs or email.

- **Live site**: [https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/)
- **Project rules**: [https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/)
- **Repository**: [https://github.com/pulipulichen/HTML-to-Rich-Text-Copier](https://github.com/pulipulichen/HTML-to-Rich-Text-Copier)

## Features

- Paste a complete HTML fragment or document without uploading a file
- DOM-based parsing that does not depend on source-site CSS class names
- Text extraction in reading order, including headings, paragraphs, lists, and tables
- Image detection for `img` and `picture` / `srcset`, including lazy-load attributes such as `data-src`
- Sanitized preview isolated from the application UI
- **Copy Rich Text** writes `text/html` and `text/plain` when the browser allows it
- English and Traditional Chinese interface
- Installable Progressive Web App

## Usage

1. Copy the HTML source you want to reuse.
2. Paste it into the input area.
3. Click **Analyze** to extract text and images.
4. Review the analysis list, warnings, and preview.
5. Click **Copy Rich Text**.
6. Paste into a rich-text destination.

Remote image URLs may remain externally referenced. Some destination editors will not fetch or embed those images.

## Progressive Web App

This project is an installable PWA.

- Icons are generated from [`assets/icon.png`](./assets/icon.png).
- `manifest.json` provides the app name, standalone display mode, theme colors, and standard plus maskable icons.
- `sw.js` caches the app shell so the interface can load offline after the first visit.
- The Service Worker uses a network-first strategy and a versioned cache so updated files are not trapped behind a stale cache.
- Installation requires HTTPS or localhost. Browser install prompts depend on platform support.
- On desktop Chrome or Edge, use the install icon in the address bar or the browser menu.
- On Android Chrome, use **Add to Home screen** or the install prompt.

Core paste, analyze, preview, and copy features work the same in a browser tab and in the installed app.

## Project rules

Canonical rules are stored in [`docs/rules/`](./docs/rules/) and published to GitHub Pages:

- English: [https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/)
- Traditional Chinese: [https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/zh-tw.html](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/zh-tw.html)

Updating the markdown sources and publishing again updates the Pages content.

## Tech stack

- HTML, CSS, and vanilla JavaScript
- Browser DOMParser and Clipboard APIs
- Web App Manifest and Service Worker
- Playwright E2E tests in Podman

## Local development

Serve the project root as static files, then open `http://localhost:8080`.

```bash
python3 -m http.server 8080
```

Rebuild the published rules pages after editing `docs/rules/`:

```bash
python3 scripts/build-rules.py
```

## E2E tests

Requires Podman and `podman-compose`:

```bash
npm run start
```

This runs `podman compose up --build --exit-code-from test-runner`.
