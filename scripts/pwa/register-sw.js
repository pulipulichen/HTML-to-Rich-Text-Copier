if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
            // Registration can fail on unsupported or insecure contexts.
        });
    });
}
