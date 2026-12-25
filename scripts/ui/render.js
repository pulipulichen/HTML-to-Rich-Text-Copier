window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    const PREVIEW_STYLE = `
        body { margin: 0; padding: 16px; font-family: "Noto Sans TC", "Segoe UI", sans-serif; color: #1f2937; line-height: 1.6; background: #fff; }
        h1,h2,h3,h4,h5,h6 { margin: 0.8em 0 0.4em; line-height: 1.3; }
        p, ul, ol, table, blockquote, pre, figure { margin: 0 0 0.8em; }
        img { max-width: 100%; height: auto; display: block; margin: 0.6em 0; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
        a { color: #1d4ed8; }
        blockquote { border-left: 4px solid #f59e0b; padding-left: 12px; color: #4b5563; }
        pre, code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: #f3f4f6; }
        pre { padding: 10px; overflow: auto; }
    `;

    function uniqueWarnings(warnings) {
        const seen = new Set();
        return warnings.filter((warning) => {
            const key = `${warning.code}:${warning.detail}`;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    function renderStats(analysis, warnings) {
        document.getElementById("stat-text-blocks").textContent = String(analysis.textBlocks);
        document.getElementById("stat-images").textContent = String(analysis.imageCount);
        document.getElementById("stat-warnings").textContent = String(uniqueWarnings(warnings).length);
    }

    function renderAnalysis(analysis) {
        const list = document.getElementById("analysis-list");
        list.innerHTML = "";

        if (!analysis.items.length) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.setAttribute("data-i18n", "emptyAnalysis");
            empty.textContent = t("emptyAnalysis");
            list.appendChild(empty);
            return;
        }

        analysis.items.forEach((item, index) => {
            const row = document.createElement("article");
            row.className = `analysis-item analysis-item--${item.type}`;
            row.dataset.index = String(index + 1);

            const label = document.createElement("span");
            label.className = "analysis-item__label";
            label.textContent = item.type === "image" ? t("itemImage") : t("itemText");

            const body = document.createElement("div");
            body.className = "analysis-item__body";

            if (item.type === "image") {
                const caption = document.createElement("p");
                caption.textContent = item.alt || t("noAlt");
                body.appendChild(caption);
                if (item.src) {
                    const url = document.createElement("code");
                    url.textContent = item.src;
                    body.appendChild(url);
                    const img = document.createElement("img");
                    img.src = item.src;
                    img.alt = item.alt || "";
                    body.appendChild(img);
                }
            } else {
                const text = document.createElement("p");
                text.textContent = item.text;
                body.appendChild(text);
            }

            row.appendChild(label);
            row.appendChild(body);
            list.appendChild(row);
        });
    }

    function renderWarnings(warnings) {
        const list = document.getElementById("warning-list");
        list.innerHTML = "";
        uniqueWarnings(warnings).forEach((warning) => {
            const item = document.createElement("li");
            const message = t(`warning_${warning.code}`);
            item.textContent = warning.detail ? `${message} ${warning.detail}` : message;
            list.appendChild(item);
        });
        list.hidden = list.children.length === 0;
    }

    function renderPreview(html) {
        const frame = document.getElementById("preview-frame");
        const empty = document.getElementById("preview-empty");
        if (!html) {
            frame.hidden = true;
            empty.hidden = false;
            frame.removeAttribute("srcdoc");
            return;
        }

        empty.hidden = true;
        frame.hidden = false;
        frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${PREVIEW_STYLE}</style></head><body>${html}</body></html>`;
    }

    function resetResults() {
        renderStats({ textBlocks: 0, imageCount: 0 }, []);
        renderAnalysis({ items: [] });
        renderWarnings([]);
        renderPreview("");
    }

    app.render = {
        renderStats,
        renderAnalysis,
        renderWarnings,
        renderPreview,
        resetResults
    };
})(window.HtmlCopier);
