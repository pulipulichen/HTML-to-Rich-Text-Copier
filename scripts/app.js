window.HtmlCopier = window.HtmlCopier || {};

(function (app) {
    const state = {
        sanitizedHtml: "",
        plainText: "",
        analyzed: false
    };

    function getInput() {
        return document.getElementById("html-input");
    }

    function analyze() {
        const raw = getInput().value;
        if (!String(raw || "").trim()) {
            app.render.resetResults();
            state.analyzed = false;
            state.sanitizedHtml = "";
            state.plainText = "";
            app.render.renderWarnings([{ code: "emptyInput", detail: "" }]);
            return;
        }

        try {
            const sanitized = app.sanitizeHtml(raw);
            const analysis = app.analyzeHtml(sanitized.html);
            state.sanitizedHtml = sanitized.html;
            state.plainText = analysis.plainText;
            state.analyzed = true;
            app.render.renderStats(analysis, sanitized.warnings);
            app.render.renderAnalysis(analysis);
            app.render.renderWarnings(sanitized.warnings);
            app.render.renderPreview(sanitized.html);
        } catch (error) {
            state.analyzed = false;
            app.render.resetResults();
            app.render.renderWarnings([{ code: "parseFailed", detail: "" }]);
        }
    }

    async function copyResult() {
        if (!state.analyzed || !state.sanitizedHtml) {
            app.showToast(t("copyNeedAnalyze"), "error");
            return;
        }

        try {
            await app.copyRichText(state.sanitizedHtml, state.plainText);
            app.showToast(t("copied"), "success");
        } catch (error) {
            if (error && (error.name === "NotAllowedError" || error.name === "SecurityError")) {
                app.showToast(t("copyDenied"), "error");
                return;
            }
            if (error && error.code === "clipboard-unsupported") {
                app.showToast(t("copyUnsupported"), "error");
                return;
            }
            app.showToast(t("copyFailed"), "error");
        }
    }

    function loadDemo() {
        getInput().value = app.DEMO_HTML;
        analyze();
    }

    function clearAll() {
        getInput().value = "";
        state.analyzed = false;
        state.sanitizedHtml = "";
        state.plainText = "";
        app.render.resetResults();
    }

    function bindEvents() {
        document.getElementById("analyze-btn").addEventListener("click", analyze);
        document.getElementById("copy-btn").addEventListener("click", copyResult);
        document.getElementById("demo-btn").addEventListener("click", loadDemo);
        document.getElementById("clear-btn").addEventListener("click", clearAll);
        onLanguageChange(() => {
            if (state.analyzed) {
                analyze();
            } else {
                app.render.resetResults();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initI18n();
        bindEvents();
        app.render.resetResults();
    });
})(window.HtmlCopier);
