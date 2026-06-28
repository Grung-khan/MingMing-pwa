(function() {
    console.log("[fix_images] v20260605a initializing...");
    window.__fixImagesVersion = "v20260605a";
    const MEDIA_FOLDER_VARIANTS = [ "media", "media-E", "media-e", "Images", "images", "Image", "image", "Picture", "picture", "pictures", "Pictures" ];
    const pendingLoads = new Map;
    const blobUrlCache = new Map;
    const mimeMap = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        gif: "image/gif",
        webp: "image/webp",
        svg: "image/svg+xml",
        bmp: "image/bmp"
    };
    const UI_ICON_NAMES = new Set([ "settings.svg", "settings.png", "gear.svg", "icon.svg", "logo.svg", "amboss.png", "boardvitals.png", "passmedicine.jpg", "aceqbank.jpg" ]);
    function getActiveQBank() {
        const urlMatch = window.location.href.match(/\/qbank\/([^/?#]+)/i) || window.location.href.match(/\/myworld\/([^/?#]+)/i);
        if (urlMatch) return urlMatch[1];
        try {
            const sessions = JSON.parse(localStorage.getItem("myworld_session_cache_anonymous") || "{}");
            for (const id in sessions) {
                if (sessions[id].is_active) return sessions[id].question_bank;
            }
        } catch (e) {}
        return null;
    }
    function stripPrefix(filename) {
        return filename.replace(/^(highresdefault_|hqdefault_|default_|thumbnail_|small_|medium_)/i, "");
    }
    function getMimeType(filename) {
        const ext = filename.split(".").pop().toLowerCase();
        return mimeMap[ext] || "image/jpeg";
    }
    function candidateToUserDataRelative(candidateUrl) {
        if (typeof candidateUrl !== "string") return "";
        const marker = "/local-databases/";
        const markerIndex = candidateUrl.toLowerCase().indexOf(marker);
        if (markerIndex === -1) return "";
        return candidateUrl.slice(markerIndex + marker.length).replace(/^\/+/, "");
    }
    function base64ToUint8Array(base64) {
        try {
            const binary = atob(base64);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
            return bytes;
        } catch (_) {
            return null;
        }
    }
    async function tryAndroidLocalCandidate(candidateUrl) {
        const rel = candidateToUserDataRelative(candidateUrl);
        if (!rel) return null;
        const cap = window.Capacitor;
        const plugin = cap && cap.Plugins && (cap.Plugins.MingMingZipImporter || cap.Plugins.DatabaseZipImporter || cap.Plugins.ZipImporter);
        if (!plugin || typeof plugin.readLocalDbFile !== "function") return null;
        try {
            const result = await plugin.readLocalDbFile({
                path: rel
            });
            const bytes = result && result.base64 ? base64ToUint8Array(result.base64) : null;
            if (!bytes) return null;
            return new Response(bytes, {
                status: 200,
                headers: {
                    "Content-Type": getMimeType(rel)
                }
            });
        } catch (_) {
            return null;
        }
    }
    function getResourceIdFromPath(value) {
        try {
            const raw = String(value || "");
            if (!raw) return null;
            const normalized = raw.toLowerCase();
            const marker = "/local-databases/";
            const idx = normalized.indexOf(marker);
            if (idx === -1) return null;
            const rest = raw.slice(idx + marker.length);
            const resourceId = rest.split("/")[0];
            return resourceId || null;
        } catch (_) {
            return null;
        }
    }
    function shouldAttemptFix(src, filename) {
        if (!filename) return false;
        const lowFile = String(filename).toLowerCase();
        if (UI_ICON_NAMES.has(lowFile)) return false;
        const lowSrc = String(src || "").toLowerCase();
        if (lowSrc.includes("/icons/") || lowSrc.includes("/assets/")) return false;
        const ext = lowFile.split(".").pop();
        if (!mimeMap[ext]) return false;
        return true;
    }
    async function fetchImageAsBlob(resourceId, filename, srcPath) {
        const cacheKey = resourceId + "::" + (srcPath || filename);
        if (blobUrlCache.has(cacheKey)) return blobUrlCache.get(cacheKey);
        if (pendingLoads.has(cacheKey)) return pendingLoads.get(cacheKey);
        const promise = (async () => {
            // Try exact src path first (from the actual img src URL)
            if (srcPath) {
                const relMatch = srcPath.match(/\/local-databases\/(.+)/i);
                if (relMatch) {
                    const pwaPath = relMatch[1];
                    // Try File System Access API first (direct disk read)
                    if (window.__PWA_RESOLVE_FILE__) {
                        try {
                            const file = await window.__PWA_RESOLVE_FILE__(pwaPath);
                            if (file) {
                                const mime = getMimeType(pwaPath);
                                const blob = (file.type && file.type !== "application/octet-stream" && file.type !== "")
                                    ? file
                                    : new Blob([file], { type: mime });
                                const url = URL.createObjectURL(blob);
                                blobUrlCache.set(cacheKey, url);
                                return url;
                            }
                        } catch (e) {}
                    }
                    // Fallback: IndexedDB (legacy imported data)
                    if (window.__PWA_DB_STORE__) {
                        try {
                            const rawBlob = await window.__PWA_DB_STORE__.get(pwaPath);
                            if (rawBlob) {
                                const mime = getMimeType(pwaPath) || "application/octet-stream";
                                const fixedBlob = new Blob([rawBlob], { type: mime });
                                const url = URL.createObjectURL(fixedBlob);
                                blobUrlCache.set(cacheKey, url);
                                return url;
                            }
                        } catch (e) {}
                    }
                }
            }
            const baseName = filename.split("/").pop();
            const variants = [ baseName ];
            const stripped = stripPrefix(baseName);
            if (stripped !== baseName) variants.push(stripped);
            const isAndroid = !!(window.Capacitor?.Plugins?.MingMingZipImporter?.readLocalDbFile);
            for (const v of variants) {
                for (const folder of MEDIA_FOLDER_VARIANTS) {
                    const path = "/local-databases/" + resourceId + "/" + folder + "/" + v;
                    try {
                        let resp = null;
                        if (isAndroid) {
                            resp = await tryAndroidLocalCandidate(path);
                        }
                        if (!resp || !resp.ok) {
                            resp = await fetch(path);
                        }
                        if (!resp || !resp.ok && !isAndroid) {
                            resp = await tryAndroidLocalCandidate(path);
                        }
                        if (resp && resp.ok) {
                            const blob = await resp.blob();
                            // Skip transparent stub GIF served by Vite for missing images
                            if (blob.type === "image/gif" && blob.size === 42) continue;
                            const contentType = blob.type === "application/octet-stream" || !blob.type ? getMimeType(v) : blob.type;
                            const fixedBlob = contentType !== blob.type ? new Blob([ blob ], {
                                type: contentType
                            }) : blob;
                            const url = URL.createObjectURL(fixedBlob);
                            blobUrlCache.set(cacheKey, url);
                            return url;
                        }
                    } catch (e) {}
                }
            }
            console.warn("[fix_images] Failed to load:", filename, "for", resourceId);
            return null;
        })();
        pendingLoads.set(cacheKey, promise);
        const result = await promise;
        pendingLoads.delete(cacheKey);
        if (!result) blobUrlCache.delete(cacheKey);
        return result;
    }
    async function fixImageElement(img, resourceId) {
        if (img.dataset.fixed) return;
        const fallbackSrc = img.dataset.originalSrc || "";
        const src = fallbackSrc || img.getAttribute("src") || img.getAttribute("data-src") || img.getAttribute("data-local-src") || "";
        if (!src || src.startsWith("blob:") || src.startsWith("data:")) return;
        delete img.dataset.originalSrc;
        const filename = src.split("/").pop();
        if (!filename || filename === "undefined" || filename === "null") return;
        if (!shouldAttemptFix(src, filename)) {
            if (fallbackSrc && img.src !== fallbackSrc) img.src = fallbackSrc;
            return;
        }
        const qbank = resourceId || getResourceIdFromPath(src) || getActiveQBank();
        if (!qbank) {
            if (fallbackSrc && img.src !== fallbackSrc) img.src = fallbackSrc;
            return;
        }
        const blobUrl = await fetchImageAsBlob(qbank, filename, src);
        if (blobUrl) {
            console.log("[fix_images] Fixed img:", filename);
            img.dataset.fixed = "true";
            img.dataset.imageValid = "true";
            img.src = blobUrl;
            img.style.display = "";
            img.onerror = null;
        } else if (fallbackSrc && img.src !== fallbackSrc) {
            img.src = fallbackSrc;
        }
    }
    let observer = null;
    function installMutationObserver() {
        if (observer) observer.disconnect();
        var target = document.body || document.documentElement || document.querySelector("#root");
        if (!target) {
            console.log("[fix_images] Waiting for DOM ready for MutationObserver...");
            if (document.readyState === "loading") {
                document.addEventListener("DOMContentLoaded", function() {
                    installMutationObserver();
                });
            } else {
                setTimeout(installMutationObserver, 500);
            }
            return;
        }
        var placeholder = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
        var androidPluginAvailable = function() {
            var cap = window.Capacitor;
            return !!(cap && cap.Plugins && (cap.Plugins.MingMingZipImporter || cap.Plugins.DatabaseZipImporter || cap.Plugins.ZipImporter) && cap.Plugins.MingMingZipImporter.readLocalDbFile);
        };
        observer = new MutationObserver(function(mutations) {
            var onAndroid = androidPluginAvailable();
            for (var m = 0; m < mutations.length; m++) {
                var mutation = mutations[m];
                for (var n = 0; n < mutation.addedNodes.length; n++) {
                    var node = mutation.addedNodes[n];
                    if (node.nodeType === 1) {
                        if (node.tagName === "IMG") {
                            if (onAndroid) {
                                var origSrc = node.getAttribute("src") || "";
                                if (origSrc && !origSrc.startsWith("blob:") && !origSrc.startsWith("data:")) {
                                    node.dataset.originalSrc = origSrc;
                                    node.src = placeholder;
                                }
                            }
                            fixImageElement(node);
                        }
                        if (node.querySelectorAll) {
                            var imgs = node.querySelectorAll("img");
                            for (var i = 0; i < imgs.length; i++) {
                                var img = imgs[i];
                                var src = img.getAttribute("src") || "";
                                if (!src.startsWith("blob:") && !src.startsWith("data:")) {
                                    if (onAndroid) {
                                        img.dataset.originalSrc = src;
                                        img.src = placeholder;
                                    }
                                    fixImageElement(img);
                                }
                            }
                        }
                    }
                }
            }
        });
        observer.observe(target, {
            childList: true,
            subtree: true
        });
        console.log("[fix_images] MutationObserver installed.");
    }
    function installDOMFallback() {
        window.addEventListener("error", async function(e) {
            if (e.target.tagName !== "IMG") return;
            const img = e.target;
            if (img.dataset.fixed) return;
            if (img.src.startsWith("blob:") || img.src.startsWith("data:")) return;
            let pathname = "";
            try {
                pathname = new URL(img.src).pathname;
            } catch (e) {
                pathname = img.src;
            }
            const filename = pathname.split("/").pop();
            if (!filename || filename === "undefined" || filename === "null") return;
            if (!shouldAttemptFix(pathname, filename)) return;
            let targetQBank = getActiveQBank();
            if (!targetQBank && pathname.includes("/local-databases/")) {
                const match = pathname.match(/\/local-databases\/([^/]+)/);
                if (match) targetQBank = match[1];
            }
            if (!targetQBank) {
                targetQBank = getResourceIdFromPath(pathname);
            }
            if (targetQBank) {
                const blobUrl = await fetchImageAsBlob(targetQBank, filename, pathname);
                if (blobUrl) {
                    console.log("[fix_images] DOM fallback fixed:", filename);
                    img.dataset.fixed = "true";
                    img.dataset.imageValid = "true";
                    img.src = blobUrl;
                    img.style.display = "";
                    img.onerror = null;
                }
            }
        }, true);
        console.log("[fix_images] DOM fallback installed.");
    }
    async function patchImageLoader() {
        let imageLoaderInstance = null;
        var moduleUrls = [];
        var scripts = document.querySelectorAll('script[type="module"][src], link[rel="modulepreload"][href]');
        for (var i = 0; i < scripts.length; i++) {
            var url = scripts[i].getAttribute("src") || scripts[i].getAttribute("href") || "";
            if (url && (url.includes("/assets/") || url.includes("assets/"))) {
                moduleUrls.push(url);
            }
        }
        for (const url of moduleUrls) {
            try {
                var base = url.substring(0, url.lastIndexOf("/") + 1);
                var imageInterceptorUrl = base + "imageInterceptor.js";
                var mod;
                try {
                    mod = await import(imageInterceptorUrl);
                } catch (e) {
                    continue;
                }
                for (var key in mod) {
                    var val = mod[key];
                    if (val && typeof val.loadImage === "function") {
                        imageLoaderInstance = val;
                        break;
                    }
                    if (val && typeof val === "object") {
                        for (var subKey in val) {
                            try {
                                if (val[subKey] && typeof val[subKey].loadImage === "function") {
                                    imageLoaderInstance = val[subKey];
                                    break;
                                }
                            } catch (e) {}
                        }
                    }
                    if (imageLoaderInstance) break;
                }
            } catch (e) {}
            if (imageLoaderInstance) break;
        }
        if (imageLoaderInstance) {
            var originalLoadImage = imageLoaderInstance.loadImage.bind(imageLoaderInstance);
            imageLoaderInstance.loadImage = async function(arg1, arg2) {
                var resourceId = null;
                var imagePath = "";
                if (typeof arg1 === "string" && arg1.startsWith("local:")) {
                    resourceId = arg1.substring(6);
                    imagePath = arg2 || "";
                } else {
                    const lowPath = String(arg2 || arg1 || "").toLowerCase();
                    if (!lowPath.includes("media/") && !lowPath.includes("images/")) {
                        return originalLoadImage(arg1, arg2);
                    }
                    resourceId = getResourceIdFromPath(arg1) || getResourceIdFromPath(arg2) || getActiveQBank();
                    imagePath = typeof arg2 === "string" ? arg2 : String(arg1 || "");
                }
                var filename = imagePath.split("/").pop();
                if (!filename || filename === "undefined" || filename === "null") {
                    return originalLoadImage(arg1, arg2);
                }
                if (!shouldAttemptFix(imagePath, filename)) {
                    return originalLoadImage(arg1, arg2);
                }
                if (resourceId) {
                    var blobUrl = await fetchImageAsBlob(resourceId, filename, imagePath);
                    if (blobUrl) return blobUrl;
                }
                return originalLoadImage(arg1, arg2);
            };
            console.log("[fix_images] imageLoader patched successfully.");
            window.__imageLoaderPatched = true;
        } else {
            console.warn("[fix_images] imageLoader singleton not found; using DOM fallback only.");
        }
    }
    window.__showAllImages = async function(resourceId, filenames) {
        if (!Array.isArray(filenames) || filenames.length === 0) return [];
        console.log("[fix_images] __showAllImages called:", resourceId, filenames);
        const loaded = [];
        for (const name of filenames) {
            const url = await fetchImageAsBlob(resourceId, name);
            if (url) loaded.push({
                url: url,
                filename: name
            });
        }
        if (loaded.length > 0) {
            window.dispatchEvent(new CustomEvent("mingming-show-images", {
                detail: {
                    resourceId: resourceId,
                    images: loaded
                }
            }));
        }
        return loaded;
    };
    function injectImageStyles() {
        var style = document.createElement("style");
        style.textContent = `\n      .question-content img, .uworld-question-content img, .uworld-explanation-content img,\n      .uworld-answer-content img, .nbme-question-content img, .nbme-explanation-content img,\n      .amboss-question-content img, .explanation-content img,\n      .quiz-question img, .quiz-explanation img {\n        max-width: min(100%, 500px) !important;\n        height: auto !important;\n        display: block !important;\n        margin: 16px auto !important;\n        border-radius: 8px !important;\n        cursor: zoom-in !important;\n        box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;\n        transition: transform 0.2s ease, box-shadow 0.2s ease !important;\n      }\n      .question-content img:hover, .quiz-question img:hover,\n      .uworld-question-content img:hover, .nbme-question-content img:hover {\n        transform: scale(1.02) !important;\n        box-shadow: 0 4px 16px rgba(0,0,0,0.25) !important;\n      }\n      img[data-fixed="true"] {\n        border: 2px solid rgba(66, 153, 225, 0.3) !important;\n      }\n    `;
        document.head.appendChild(style);
    }
    function installPeriodicScanner() {
        var scanCount = 0;
        var scanner = setInterval(function() {
            var imgs = document.querySelectorAll("img");
            for (var i = 0; i < imgs.length; i++) {
                var img = imgs[i];
                var src = img.getAttribute("src") || "";
                if (src && !src.startsWith("blob:") && !src.startsWith("data:")) {
                    if (img.dataset.imageValid === "false" || img.style.display === "none" || img.dataset.fixed === "true") {
                        img.dataset.fixed = "";
                    }
                    fixImageElement(img);
                }
            }
            scanCount++;
            if (scanCount >= 30) clearInterval(scanner);
        }, 2e3);
        console.log("[fix_images] Periodic scanner installed.");
    }
    injectImageStyles();
    patchImageLoader().catch(console.error);
    installDOMFallback();
    installMutationObserver();
    installPeriodicScanner();
})();
