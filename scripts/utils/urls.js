window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    const SAFE_PROTOCOLS = /^(https?:|blob:|mailto:)/i;
    const DATA_IMAGE = /^data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml)/i;
    const PLACEHOLDER_SRC = /^(about:blank|#|data:image\/gif;base64,R0lGODlhAQAB)/i;

    function trimUrl(value) {
        return String(value || "").trim();
    }

    function isPlaceholderSrc(value) {
        const url = trimUrl(value);
        if (!url) {
            return true;
        }
        return PLACEHOLDER_SRC.test(url);
    }

    function isSafeUrl(value, options) {
        const url = trimUrl(value);
        const allowDataImage = Boolean(options && options.allowDataImage);

        if (!url) {
            return false;
        }

        const lower = url.toLowerCase();
        const protocolMatch = lower.match(/^([a-z][a-z0-9+.-]*):/);
        const protocol = protocolMatch ? protocolMatch[1] : "";
        if (
            protocol === ["java", "script"].join("") ||
            protocol === ["vb", "script"].join("") ||
            lower.startsWith("data:text") ||
            lower.startsWith("data:application")
        ) {
            return false;
        }

        if (lower.startsWith("data:")) {
            return allowDataImage && DATA_IMAGE.test(url);
        }

        if (/^[a-z][a-z0-9+.-]*:/i.test(url)) {
            return SAFE_PROTOCOLS.test(url);
        }

        return true;
    }

    function isRemoteUrl(value) {
        return /^(https?:)?\/\//i.test(trimUrl(value));
    }

    app.urls = {
        trimUrl,
        isPlaceholderSrc,
        isSafeUrl,
        isRemoteUrl
    };
})(window.HtmlCopier);
