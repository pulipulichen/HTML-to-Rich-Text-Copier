window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    function parseSrcset(srcset) {
        if (!srcset) {
            return [];
        }

        return String(srcset)
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part) => {
                const bits = part.split(/\s+/);
                return {
                    url: bits[0],
                    descriptor: bits[1] || ""
                };
            })
            .filter((item) => item.url);
    }

    function descriptorScore(descriptor) {
        if (!descriptor) {
            return 1;
        }
        if (descriptor.endsWith("w")) {
            return parseFloat(descriptor) || 1;
        }
        if (descriptor.endsWith("x")) {
            return (parseFloat(descriptor) || 1) * 1000;
        }
        return 1;
    }

    function pickFromSrcset(srcset) {
        const items = parseSrcset(srcset);
        if (!items.length) {
            return "";
        }

        return items.reduce((best, item) => {
            return descriptorScore(item.descriptor) >= descriptorScore(best.descriptor) ? item : best;
        }).url;
    }

    app.srcset = {
        parseSrcset,
        pickFromSrcset
    };
})(window.HtmlCopier);
