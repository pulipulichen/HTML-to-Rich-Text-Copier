#!/usr/bin/env python3
"""Convert docs/rules markdown into readable GitHub Pages HTML."""

from __future__ import annotations

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "docs" / "rules"
OUTPUT_DIR = ROOT / "rules"

PAGES = (
    {
        "source": SOURCE_DIR / "en.md",
        "output": OUTPUT_DIR / "index.html",
        "lang": "en",
        "title": "Project rules",
        "other_href": "zh-tw.html",
        "other_label": "繁體中文",
        "home_label": "Open the tool",
    },
    {
        "source": SOURCE_DIR / "zh-tw.md",
        "output": OUTPUT_DIR / "zh-tw.html",
        "lang": "zh-TW",
        "title": "專案規則",
        "other_href": "./",
        "other_label": "English",
        "home_label": "開啟工具",
    },
)


def inline_format(text: str) -> str:
    escaped = html.escape(text)
    escaped = re.sub(r"`([^`]+)`", r"<code>\1</code>", escaped)
    escaped = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", escaped)
    return escaped


def markdown_to_html(markdown: str) -> str:
    lines = markdown.splitlines()
    blocks: list[str] = []
    list_items: list[str] = []
    paragraph: list[str] = []

    def flush_paragraph() -> None:
        if paragraph:
            blocks.append(f"<p>{inline_format(' '.join(paragraph))}</p>")
            paragraph.clear()

    def flush_list() -> None:
        if list_items:
            items = "".join(f"<li>{inline_format(item)}</li>" for item in list_items)
            blocks.append(f"<ul>{items}</ul>")
            list_items.clear()

    for raw in lines:
        line = raw.rstrip()
        if not line:
            flush_paragraph()
            flush_list()
            continue
        if line.startswith("# "):
            flush_paragraph()
            flush_list()
            blocks.append(f"<h1>{inline_format(line[2:])}</h1>")
            continue
        if line.startswith("## "):
            flush_paragraph()
            flush_list()
            heading = line[3:]
            slug = re.sub(r"[^a-zA-Z0-9\u4e00-\u9fff]+", "-", heading).strip("-").lower()
            blocks.append(f'<h2 id="{html.escape(slug)}">{inline_format(heading)}</h2>')
            continue
        if line.startswith("- "):
            flush_paragraph()
            list_items.append(line[2:])
            continue
        if re.match(r"^\d+\. ", line):
            flush_paragraph()
            list_items.append(re.sub(r"^\d+\. ", "", line))
            continue
        flush_list()
        paragraph.append(line)

    flush_paragraph()
    flush_list()
    return "\n".join(blocks)


def wrap_page(page: dict, body: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="{page['lang']}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{html.escape(page['title'])} · HTML-to-Rich-Text-Copier</title>
    <link rel="stylesheet" href="rules.css">
</head>
<body>
    <header>
        <a href="../">{html.escape(page['home_label'])}</a>
        <a href="{html.escape(page['other_href'])}">{html.escape(page['other_label'])}</a>
    </header>
    <main>
        {body}
    </main>
</body>
</html>
"""


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    css = """body { margin: 0; font-family: "Noto Sans TC", "Segoe UI", sans-serif; background: #f4f1ea; color: #1f2937; }
header { display: flex; justify-content: space-between; padding: 16px 20px; background: #1d2c4d; }
header a { color: #fff; }
main { max-width: 800px; margin: 0 auto; padding: 24px 20px 48px; background: #fff; }
h1, h2 { color: #1d2c4d; }
code { background: #f3f4f6; padding: 0 4px; }
"""
    (OUTPUT_DIR / "rules.css").write_text(css, encoding="utf-8")

    for page in PAGES:
        markdown = page["source"].read_text(encoding="utf-8")
        page["output"].write_text(wrap_page(page, markdown_to_html(markdown)), encoding="utf-8")
        print(f"Wrote {page['output'].relative_to(ROOT)}")


if __name__ == "__main__":
    main()
