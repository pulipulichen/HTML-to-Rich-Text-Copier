window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    let hideTimer = null;

    function showToast(message, kind) {
        const box = document.getElementById("message-box");
        if (!box) {
            return;
        }
        box.textContent = message;
        box.dataset.kind = kind || "info";
        box.classList.add("is-visible");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            box.classList.remove("is-visible");
        }, 2800);
    }

    app.showToast = showToast;
})(window.HtmlCopier);
