window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    const ALLOWED_TAGS = new Set([
        "h1", "h2", "h3", "h4", "h5", "h6",
        "p", "br", "hr",
        "ul", "ol", "li",
        "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
        "a", "strong", "b", "em", "i", "u", "s", "sub", "sup",
        "blockquote", "pre", "code",
        "img", "figure", "figcaption",
        "span", "div", "section", "article",
        "dl", "dt", "dd"
    ]);

    const DROP_TAGS = new Set([
        "script", "style", "noscript", "template", "iframe", "object", "embed",
        "link", "meta", "base", "form", "input", "button", "textarea", "select",
        "option", "svg", "math", "canvas", "video", "audio", "source", "track",
        "frame", "frameset", "applet"
    ]);

    const LAZY_SRC_ATTRS = ["data-src", "data-original", "data-lazy-src", "data-url", "data-lazy"];
    const LAZY_SRCSET_ATTRS = ["data-srcset", "data-lazy-srcset"];

    function addWarning(warnings, code, detail) {
        warnings.push({ code, detail: detail || "" });
    }

    function firstSafeUrl(values, options) {
        for (const value of values) {
            if (app.urls.isSafeUrl(value, options)) {
                return app.urls.trimUrl(value);
            }
        }
        return "";
    }

    function collectSrcsetUrls(element) {
        const urls = [];
        ["srcset", ...LAZY_SRCSET_ATTRS].forEach((attr) => {
            const picked = app.srcset.pickFromSrcset(element.getAttribute(attr));
            if (picked) {
                urls.push(picked);
            }
        });
        return urls;
    }

    function resolveImageUrl(img, picture, warnings) {
        const candidates = [];

        LAZY_SRC_ATTRS.forEach((attr) => {
            const value = img.getAttribute(attr);
            if (value) {
                candidates.push(value);
            }
        });

        const src = img.getAttribute("src");
        if (src && !app.urls.isPlaceholderSrc(src)) {
            candidates.push(src);
        }

        candidates.push(...collectSrcsetUrls(img));

        if (picture) {
            Array.from(picture.querySelectorAll("source")).forEach((source) => {
                candidates.push(...collectSrcsetUrls(source));
                const sourceSrc = source.getAttribute("src");
                if (sourceSrc) {
                    candidates.push(sourceSrc);
                }
            });
        }

        if (src) {
            candidates.push(src);
        }

        const resolved = firstSafeUrl(candidates, { allowDataImage: true });
        if (!resolved) {
            addWarning(warnings, "imageMissingSrc", img.getAttribute("alt") || "");
            return "";
        }

        if (app.urls.isRemoteUrl(resolved) || resolved.startsWith("blob:")) {
            addWarning(warnings, "remoteImage", resolved);
        }

        return resolved;
    }

    function copySafeAttributes(source, target, warnings) {
        const tag = target.tagName.toLowerCase();

        if (tag === "a") {
            const href = source.getAttribute("href");
            if (href && app.urls.isSafeUrl(href, { allowDataImage: false })) {
                target.setAttribute("href", app.urls.trimUrl(href));
            } else if (href) {
                addWarning(warnings, "unsafeUrl", href);
            }
            const title = source.getAttribute("title");
            if (title) {
                target.setAttribute("title", title);
            }
        }

        if (tag === "img") {
            const alt = source.getAttribute("alt");
            if (alt) {
                target.setAttribute("alt", alt);
            }
            ["width", "height"].forEach((attr) => {
                const value = source.getAttribute(attr);
                if (value && /^\d+$/.test(value)) {
                    target.setAttribute(attr, value);
                }
            });
        }

        if (tag === "td" || tag === "th") {
            ["colspan", "rowspan"].forEach((attr) => {
                const value = source.getAttribute(attr);
                if (value && /^\d+$/.test(value)) {
                    target.setAttribute(attr, value);
                }
            });
        }
    }

    function hasUnsafeAttributes(element, warnings) {
        Array.from(element.attributes || []).forEach((attr) => {
            const name = attr.name.toLowerCase();
            if (name.startsWith("on")) {
                addWarning(warnings, "eventHandler", name);
            }
            if ((name === "href" || name === "src" || name === "xlink:href") && attr.value) {
                if (!app.urls.isSafeUrl(attr.value, { allowDataImage: name === "src" })) {
                    addWarning(warnings, "unsafeUrl", attr.value);
                }
            }
        });
    }

    function sanitizeNode(node, warnings) {
        if (node.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(node.nodeValue);
        }

        if (node.nodeType !== Node.ELEMENT_NODE) {
            return null;
        }

        const tag = node.tagName.toLowerCase();
        hasUnsafeAttributes(node, warnings);

        if (DROP_TAGS.has(tag)) {
            if (tag === "script") {
                addWarning(warnings, "scriptRemoved", "");
            } else if (tag !== "source") {
                addWarning(warnings, "unsupportedTag", tag);
            }
            return null;
        }

        if (tag === "picture") {
            const img = node.querySelector("img");
            if (!img) {
                addWarning(warnings, "unsupportedTag", "picture");
                return null;
            }
            return sanitizeImage(img, node, warnings);
        }

        if (tag === "img") {
            return sanitizeImage(node, node.closest("picture"), warnings);
        }

        const children = [];
        Array.from(node.childNodes).forEach((child) => {
            const sanitizedChild = sanitizeNode(child, warnings);
            if (sanitizedChild) {
                children.push(sanitizedChild);
            }
        });

        if (!ALLOWED_TAGS.has(tag)) {
            const fragment = document.createDocumentFragment();
            children.forEach((child) => fragment.appendChild(child));
            return fragment;
        }

        const clean = document.createElement(tag);
        copySafeAttributes(node, clean, warnings);
        children.forEach((child) => clean.appendChild(child));
        return clean;
    }

    function sanitizeImage(img, picture, warnings) {
        const clean = document.createElement("img");
        const src = resolveImageUrl(img, picture, warnings);
        if (src) {
            clean.setAttribute("src", src);
        }
        copySafeAttributes(img, clean, warnings);
        return clean;
    }

    function parseInputHtml(html) {
        const parser = new DOMParser();
        const source = String(html || "").trim();
        if (!source) {
            return parser.parseFromString("<body></body>", "text/html");
        }

        const looksLikeDocument = /<html[\s>]|<body[\s>]|<!DOCTYPE/i.test(source);
        if (looksLikeDocument) {
            return parser.parseFromString(source, "text/html");
        }

        return parser.parseFromString(`<body>${source}</body>`, "text/html");
    }

    function sanitizeHtml(html) {
        const warnings = [];
        const parsed = parseInputHtml(html);
        const container = document.createElement("div");

        Array.from(parsed.body.childNodes).forEach((child) => {
            const sanitized = sanitizeNode(child, warnings);
            if (sanitized) {
                container.appendChild(sanitized);
            }
        });

        return {
            html: container.innerHTML,
            warnings
        };
    }

    app.sanitizeHtml = sanitizeHtml;
})(window.HtmlCopier);
