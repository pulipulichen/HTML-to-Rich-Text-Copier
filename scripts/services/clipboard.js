window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    function wrapClipboardHtml(innerHtml) {
        return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${innerHtml}</body></html>`;
    }

    function fallbackCopy(html, plain) {
        const helper = document.createElement("div");
        helper.setAttribute("contenteditable", "true");
        helper.style.position = "fixed";
        helper.style.left = "-9999px";
        helper.innerHTML = html;
        document.body.appendChild(helper);

        const onCopy = (event) => {
            event.preventDefault();
            event.clipboardData.setData("text/html", wrapClipboardHtml(html));
            event.clipboardData.setData("text/plain", plain);
        };

        document.addEventListener("copy", onCopy);

        const range = document.createRange();
        range.selectNodeContents(helper);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);

        let successful = false;
        try {
            successful = document.execCommand("copy");
        } catch (error) {
            successful = false;
        } finally {
            document.removeEventListener("copy", onCopy);
            selection.removeAllRanges();
            helper.remove();
        }

        return successful;
    }

    async function copyRichText(html, plain) {
        const clipboardHtml = wrapClipboardHtml(html);

        if (navigator.clipboard && window.ClipboardItem && navigator.clipboard.write) {
            try {
                const item = new ClipboardItem({
                    "text/html": new Blob([clipboardHtml], { type: "text/html" }),
                    "text/plain": new Blob([plain], { type: "text/plain" })
                });
                await navigator.clipboard.write([item]);
                return { method: "clipboard-api" };
            } catch (error) {
                if (fallbackCopy(html, plain)) {
                    return { method: "exec-command" };
                }
                throw error;
            }
        }

        if (fallbackCopy(html, plain)) {
            return { method: "exec-command" };
        }

        const error = new Error("clipboard-unsupported");
        error.code = "clipboard-unsupported";
        throw error;
    }

    app.copyRichText = copyRichText;
})(window.HtmlCopier);
