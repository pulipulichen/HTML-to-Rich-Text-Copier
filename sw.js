const CACHE_NAME = "html-rich-text-copier-v1";
const ASSETS_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./styles/main.css",
    "./scripts/modules/i18n/en.js",
    "./scripts/modules/i18n/zh-TW.js",
    "./scripts/modules/i18n.js",
    "./scripts/utils/urls.js",
    "./scripts/utils/srcset.js",
    "./scripts/core/sanitize.js",
    "./scripts/core/analyze.js",
    "./scripts/core/demo.js",
    "./scripts/services/clipboard.js",
    "./scripts/ui/toast.js",
    "./scripts/ui/render.js",
    "./scripts/app.js",
    "./scripts/pwa/register-sw.js",
    "./assets/icon.png",
    "./assets/favicon/favicon.png",
    "./assets/favicon/favicon-32.png",
    "./assets/favicon/icon-192.png",
    "./assets/favicon/icon-512.png",
    "./assets/favicon/icon-maskable-512.png",
    "./assets/favicon/apple-touch-icon.png",
    "./rules/",
    "./rules/index.html",
    "./rules/zh-tw.html"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(
            keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    if (request.method !== "GET") {
        return;
    }

    const isNavigation = request.mode === "navigate";
    if (isNavigation) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    return response;
                })
                .catch(() => caches.match(request).then((cached) => cached || caches.match("./index.html")))
        );
        return;
    }

    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response && response.ok && new URL(request.url).origin === self.location.origin) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                }
                return response;
            })
            .catch(() => caches.match(request))
    );
});
