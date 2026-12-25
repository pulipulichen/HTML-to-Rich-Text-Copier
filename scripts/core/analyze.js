window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    const BLOCK_TAGS = new Set([
        "h1", "h2", "h3", "h4", "h5", "h6",
        "p", "li", "blockquote", "pre", "figcaption",
        "tr", "dt", "dd", "caption", "div", "section", "article"
    ]);

    function textOf(node) {
        return String(node.textContent || "").replace(/\s+/g, " ").trim();
    }

    function analyzeHtml(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(`<body>${html || ""}</body>`, "text/html");
        const items = [];
        const images = [];
        let textBlocks = 0;

        function pushText(text, tag) {
            const value = String(text || "").replace(/\s+/g, " ").trim();
            if (!value) {
                return;
            }
            items.push({ type: "text", tag: tag || "p", text: value });
            textBlocks += 1;
        }

        function walk(node) {
            if (node.nodeType === Node.TEXT_NODE) {
                return;
            }
            if (node.nodeType !== Node.ELEMENT_NODE) {
                return;
            }

            const tag = node.tagName.toLowerCase();

            if (tag === "img") {
                const image = {
                    type: "image",
                    src: node.getAttribute("src") || "",
                    alt: node.getAttribute("alt") || "",
                    width: node.getAttribute("width") || "",
                    height: node.getAttribute("height") || ""
                };
                items.push(image);
                images.push(image);
                return;
            }

            if (tag === "br" || tag === "hr") {
                return;
            }

            const hasNestedBlocksOrImages = Array.from(node.children).some((child) => {
                const childTag = child.tagName.toLowerCase();
                return childTag === "img" || BLOCK_TAGS.has(childTag) || childTag === "ul" || childTag === "ol" || childTag === "table" || childTag === "figure";
            });

            if (BLOCK_TAGS.has(tag) && !hasNestedBlocksOrImages) {
                pushText(textOf(node), tag);
                return;
            }

            if ((tag === "ul" || tag === "ol" || tag === "table" || tag === "figure") && !node.querySelector("img")) {
                pushText(textOf(node), tag);
                return;
            }

            Array.from(node.childNodes).forEach((child) => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const parentTag = node.tagName ? node.tagName.toLowerCase() : "p";
                    if (!BLOCK_TAGS.has(parentTag) || hasNestedBlocksOrImages) {
                        pushText(child.nodeValue, parentTag);
                    }
                } else {
                    walk(child);
                }
            });
        }

        Array.from(doc.body.childNodes).forEach((child) => {
            if (child.nodeType === Node.TEXT_NODE) {
                pushText(child.nodeValue, "p");
            } else {
                walk(child);
            }
        });

        return {
            items,
            images,
            textBlocks,
            imageCount: images.length,
            plainText: items.map((item) => (item.type === "image" ? (item.alt || item.src) : item.text)).filter(Boolean).join("\n")
        };
    }

    app.analyzeHtml = analyzeHtml;
})(window.HtmlCopier);
