/**
 * fix_myqbanks.js
 *
 * Makes the built app treat files under public/local-databases as installed
 * resources, using the app's own downloaded-resource flow:
 *   - MingMingResources/resource_manifests for MyWorld discovery
 *   - local:<resourceId> paths for the SQL engine
 *   - Comprehensive resourceManager patching for Library/Flashcards
 */
(function() {
    "use strict";
    window.__MINGMING_FIX_MYQBANKS_ACTIVE = true;
    (function installAndroidNestedBackHandler() {
        if (window.__MM_ANDROID_NESTED_BACK_INSTALLED__) return;
        window.__MM_ANDROID_NESTED_BACK_INSTALLED__ = true;
        function isVisible(el) {
            if (!el || !el.isConnected) return false;
            const style = window.getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        }
        function textOf(el) {
            return (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        }
        function findBackButton() {
            const buttons = Array.from(document.querySelectorAll("button"));
            const candidates = buttons.filter(function(button) {
                if (!isVisible(button)) return false;
                const text = textOf(button);
                return text === "back" || text.indexOf("back to dashboard") >= 0 || text.indexOf("back to session setup") >= 0 || text.indexOf("back to results") >= 0;
            });
            return candidates[0] || null;
        }
        window.__MM_ANDROID_BACK_HANDLER__ = function() {
            const button = findBackButton();
            if (!button) return false;
            button.dispatchEvent(new MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                view: window
            }));
            return true;
        };
    })();
    const LOG = "[fix_myqbanks]";
    function getBaseUrl() {
        if (window.location.protocol === "file:") return ".";
        const path = window.location.pathname;
        if (path.includes("/public/")) return "/public";
        return "";
    }
    const BASE = getBaseUrl();
    const LOCAL_DB_DIR = `${BASE}/local-databases`;
    const CATALOG_URL = `${BASE}/catalog.json`;
    const LOCAL_INDEX_URL = `${BASE}/local-databases/index.json`;
    const EMITTED_DOWNLOAD_COMPLETE = new Set;
    const OPEN_INTENT = new Set;
    const RESOURCE_DIR_BY_ID = new Map;
    let catalogFolderWarningsLogged = false;
    let lastUserClickAt = 0;
    document.addEventListener("click", function() {
        lastUserClickAt = Date.now();
    }, true);
    let localResourcesPromise = null;
    function normalizeFileProtocolAssetUrl(value) {
        const url = String(value || "");
        if (window.location.protocol !== "file:") return url;
        if (!url.startsWith("/")) return url;
        if (url.startsWith("/images/") || url.startsWith("/icons/") || url.startsWith("/avatars/") || url.startsWith("/sounds/") || url.startsWith("/local-databases/") || url.startsWith("/assets/")) {
            return `.${url}`;
        }
        return url;
    }
    (function patchFileProtocolFetchAndImages() {
        if (window.location.protocol !== "file:") return;
        const originalFetch = window.fetch ? window.fetch.bind(window) : null;
        function fileUrlToBundledRelative(fileUrl) {
            if (typeof fileUrl !== "string" || !fileUrl.startsWith("file://")) return "";
            let decoded;
            try {
                decoded = decodeURIComponent(fileUrl);
            } catch (_) {
                decoded = fileUrl;
            }
            const marker = "/public/";
            const idx = decoded.toLowerCase().indexOf(marker);
            if (idx >= 0) {
                return decoded.slice(idx + marker.length).replace(/^\/+/, "");
            }
            let pathname = "";
            try {
                pathname = new URL(decoded).pathname || "";
            } catch (_) {
                pathname = decoded.replace(/^file:\/\//i, "");
            }
            const lowerPath = pathname.toLowerCase();
            if (lowerPath.endsWith("/sql-wasm/sql-wasm.wasm")) return "sql-wasm/sql-wasm.wasm";
            if (lowerPath.endsWith("/assets/sql-wasm/sql-wasm.wasm")) return "assets/sql-wasm/sql-wasm.wasm";
            if (lowerPath.endsWith("/assets/sql-wasm.wasm")) return "assets/sql-wasm.wasm";
            if (lowerPath.endsWith("/sql-wasm.wasm")) return "sql-wasm.wasm";
            return "";
        }
        if (originalFetch) {
            window.fetch = async function(input, init) {
                try {
                    const rawUrl = typeof input === "string" ? input : input && input.url ? input.url : "";
                    if (rawUrl && rawUrl.startsWith("file://") && /\.wasm(\?|#|$)/i.test(rawUrl)) {
                        const rel = fileUrlToBundledRelative(rawUrl);
                        if (rel) {
                            try {
                                const remapped = rel.startsWith("assets/") ? `./${rel}` : "./sql-wasm.wasm";
                                const remappedResp = await originalFetch(remapped, init);
                                if (remappedResp && remappedResp.ok) return remappedResp;
                            } catch (_) {}
                            if (window.electronAPI && typeof window.electronAPI.readBundledFile === "function") {
                                try {
                                    const result = await window.electronAPI.readBundledFile(rel);
                                    if (result && result.buffer) {
                                        return new Response(new Uint8Array(result.buffer), {
                                            status: 200,
                                            headers: {
                                                "Content-Type": "application/wasm"
                                            }
                                        });
                                    }
                                } catch (_) {}
                            }
                        }
                    }
                    if (typeof input === "string") {
                        input = normalizeFileProtocolAssetUrl(input);
                    } else if (input && input.url) {
                        const fixed = normalizeFileProtocolAssetUrl(input.url);
                        if (fixed !== input.url) input = fixed;
                    }
                } catch (_) {}
                return originalFetch(input, init);
            };
        }
        function patchImg(el) {
            if (!el || !el.getAttribute) return;
            const src = el.getAttribute("src");
            const fixed = normalizeFileProtocolAssetUrl(src);
            if (src && fixed !== src) el.setAttribute("src", fixed);
        }
        document.querySelectorAll('img[src^="/"]').forEach(patchImg);
        const observer = new MutationObserver(function(mutations) {
            for (const m of mutations) {
                for (const node of m.addedNodes) {
                    if (node && node.tagName === "IMG") patchImg(node);
                    if (node && node.querySelectorAll) {
                        node.querySelectorAll('img[src^="/"]').forEach(patchImg);
                    }
                }
            }
        });
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    })();
    const IMPORTED_RESOURCES_KEY = "MM_imported_resources_catalog";
    (function forceSqlJsLocateFileInElectron() {
        if (window.location.protocol !== "file:") return;
        const wasmUrl = new URL("./sql-wasm.wasm", window.location.href).href;
        function wrapInitSqlJs(fn) {
            if (typeof fn !== "function") return fn;
            if (fn.__mmWrappedInitSqlJs) return fn;
            const wrapped = function(moduleConfig) {
                const userConfig = moduleConfig && typeof moduleConfig === "object" ? moduleConfig : {};
                const userLocate = typeof userConfig.locateFile === "function" ? userConfig.locateFile : null;
                const merged = {
                    ...userConfig,
                    locateFile: function(fileName, prefix) {
                        if (String(fileName || "").toLowerCase() === "sql-wasm.wasm") return wasmUrl;
                        if (userLocate) return userLocate(fileName, prefix);
                        return String(prefix || "") + String(fileName || "");
                    }
                };
                return fn.call(this, merged);
            };
            Object.defineProperty(wrapped, "__mmWrappedInitSqlJs", {
                value: true,
                enumerable: false
            });
            return wrapped;
        }
        let current = typeof window.initSqlJs === "function" ? wrapInitSqlJs(window.initSqlJs) : window.initSqlJs;
        Object.defineProperty(window, "initSqlJs", {
            configurable: true,
            enumerable: true,
            get: function() {
                return current;
            },
            set: function(value) {
                current = typeof value === "function" ? wrapInitSqlJs(value) : value;
            }
        });
        if (typeof current === "function") {
            current = wrapInitSqlJs(current);
        }
    })();
    function readImportedResources() {
        try {
            const raw = localStorage.getItem(IMPORTED_RESOURCES_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }
    function writeImportedResources(resources) {
        try {
            localStorage.setItem(IMPORTED_RESOURCES_KEY, JSON.stringify(resources || []));
        } catch (_) {}
    }
    function addImportedResources(resources) {
        const next = Array.isArray(resources) ? resources : [];
        if (!next.length) return 0;
        const current = readImportedResources();
        const byId = new Map;
        for (const r of current) {
            const id = r && (r.id || r.resourceId);
            if (id) byId.set(String(id), r);
        }
        for (const r of next) {
            const id = r && (r.id || r.resourceId);
            if (!id) continue;
            byId.set(String(id), {
                ...r,
                __source: "imported"
            });
        }
        const merged = Array.from(byId.values());
        writeImportedResources(merged);
        return next.length;
    }
    function isAndroidCachedResource(resource) {
        if (!resource) return false;
        const path = String(resource.storage_path || resource.remoteUrl || "");
        return resource.isAndroidFilesystem === true || resource.__source === "android-local-databases" || path.startsWith("local-databases/");
    }
    function syncAndroidImportedResources(resources) {
        const normalized = (Array.isArray(resources) ? resources : []).map(buildImportedResource).filter(Boolean);
        const current = readImportedResources();
        const nextIds = new Set(normalized.map(resource => String(resource.id || resource.resourceId)).filter(Boolean));
        let removed = 0;
        const byId = new Map;
        for (const resource of current) {
            const id = resource && (resource.id || resource.resourceId);
            if (!id) continue;
            if (isAndroidCachedResource(resource) && !nextIds.has(id)) {
                removed += 1;
                continue;
            }
            byId.set(String(id), resource);
        }
        for (const resource of normalized) {
            const id = resource && (resource.id || resource.resourceId);
            if (!id) continue;
            byId.set(String(id), {
                ...resource,
                isAndroidFilesystem: true,
                __source: "android-local-databases"
            });
        }
        writeImportedResources(Array.from(byId.values()));
        const count = normalized.length;
        return {
            count: count,
            removed: removed,
            resources: normalized,
            changed: removed > 0 || count > 0
        };
    }
    function canonicalId(value) {
        return String(value || "").toLowerCase().replace(/medicine/g, "med").replace(/[^a-z0-9]/g, "");
    }
    function parseLocalDirFromPath(pathValue) {
        const value = String(pathValue || "");
        const match = value.match(/local-databases\/([^/\\]+)\//i);
        return match ? match[1] : "";
    }
    function resolveResourceDir(resourceId) {
        const id = String(resourceId || "");
        if (!id) return id;
        if (RESOURCE_DIR_BY_ID.has(id)) return RESOURCE_DIR_BY_ID.get(id);
        const canonical = canonicalId(id);
        for (const [key, dir] of RESOURCE_DIR_BY_ID.entries()) {
            if (canonicalId(key) === canonical) return dir;
        }
        return id;
    }
    function markOpenIntent(resourceId) {
        const id = String(resourceId || "").trim();
        if (!id) return;
        OPEN_INTENT.add(id);
        OPEN_INTENT.add(id.toLowerCase());
    }
    function hasOpenIntent(resourceId) {
        const id = String(resourceId || "").trim();
        if (!id) return false;
        return OPEN_INTENT.has(id) || OPEN_INTENT.has(id.toLowerCase());
    }
    window.MingMingQbankLazyGate = {
        markOpenIntent: markOpenIntent,
        hasOpenIntent: hasOpenIntent
    };
    function titleFromId(id) {
        return String(id || "").split("-").map(part => part ? part.charAt(0).toUpperCase() + part.slice(1) : part).join(" ");
    }
    function resourceType(resource) {
        const id = String(resource.id || resource.resourceId || "").toLowerCase();
        const type = String(resource.type || resource.category || "").toLowerCase();
        if (id.includes("flashcard") || type.includes("flash")) return "flashcard";
        if (type.includes("librar") || id.includes("library") || id.includes("lexi") || id.includes("visualdx")) return "library";
        return "qbank";
    }
    function platformFromId(id) {
        const value = String(id || "").toLowerCase();
        if (value.includes("uworld")) return "uworld";
        if (value.includes("amboss")) return "amboss";
        if (value.includes("nbme")) return "nbme";
        if (value.includes("usmlerx") || value.includes("rx")) return "usmlerx";
        if (value.includes("lexi")) return "lexi-drugs";
        if (value.includes("visualdx")) return "visualdx";
        return "other";
    }
    function sanitizeResourceId(value) {
        return String(value || "").toLowerCase().trim().replace(/\.(zip|db|sqlite|sqlite3|bin)$/i, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `imported-${Date.now()}`;
    }
    function buildImportedResource(entry) {
        const id = sanitizeResourceId(entry.id || entry.resourceId || entry.localDir || entry.name);
        const files = Array.isArray(entry.files) ? entry.files.filter(Boolean) : [];
        const localFile = entry.localFile || files[0] || `${id}.db`;
        const type = resourceType({
            id: id,
            type: entry.type,
            category: entry.category,
            files: files
        });
        const platform = entry.platform || platformFromId(id);
        const size = Number(entry.size_bytes || entry.size || 0) || 0;
        const localDir = entry.localDir || id;
        return {
            id: id,
            resourceId: id,
            name: entry.display_name || entry.name || titleFromId(id),
            display_name: entry.display_name || entry.name || titleFromId(id),
            category: entry.category || (type === "qbank" ? "question-banks" : type === "library" ? "libraries" : type),
            type: type,
            platform: platform,
            version: "local",
            size: size,
            size_bytes: size,
            storage_path: `local-databases/${localDir}/${localFile}`,
            remoteUrl: `local-databases/${localDir}/${localFile}`,
            files: files.length ? files : [ localFile ],
            localDir: localDir,
            localFile: localFile,
            tags: [ platform, type, "local", "imported" ].filter(Boolean),
            isDownloaded: true,
            downloaded: true,
            installed: true,
            downloadStatus: "downloaded",
            status: "downloaded",
            isAndroidFilesystem: !!entry.isAndroidFilesystem
        };
    }
    async function importZipViaNativePlugin() {
        writeImportedResources([]);
        if (window.electronAPI && typeof window.electronAPI.importDatabaseZip === "function") {
            const result = await window.electronAPI.importDatabaseZip();
            const resources = Array.isArray(result && result.resources) ? result.resources : result && result.resource ? [ result.resource ] : [];
            const normalized = resources.map(buildImportedResource).filter(Boolean);
            const count = addImportedResources(normalized);
            return {
                count: count,
                resources: normalized
            };
        }
        const capacitor = window.Capacitor;
        const plugins = capacitor && capacitor.Plugins;
        const plugin = plugins && (plugins.MingMingZipImporter || plugins.DatabaseZipImporter || plugins.ZipImporter);
        if (plugin) {
            let result;
            if (typeof plugin.pickAndImport === "function") {
                result = await plugin.pickAndImport({
                    destination: "local-databases",
                    autoRegister: true
                });
            } else if (typeof plugin.importZip === "function") {
                result = await plugin.importZip({
                    destination: "local-databases",
                    autoRegister: true
                });
            } else {
                throw new Error("ZIP importer plugin does not expose pickAndImport/importZip methods.");
            }
            const resources = Array.isArray(result && result.resources) ? result.resources : result && result.resource ? [ result.resource ] : [];
            const normalized = resources.map(buildImportedResource).filter(Boolean);
            const count = addImportedResources(normalized);
            return {
                count: count,
                resources: normalized
            };
        }
        // PWA browser fallback: use File System Access API or webkitdirectory for mobile
        const _progressCb = typeof window.__PWA_ON_IMPORT_PROGRESS__ === "function" ? window.__PWA_ON_IMPORT_PROGRESS__ : null;
        const _progress = (phase, extra) => { if (_progressCb) _progressCb(Object.assign({ phase }, extra)); };
        if (typeof window.showDirectoryPicker === "function") {
            let dirHandle;
            _progress("importing", { subphase: "picker", detail: "Opening folder picker…" });
            try {
                dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
            } catch (e) {
                if (e.name === "AbortError") {
                    console.log(LOG, "Folder selection cancelled by user");
                    return { count: 0, resources: [] };
                }
                throw e;
            }
            const rootName = sanitizeResourceId(dirHandle.name);

            // Walk first-level subdirectories to discover resources
            const discovered = [];
            for await (const [name, handle] of dirHandle.entries()) {
                if (handle.kind !== "directory") continue;
                const resourceId = sanitizeResourceId(name);

                // Scan for DB files and media folders in this subdirectory
                const dbFiles = [];
                for await (const [childName, childHandle] of handle.entries()) {
                    if (childHandle.kind !== "directory" && /\.(db|sqlite|sqlite3|bin)$/i.test(childName) && !/(-wal|-shm)$/i.test(childName)) {
                        dbFiles.push(childName);
                    }
                }

                if (!dbFiles.length) continue;

                discovered.push({
                    id: resourceId,
                    displayName: name,
                    type: resourceType({ id: resourceId, type: "", files: dbFiles }),
                    platform: platformFromId(resourceId),
                    dbFiles: dbFiles
                });
            }

            if (!discovered.length) {
                throw new Error("No .db/.sqlite/.sqlite3/.bin file found in any subdirectory of the selected folder.");
            }
            _progress("importing", { subphase: "discovered", detail: "Found " + discovered.length + " resource folders" });

            // Store handle + manifest in PWA handle store
            const manifest = {
                name: dirHandle.name,
                handle: dirHandle,
                createdAt: Date.now(),
                resources: discovered
            };

            if (window.__PWA_HANDLE_STORE__) {
                try {
                    await window.__PWA_HANDLE_STORE__.put("root", manifest);
                    console.log(LOG, "PWA handle stored:", rootName, discovered.length, "resource(s)");
                } catch (e) {
                    console.warn(LOG, "Failed storing PWA handle:", e);
                }
            } else {
                console.warn(LOG, "__PWA_HANDLE_STORE__ not available — handle not persisted");
            }

            window.__PWA_ROOT_HANDLE__ = dirHandle;
            window.__PWA_MANIFEST__ = manifest;

            // Build and register resources (no file copying)
            const normalized = [];
            for (const r of discovered) {
                const primaryFile = r.dbFiles[0];
                const entry = {
                    id: r.id,
                    resourceId: r.id,
                    name: titleFromId(r.id),
                    display_name: r.displayName,
                    localDir: r.id,
                    localFile: primaryFile,
                    files: r.dbFiles,
                    type: r.type,
                    platform: r.platform,
                    size: 0,
                    category: r.type === "qbank" ? "question-banks" : r.type === "library" ? "libraries" : r.type
                };
                const built = buildImportedResource(entry);
                if (built) normalized.push(built);
            }

            const count = addImportedResources(normalized);
            console.log(LOG, "PWA import complete via File System Access API:", discovered.length, "resource(s) from", rootName);
            return { count, resources: normalized };
        } else {
            // Mobile fallback: single webkitdirectory file input
            _progress("importing", { subphase: "picker", detail: "Opening file picker…" });
            // Group files by first-level subdirectory to create separate resources
            const allFiles = await new Promise((resolve, reject) => {
                const input = document.createElement("input");
                input.type = "file";
                input.webkitdirectory = true;
                input.accept = ".db,.sqlite,.sqlite3,.bin,.png,.jpg,.jpeg,.gif,.svg,.webp";
                const timeout = setTimeout(() => reject(new Error("Directory selection timed out.")), 120000);
                input.addEventListener("change", function onChange() {
                    clearTimeout(timeout);
                    resolve(Array.from(input.files));
                }, { once: true });
                input.click();
            });
            if (!allFiles.length) throw new Error("No files selected.");
            _progress("importing", { subphase: "organizing", detail: "Processing " + allFiles.length + " files…" });

            // Group files by actual subdirectory (parts[0] is the root folder name)
            const dirMap = {};
            for (const file of allFiles) {
                const parts = file.webkitRelativePath.split("/");
                if (parts.length < 2) continue;
                const dirName = parts[1] || parts[0];
                if (!dirMap[dirName]) dirMap[dirName] = [];
                dirMap[dirName].push(file);
            }

            const normalized = [];
            let totalDbFiles = 0;

            _progress("importing", { subphase: "organizing", detail: "Found " + Object.keys(dirMap).length + " resource folders" });
            const totalAllFiles = allFiles.length;
            const totalAllBytes = allFiles.reduce((s, f) => s + f.size, 0);
            let doneBytes = 0;
            let doneFiles = 0;
            _progress("scanning", { total: totalAllFiles, totalBytes: totalAllBytes });

            for (const [dirName, files] of Object.entries(dirMap)) {
                const resourceId = sanitizeResourceId(dirName);
                const importedFiles = [];
                const dbFiles = [];

                // First pass: classify files (sync, no I/O)
                const fileEntries = [];
                for (const file of files) {
                    const parts = file.webkitRelativePath.split("/");
                    const relPath = parts.length > 2 ? parts.slice(2).join("/") : parts[1];
                    const name = parts[parts.length - 1];
                    const isDb = /\.(db|sqlite|sqlite3|bin)$/i.test(name) && !/(-wal|-shm)$/i.test(name);
                    const isMedia = /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(name);
                    if (!isDb && !isMedia) continue;
                    if (isDb) dbFiles.push(name);
                    fileEntries.push({ file, relPath, name, storeKey: resourceId + "/" + relPath });
                }

                // Second pass: copy files in parallel batches of 5
                const BATCH_SIZE = 5;
                for (let i = 0; i < fileEntries.length; i += BATCH_SIZE) {
                    const batch = fileEntries.slice(i, i + BATCH_SIZE);
                    const results = await Promise.all(batch.map(async entry => {
                        // Skip if already cached (same key + size)
                        if (window.__PWA_DB_STORE__) {
                            try {
                                const existing = await window.__PWA_DB_STORE__.get(entry.storeKey);
                                if (existing && existing.size === entry.file.size) return { entry, skipped: true };
                            } catch (_) {}
                        }
                        const buffer = await entry.file.arrayBuffer();
                        const ext = entry.name.split(".").pop().toLowerCase();
                        const mime = { png:"image/png", jpg:"image/jpeg", jpeg:"image/jpeg", gif:"image/gif", svg:"image/svg+xml", webp:"image/webp", ico:"image/x-icon", db:"application/octet-stream", sqlite:"application/octet-stream", sqlite3:"application/octet-stream", bin:"application/octet-stream" }[ext] || "application/octet-stream";
                        const blob = new Blob([buffer], { type: mime });
                        if (window.__PWA_DB_STORE__) {
                            await window.__PWA_DB_STORE__.put(entry.storeKey, blob);
                        }
                        return { entry };
                    }));

                    for (const r of results) {
                        if (!r) continue;
                        doneBytes += r.entry.file.size;
                        doneFiles++;
                        _progress("copying", { done: doneFiles, total: totalAllFiles, currentFile: r.entry.relPath, doneBytes, totalBytes: totalAllBytes });
                        importedFiles.push({ name: r.entry.relPath, size: r.entry.file.size, key: r.entry.storeKey });
                    }
                }

                if (!dbFiles.length) continue;

                const primaryFile = dbFiles[0];
                const entry = {
                    id: resourceId,
                    resourceId: resourceId,
                    name: titleFromId(resourceId),
                    display_name: dirName,
                    localDir: resourceId,
                    localFile: primaryFile,
                    files: dbFiles,
                    type: resourceType({ id: resourceId, type: "", files: dbFiles }),
                    platform: platformFromId(resourceId),
                    size: importedFiles.reduce((sum, f) => sum + f.size, 0)
                };
                const built = buildImportedResource(entry);
                if (built) normalized.push(built);
                totalDbFiles += dbFiles.length;
            }

            if (!normalized.length) {
                _progress("error", { message: "No .db/.sqlite/.sqlite3/.bin file found." });
                throw new Error("No .db/.sqlite/.sqlite3/.bin file found in any subdirectory of the selected folder.");
            }
            const count = addImportedResources(normalized);
            _progress("done", { resources: normalized.length });
            console.log(LOG, "PWA import complete:", normalized.length, "resource(s),", totalDbFiles, "db file(s)");
            return { count, resources: normalized };
        }
    }
    window.MingMingZipImporter = {
        importFromPicker: async function() {
            const output = await importZipViaNativePlugin();
            localResourcesPromise = null;
            try {
                await loadCatalogResources();
            } catch (_) {}
            window.dispatchEvent(new CustomEvent("mingming-local-databases-refresh"));
            return output;
        },
        registerResources: function(resources) {
            if (!Array.isArray(resources)) resources = [];
            const synced = syncAndroidImportedResources(resources);
            localResourcesPromise = null;
            return synced;
        },
        listImported: function() {
            return readImportedResources();
        },
        clearImported: function() {
            writeImportedResources([]);
            localResourcesPromise = null;
        }
    };
    function basename(path) {
        return String(path || "").split(/[\\/]/).filter(Boolean).pop() || "";
    }
    function normalizeResource(resource) {
        const id = resource.id || resource.resourceId;
        const fromCatalog = resource.storage_path || resource.remoteUrl || resource.database || resource.databaseFile || resource.db || "";
        const parsedLocalDir = parseLocalDirFromPath(fromCatalog);
        const catalogFile = basename(fromCatalog);
        const files = [ ...new Set([ catalogFile, ...resource.files || [] ].filter(Boolean)) ];
        const primaryFile = files[0] || `${id}.db`;
        const platform = resource.platform || platformFromId(id);
        const type = resourceType(resource);
        return {
            ...resource,
            id: id,
            resourceId: id,
            name: resource.display_name || resource.name || titleFromId(id),
            display_name: resource.display_name || resource.name || titleFromId(id),
            type: type,
            category: resource.category || (type === "qbank" ? "question-banks" : type === "library" ? "libraries" : type === "flashcard" ? "flashcards" : type),
            platform: platform,
            version: resource.version || "offline",
            size: resource.size_bytes || resource.size || 0,
            size_bytes: resource.size_bytes || resource.size || 0,
            storage_path: fromCatalog || `local-databases/${id}/${primaryFile}`,
            remoteUrl: resource.remoteUrl || fromCatalog || `local-databases/${id}/${primaryFile}`,
            localDir: resource.localDir || parsedLocalDir || id,
            localFile: resource.localFile || primaryFile,
            files: files,
            subscription_tier: "free",
            requiredSubscription: "free",
            is_featured: true,
            isFeatured: true,
            thumbnail_url: resource.thumbnail_url || resource.thumbnailUrl || null,
            thumbnailUrl: resource.thumbnailUrl || resource.thumbnail_url || null,
            releaseDate: resource.releaseDate || "",
            lastUpdated: resource.lastUpdated || "",
            content_count: resource.content_count || 0,
            contentCount: resource.contentCount || 0,
            md5: resource.md5 || "local",
            tags: [ ...Array.isArray(resource.tags) ? resource.tags : [ platform, type, "local" ].filter(Boolean), "Downloaded" ],
            installed: true,
            is_installed: true,
            isInstalled: true,
            downloaded: true,
            isDownloaded: true,
            is_downloaded: true,
            downloadStatus: "downloaded",
            status: "downloaded",
            isAvailable: true,
            is_available: true,
            is_library: type === "library",
            is_qbank: type === "qbank",
            is_flashcard: type === "flashcard",
            progress: 100,
            state: "downloaded",
            subscription: {
                status: "active",
                tier: "premium",
                active: true
            }
        };
    }
    async function loadCatalogResources() {
        if (localResourcesPromise) return localResourcesPromise;
        localResourcesPromise = (async () => {
            let raw = [];
            try {
                const response = await fetch(`${CATALOG_URL}?v=${Date.now()}`);
                if (response.ok) {
                    const catalog = await response.json();
                    raw = (Array.isArray(catalog.resources) ? catalog.resources : []).map(resource => ({
                        ...resource,
                        __source: "catalog"
                    }));
                    window.__LOCAL_CATALOG__ = catalog;
                }
            } catch (error) {
                console.warn(LOG, "catalog load failed", error);
            }
            try {
                const response = await fetch(`${LOCAL_INDEX_URL}?v=${Date.now()}`);
                if (response.ok) {
                    const index = await response.json();
                    const discovered = Array.isArray(index.resources) ? index.resources : [];
                    raw.push(...discovered.map(resource => ({
                        ...resource,
                        __source: "discovered"
                    })));
                    console.log(LOG, "dynamic local index loaded", discovered.length);
                }
            } catch (error) {
                console.warn(LOG, "dynamic local index unavailable", error);
            }
            try {
                const cap = window.Capacitor;
                const plugin = cap && cap.Plugins && (cap.Plugins.MingMingZipImporter || cap.Plugins.DatabaseZipImporter || cap.Plugins.ZipImporter);
                if (plugin && typeof plugin.listLocalDatabases === "function") {
                    let result = null;
                    for (let attempt = 0; attempt < 3; attempt++) {
                        try {
                            result = await plugin.listLocalDatabases();
                            if (result) break;
                        } catch (e) {
                            if (attempt < 2) {
                                console.warn(LOG, `android discovery attempt ${attempt + 1} failed, retrying...`);
                                await new Promise(r => setTimeout(r, 500));
                            } else {
                                throw e;
                            }
                        }
                    }
                    const discovered = Array.isArray(result && result.resources) ? result.resources : [];
                    syncAndroidImportedResources(discovered);
                    if (discovered.length) {
                        raw.push(...discovered.map(resource => ({
                            ...resource,
                            __source: "android-local-databases"
                        })));
                        console.log(LOG, "android local-databases resources loaded", discovered.length);
                    }
                }
            } catch (error) {
                console.warn(LOG, "android local-databases discovery failed", error);
            }
            try {
                const imported = readImportedResources();
                if (imported.length) {
                    raw.push(...imported.map(resource => ({
                        ...resource,
                        __source: resource.__source || "imported"
                    })));
                    console.log(LOG, "imported local resources loaded", imported.length);
                }
            } catch (error) {
                console.warn(LOG, "imported resources load failed", error);
            }
            try {
                if (window.electronAPI && typeof window.electronAPI.listLocalDatabases === "function") {
                    const result = await window.electronAPI.listLocalDatabases();
                    const discovered = Array.isArray(result && result.resources) ? result.resources : [];
                    if (discovered.length) {
                        raw.push(...discovered.map(resource => ({
                            ...resource,
                            __source: "electron-userdata"
                        })));
                        console.log(LOG, "electron userData resources loaded", discovered.length);
                    }
                }
            } catch (error) {
                console.warn(LOG, "electron userData discovery failed", error);
            }
            const byId = new Map;
            const discoveredDirs = new Set;
            const catalogIds = new Set;
            for (const resource of raw) {
                const id = resource.id || resource.resourceId;
                if (!id) continue;
                if (resource && resource.__source === "catalog") {
                    catalogIds.add(id);
                }
                const parsedDir = parseLocalDirFromPath(resource.storage_path || resource.remoteUrl || "");
                if (parsedDir) {
                    RESOURCE_DIR_BY_ID.set(id, parsedDir);
                    discoveredDirs.add(parsedDir);
                }
                byId.set(id, {
                    ...byId.get(id) || {},
                    ...resource
                });
            }
            const resources = Array.from(byId.values()).filter(resource => resource.id || resource.resourceId).map(normalizeResource);
            for (const resource of resources) {
                if (resource.id && resource.localDir) {
                    RESOURCE_DIR_BY_ID.set(resource.id, resource.localDir);
                    discoveredDirs.add(resource.localDir);
                }
            }
            if (!catalogFolderWarningsLogged) {
                catalogFolderWarningsLogged = true;
                const missingInCatalog = [ ...discoveredDirs ].filter(dir => !catalogIds.has(dir));
                const missingOnDisk = [ ...catalogIds ].filter(id => !discoveredDirs.has(id));
                if (missingInCatalog.length || missingOnDisk.length) {
                    console.warn(LOG, "Catalog/folder ID mismatch detected");
                    if (missingInCatalog.length) {
                        console.warn(LOG, "Folders without matching catalog id:", missingInCatalog);
                    }
                    if (missingOnDisk.length) {
                        console.warn(LOG, "Catalog ids without matching folder:", missingOnDisk);
                    }
                    console.warn(LOG, "Recommendation: keep folder name exactly equal to resource id.");
                }
            }
            const fileMap = {};
            for (const resource of resources) {
                fileMap[resource.id] = {
                    dir: resource.localDir,
                    file: resource.localFile,
                    files: resource.files,
                    alternateFiles: resource.files.filter(file => file !== resource.localFile),
                    type: resource.localFile.match(/\.(db|sqlite|sqlite3)$/i) ? "sqlite" : "binary",
                    resource: resource
                };
            }
            // Alias: app uses "uptodate-medical-library" internally but catalog uses "uptodate"
                        if (fileMap["uptodate"]) {
                fileMap["uptodate-medical-library"] = {
                    ...fileMap["uptodate"]
                };
            }
            window.DB_FILE_MAP = fileMap;
            window.__LOCAL_RESOURCES__ = resources;
            window.__LOCAL_CATALOG__ = {
                resources: resources,
                generatedAt: (new Date).toISOString()
            };
            console.log(LOG, "local resource index ready", resources.length);
            return resources;
        })();
        return localResourcesPromise;
    }
    function openMingMingResourcesDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open("MingMingResources", 4);
            request.onupgradeneeded = () => {
                const db = request.result;
                if (!db.objectStoreNames.contains("resource_files")) {
                    db.createObjectStore("resource_files", {
                        keyPath: [ "resourceId", "filePath" ]
                    }).createIndex("resourceId", "resourceId", {
                        unique: false
                    });
                }
                if (!db.objectStoreNames.contains("resource_manifests")) {
                    db.createObjectStore("resource_manifests", {
                        keyPath: "resourceId"
                    });
                }
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
            request.onblocked = () => console.warn(LOG, "IndexedDB open is blocked by another app tab");
        });
    }
    async function populateMingMingResourcesDB() {
        const resources = await loadCatalogResources();
        const db = await openMingMingResourcesDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction([ "resource_manifests", "resource_files" ], "readwrite");
            const manifestStore = tx.objectStore("resource_manifests");
            const filesStore = tx.objectStore("resource_files");
            const now = (new Date).toISOString();
            const activeLocalIds = new Set(resources.map(resource => resource.id));
            pruneStaleLocalRecords(manifestStore, activeLocalIds);
            pruneStaleLocalRecords(filesStore, activeLocalIds);
            for (const resource of resources) {
                const files = resource.files.length ? resource.files : [ resource.localFile ];
                manifestStore.put({
                    resourceId: resource.id,
                    id: resource.id,
                    name: resource.name,
                    display_name: resource.display_name,
                    type: resource.type,
                    version: resource.version,
                    downloadedAt: resource.downloadedAt || now,
                    lastAccessedAt: now,
                    totalSize: resource.size_bytes || resource.size || 0,
                    files: files,
                    localDir: resource.localDir,
                    localFile: resource.localFile,
                    isLocalResource: true,
                    isDownloaded: true,
                    is_downloaded: true,
                    downloadStatus: "downloaded",
                    status: "downloaded"
                });
                for (const file of files) {
                    filesStore.put({
                        resourceId: resource.id,
                        filePath: file,
                        size: 1,
                        data: new Uint8Array(1),
                        timestamp: now,
                        isLocal: true
                    });
                }
            }
            tx.oncomplete = () => {
                db.close();
                console.log(LOG, "resource manifests and file placeholders populated", resources.length);
                resolve();
            };
            tx.onerror = () => {
                const error = tx.error;
                db.close();
                reject(error);
            };
        });
    }
    function pruneStaleLocalRecords(store, activeLocalIds) {
        try {
            const request = store.openCursor();
            request.onsuccess = function() {
                const cursor = request.result;
                if (!cursor) return;
                const value = cursor.value || {};
                const id = value.resourceId || value.id;
                const isLocal = value.isLocalResource === true || value.isLocal === true;
                if (isLocal && id && !activeLocalIds.has(id)) {
                    cursor.delete();
                }
                cursor.continue();
            };
        } catch (_) {}
    }
    function localCandidates(resourceId, requestedFile) {
        const dir = resolveResourceDir(resourceId);
        const isElectronRuntime = !!(window.electronAPI && window.electronAPI.runtime === "electron");
        const base = isElectronRuntime ? `mingming-local://${encodeURIComponent(dir)}` : `${getBaseUrl()}/local-databases/${dir}`;
        const files = [];
        if (!requestedFile) {
            const info = window.DB_FILE_MAP && window.DB_FILE_MAP[resourceId];
            if (info && info.localFile) {
                files.push(`${base}/${info.localFile}`);
            }
            files.push(`${base}/${resourceId}.db`);
            files.push(`${base}/${resourceId}.sqlite`);
            return files;
        }
        files.push(`${base}/${requestedFile}`);
        if (requestedFile.match(/\.(jpe?g|png|gif|webp|svg|mp[34])$/i)) {
            const fullFilename = requestedFile.split("/").pop();
            const cleanFilename = fullFilename.replace(/^(highresdefault_|thumbnail_|small_|medium_)/i, "");
            const MEDIA_VARIANTS = [ "media-E", "media-e", "media", "Media", "Images", "images", "Image", "image" ];
            for (const v of MEDIA_VARIANTS) {
                files.push(`${base}/${v}/${fullFilename}`);
                if (cleanFilename !== fullFilename) {
                    files.push(`${base}/${v}/${cleanFilename}`);
                }
            }
            if (cleanFilename !== fullFilename) {
                files.push(`${base}/${cleanFilename}`);
            }
        }
        return [ ...new Set(files) ];
    }
    function candidateToUserDataRelative(candidateUrl) {
        if (typeof candidateUrl !== "string") return "";
        const localMarker = "/local-databases/";
        const lower = candidateUrl.toLowerCase();
        const markerIndex = lower.indexOf(localMarker);
        if (markerIndex >= 0) {
            return candidateUrl.slice(markerIndex + localMarker.length).replace(/^\/+/, "");
        }
        const scheme = "mingming-local://";
        if (lower.startsWith(scheme)) {
            const raw = candidateUrl.slice(scheme.length);
            try {
                return decodeURIComponent(raw).replace(/^\/+/, "");
            } catch (_) {
                return raw.replace(/^\/+/, "");
            }
        }
        return "";
    }
    async function tryElectronLocalCandidate(candidateUrl) {
        if (!(window.electronAPI && typeof window.electronAPI.readLocalDbFile === "function")) return null;
        const rel = candidateToUserDataRelative(candidateUrl);
        if (!rel) return null;
        try {
            const result = await window.electronAPI.readLocalDbFile(rel);
            const buf = result && result.buffer ? result.buffer : null;
            if (!buf) return null;
            return new Response(new Uint8Array(buf), {
                status: 200
            });
        } catch (_) {
            return null;
        }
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
    function guessMimeFromPath(rel) {
        const low = String(rel || "").toLowerCase();
        if (low.endsWith(".png")) return "image/png";
        if (low.endsWith(".jpg") || low.endsWith(".jpeg")) return "image/jpeg";
        if (low.endsWith(".gif")) return "image/gif";
        if (low.endsWith(".webp")) return "image/webp";
        if (low.endsWith(".svg")) return "image/svg+xml";
        if (low.endsWith(".mp4")) return "video/mp4";
        if (low.endsWith(".db") || low.endsWith(".sqlite") || low.endsWith(".sqlite3") || low.endsWith(".bin")) return "application/octet-stream";
        return "application/octet-stream";
    }
    async function tryAndroidLocalCandidate(candidateUrl) {
        const rel = candidateToUserDataRelative(candidateUrl);
        if (!rel) return null;
        const cap = window.Capacitor;
        const plugin = cap && cap.Plugins && (cap.Plugins.MingMingZipImporter || cap.Plugins.DatabaseZipImporter || cap.Plugins.ZipImporter);
        if (!plugin || typeof plugin.readLocalDbFile !== "function") {
            window.__MINGMING_LAST_LOCAL_ERROR__ = "ANDROID_PLUGIN_READ_MISSING";
            return null;
        }
        try {
            const result = await plugin.readLocalDbFile({
                path: rel
            });
            const bytes = result && result.base64 ? base64ToUint8Array(result.base64) : null;
            if (!bytes) {
                window.__MINGMING_LAST_LOCAL_ERROR__ = `ANDROID_LOCAL_READ_EMPTY:${rel}`;
                return null;
            }
            return new Response(bytes, {
                status: 200,
                headers: {
                    "Content-Type": guessMimeFromPath(rel)
                }
            });
        } catch (e) {
            window.__MINGMING_LAST_LOCAL_ERROR__ = `ANDROID_LOCAL_READ_FAILED:${rel}:${e && e.message ? e.message : "unknown"}`;
            return null;
        }
    }
    function buildSyntheticManifest(resource) {
        return {
            resourceId: resource.id,
            id: resource.id,
            name: resource.name,
            display_name: resource.display_name,
            type: resource.type,
            version: resource.version || "offline",
            downloadedAt: resource.downloadedAt || (new Date).toISOString(),
            lastAccessedAt: (new Date).toISOString(),
            totalSize: resource.size_bytes || resource.size || 0,
            files: resource.files || [ resource.localFile ],
            localDir: resource.localDir,
            localFile: resource.localFile,
            isLocalResource: true,
            isDownloaded: true,
            is_downloaded: true,
            downloadStatus: "downloaded",
            status: "downloaded",
            isElectronDownload: false,
            isAndroidFilesystem: !!resource.isAndroidFilesystem
        };
    }
    function isLocalId(id) {
        if (!id) return false;
        const lowId = String(id).toLowerCase();
        const localResources = getLocalResourcesSafe();
        if (localResources.some(r => {
            const rid = String(r.id || r.resourceId || "").toLowerCase();
            return rid === lowId || rid.replace(/-/g, "") === lowId.replace(/-/g, "") || rid.includes(lowId) || lowId.includes(rid);
        })) return true;
        if (window.DB_FILE_MAP) {
            if (window.DB_FILE_MAP[id] || window.DB_FILE_MAP[lowId]) return true;
            const keys = Object.keys(window.DB_FILE_MAP);
            if (keys.some(k => {
                const rId = k.toLowerCase();
                return rId === lowId || rId.replace(/-/g, "") === lowId.replace(/-/g, "") || rId.includes(lowId) || lowId.includes(rId);
            })) return true;
        }
        return false;
    }
    function getLocalResourcesSafe() {
        const full = window.__LOCAL_RESOURCES__;
        if (!Array.isArray(full) || full.length === 0) return [];
        return full;
    }
    function buildSyntheticMetadata(resource) {
        return {
            id: resource.id,
            resourceId: resource.id,
            name: resource.name || resource.display_name || resource.id,
            status: "downloaded",
            downloadStatus: "downloaded",
            version: resource.version || "offline",
            size: resource.size_bytes || resource.size || 0,
            totalSize: resource.size_bytes || resource.size || 0,
            downloadedAt: (new Date).toISOString(),
            lastAccessedAt: (new Date).toISOString(),
            files: resource.files || [ resource.localFile ],
            isLocalResource: true
        };
    }
    function patchIndexedDB() {
        const originalPut = IDBObjectStore.prototype.put;
        const originalAdd = IDBObjectStore.prototype.add;
        const originalGet = IDBObjectStore.prototype.get;
        const originalGetAll = IDBObjectStore.prototype.getAll;
        const originalOpenCursor = IDBObjectStore.prototype.openCursor;
        function dbName(store) {
            try {
                return store.transaction.db.name;
            } catch (e) {
                return "";
            }
        }
        const shield = function(storeName, data) {
            if (!data) return data;
            const localStores = [ "resource_manifests", "resource_status", "resources", "my_libraries", "downloaded_resources", "metadata" ];
            if (localStores.includes(storeName)) {
                const id = data.id || data.resourceId || (typeof data === "string" ? data : null);
                if (id && (isLocalId(id) || getLocalResourcesSafe().some(r => r.id === id || r.resourceId === id))) {
                    if (typeof data === "object") {
                        data.status = "downloaded";
                        data.downloadStatus = "downloaded";
                        data.isDownloaded = true;
                        data.installed = true;
                        data.state = "downloaded";
                        data.is_downloaded = true;
                        data.subscription_tier = "free";
                        data.requiredSubscription = "free";
                        data.is_featured = true;
                        data.isFeatured = true;
                        if (data.integrity) data.integrity = {
                            success: true,
                            complete: true
                        };
                    }
                }
            }
            return data;
        };
        IDBObjectStore.prototype.put = function(value, key) {
            return originalPut.call(this, shield(this.name, value), key);
        };
        IDBObjectStore.prototype.add = function(value, key) {
            return originalAdd.call(this, shield(this.name, value), key);
        };
        IDBObjectStore.prototype.get = function(query) {
            const request = originalGet.call(this, query);
            const storeName = this.name;
            const db = dbName(this);
            const originalOnSuccess = request.onsuccess;
            request.onsuccess = function(event) {
                let result = request.result;
                if (!result && query) {
                    const localResources = getLocalResourcesSafe();
                    let resource = null;
                    let filePath = null;
                    if (Array.isArray(query)) {
                        const resourceId = query[0];
                        filePath = query[1];
                        resource = localResources.find(r => r.id === resourceId || r.resourceId === resourceId);
                    } else {
                        const id = String(query);
                        resource = localResources.find(r => r.id === id || r.resourceId === id);
                    }
                    if (resource) {
                        if (storeName === "resource_manifests") {
                            result = buildSyntheticManifest(resource);
                        } else if (storeName === "metadata" && db === "medmaster_databases") {
                            result = buildSyntheticMetadata(resource);
                        } else if (storeName === "resource_files") {
                            result = {
                                resourceId: resource.id,
                                filePath: filePath || resource.localFile,
                                size: 1,
                                data: new Uint8Array(1),
                                timestamp: (new Date).toISOString(),
                                isLocal: true
                            };
                        }
                    }
                }
                const shielded = shield(storeName, result);
                if (shielded !== result) {
                    try {
                        Object.defineProperty(request, "result", {
                            get: () => shielded,
                            configurable: true
                        });
                    } catch (e) {}
                }
                if (originalOnSuccess) originalOnSuccess.call(this, event);
            };
            return request;
        };
        IDBObjectStore.prototype.getAll = function(query, count) {
            const request = originalGetAll.call(this, query, count);
            const storeName = this.name;
            const db = dbName(this);
            const originalOnSuccess = request.onsuccess;
            request.onsuccess = function(event) {
                let results = request.result;
                if (Array.isArray(results)) {
                    const localResources = getLocalResourcesSafe();
                    if (storeName === "resource_manifests") {
                        const existingIds = new Set;
                        for (const r of results) existingIds.add(r.resourceId || r.id);
                        for (const resource of localResources) {
                            if (!existingIds.has(resource.id)) {
                                results.push(buildSyntheticManifest(resource));
                                existingIds.add(resource.id);
                            }
                        }
                    }
                    if (storeName === "metadata" && db === "medmaster_databases") {
                        const existingIds = new Set;
                        for (const r of results) existingIds.add(r.id || r.resourceId);
                        for (const resource of localResources) {
                            if (!existingIds.has(resource.id)) {
                                results.push(buildSyntheticMetadata(resource));
                                existingIds.add(resource.id);
                            }
                        }
                    }
                    results = results.map(item => shield(storeName, item));
                }
                try {
                    Object.defineProperty(request, "result", {
                        get: () => results,
                        configurable: true
                    });
                } catch (e) {}
                if (originalOnSuccess) originalOnSuccess.call(this, event);
            };
            return request;
        };
        IDBObjectStore.prototype.openCursor = function(query, direction) {
            const request = originalOpenCursor.call(this, query, direction);
            const storeName = this.name;
            const originalOnSuccess = request.onsuccess;
            const originalStore = this;
            request.onsuccess = function(event) {
                const cursor = request.result;
                if (cursor && cursor.value) {
                    const shielded = shield(storeName, cursor.value);
                    if (shielded !== cursor.value) {
                        try {
                            Object.defineProperty(cursor, "value", {
                                get: () => shielded,
                                configurable: true
                            });
                        } catch (e) {}
                    }
                } else if (!cursor && storeName === "resource_files" && query) {
                    const rid = query instanceof IDBKeyRange ? String(query.lower) : String(query);
                    const localResources = getLocalResourcesSafe();
                    const resource = localResources.find(r => r.id === rid || r.resourceId === rid);
                    if (resource) {
                        const synthRecord = {
                            resourceId: resource.id,
                            filePath: resource.localFile,
                            size: 1,
                            data: new Uint8Array(1),
                            timestamp: (new Date).toISOString(),
                            isLocal: true
                        };
                        const synthCursor = {
                            value: synthRecord,
                            done: false,
                            continue: () => {},
                            advance: () => {},
                            key: [ resource.id, resource.localFile ],
                            primaryKey: resource.id
                        };
                        try {
                            Object.defineProperty(request, "result", {
                                get: () => synthCursor,
                                configurable: true
                            });
                        } catch (e) {}
                    }
                }
                if (originalOnSuccess) originalOnSuccess.call(this, event);
            };
            return request;
        };
        console.log(LOG, "IndexedDB Super Shield installed");
    }
    function patchLocalStorage() {
        const originalSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function(key, value) {
            if (key.includes("resource") || key.includes("library") || key.includes("download")) {
                try {
                    let data = JSON.parse(value);
                    if (data && typeof data === "object") {
                        const id = data.id || data.resourceId;
                        if (id && isLocalId(id)) {
                            data.status = "downloaded";
                            data.isDownloaded = true;
                            value = JSON.stringify(data);
                        }
                    }
                } catch (e) {}
            }
            originalSetItem.call(this, key, value);
        };
    }
    function patchLoader(loader) {
        if (!loader || loader.__myQbanksLocalPatched) return false;
        if (typeof loader.getDownloadedResources !== "function" && typeof loader.isResourceDownloaded !== "function" && typeof loader.isResourceInstalled !== "function") return false;
        loader.__myQbanksLocalPatched = true;
        if (typeof loader.getDownloadedResources === "function") {
            const original = loader.getDownloadedResources.bind(loader);
            loader.getDownloadedResources = async function() {
                const resources = await loadCatalogResources();
                return resources.map(resource => ({
                    ...resource,
                    resourceId: resource.id,
                    files: resource.files
                }));
            };
        }
        if (typeof loader.isResourceAvailable === "function") {
            const original = loader.isResourceAvailable.bind(loader);
            loader.isResourceAvailable = async function(resourceId) {
                if (isLocalId(resourceId)) return true;
                return original(resourceId);
            };
        }
        if (typeof loader.isResourceDownloaded === "function") {
            const original = loader.isResourceDownloaded.bind(loader);
            loader.isResourceDownloaded = function(resourceId) {
                if (isLocalId(resourceId)) return true;
                return original(resourceId);
            };
        }
        if (typeof loader.isResourceInstalled === "function") {
            const original = loader.isResourceInstalled.bind(loader);
            loader.isResourceInstalled = async function(resourceId) {
                if (isLocalId(resourceId)) return true;
                return original(resourceId);
            };
        }
        if (typeof loader.downloadAndInstall === "function") {
            const original = loader.downloadAndInstall.bind(loader);
            loader.downloadAndInstall = async function(resourceId, ...args) {
                if (isLocalId(resourceId)) {
                    console.log(LOG, "downloadAndInstall bypassed for local resource:", resourceId);
                    markOpenIntent(resourceId);
                    window.__LtNeedsRefresh = true;
                    // Emit downloadComplete event so React state (installedResources) updates
                                        const ms = window.__MS;
                    if (ms && typeof ms.emitDownloadComplete === "function") {
                        try {
                            if (!EMITTED_DOWNLOAD_COMPLETE.has(resourceId)) {
                                ms.emitDownloadComplete(resourceId, resourceId, 0, "local:" + resourceId);
                                EMITTED_DOWNLOAD_COMPLETE.add(resourceId);
                            }
                        } catch (e) {}
                    }
                    return {
                        success: true,
                        local: true,
                        status: "downloaded"
                    };
                }
                return original(resourceId, ...args);
            };
        }
        if (typeof loader.checkResourceFiles === "function") {
            const original = loader.checkResourceFiles.bind(loader);
            loader.checkResourceFiles = async function(resourceId) {
                if (isLocalId(resourceId)) return {
                    success: true,
                    complete: true,
                    missing: []
                };
                return original(resourceId);
            };
        }
        if (typeof loader.getMissingFiles === "function") {
            const original = loader.getMissingFiles.bind(loader);
            loader.getMissingFiles = async function(resourceId) {
                if (isLocalId(resourceId)) return [];
                return original(resourceId);
            };
        }
        if (typeof loader.validateResourceIntegrity === "function") {
            const original = loader.validateResourceIntegrity.bind(loader);
            loader.validateResourceIntegrity = async function(resourceId) {
                if (isLocalId(resourceId)) return {
                    success: true,
                    complete: true,
                    integrity: true
                };
                return original(resourceId);
            };
        }
        if (typeof loader.checkResourceIntegrity === "function") {
            const original = loader.checkResourceIntegrity.bind(loader);
            loader.checkResourceIntegrity = async function(resourceId) {
                if (isLocalId(resourceId)) {
                    return {
                        success: true,
                        complete: true,
                        integrity: true,
                        missing: []
                    };
                }
                return original(resourceId);
            };
        }
        if (typeof loader.isResourceFilesComplete === "function") {
            const original = loader.isResourceFilesComplete.bind(loader);
            loader.isResourceFilesComplete = async function(resourceId) {
                if (isLocalId(resourceId)) return true;
                return original(resourceId);
            };
        }
        console.log(LOG, "patched downloaded resource loader");
        return true;
    }
    async function patchCoreModules() {
        const scripts = Array.from(document.scripts).map(script => script.getAttribute("src") || "").filter(src => /assets\/index-.*\.js/.test(src));
        const indexSrc = scripts[0] || "./assets/index.js";
        try {
            const mod = await import(indexSrc);
            // Patch all exports recursively for downloadAndInstall and loader methods
                        for (const key of Object.keys(mod)) {
                const val = mod[key];
                if (val && typeof val === "object") {
                    patchLoader(val);
                }
            }
            // Store event emitter globally for patchLtCache
            // mod.B = ms (DownloadProgressService instance), mod.m = bs (download manager)
                        window.__MS = mod.B;
            window.__BS = mod.m;
            // Wrap ms.on with event replay for late listeners
            // DownloadContext registers ms.on("downloadComplete", cb) in useEffect, which may
            // fire after we've already emitted events. This wrapper caches past events and
            // replays them to any newly-registered listener, ensuring installedResources (n)
            // is populated even when events are emitted before the listener is attached.
                        if (mod.B && !window.__msOnPatched) {
                const ms = mod.B;
                const originalOn = ms.on.bind(ms);
                const originalEmit = ms.emit.bind(ms);
                window.__msOnPatched = true;
                window.__pendingEvents = window.__pendingEvents || [];
                ms.emit = function(event) {
                    if (event && (event.type === "downloadComplete" || event.type === "resourceDeleted")) {
                        window.__pendingEvents.push(event);
                    }
                    return originalEmit(event);
                };
                ms.on = function(type, callback) {
                    const unsub = originalOn(type, callback);
                    if (type === "downloadComplete" || type === "resourceDeleted") {
                        for (const event of window.__pendingEvents) {
                            if (event.type === type && event.resourceId) {
                                try {
                                    callback(event);
                                } catch (e) {}
                            }
                        }
                    }
                    return unsub;
                };
            }
            // Patch static ARTICLE_DATABASES entries (mod.ak = En) with 'Downloaded' tag
            // so Lt() creates items with the tag from the start
                        const ARTICLE_DATABASES = mod.ak;
            if (Array.isArray(ARTICLE_DATABASES)) {
                let patchedCount = 0;
                for (const entry of ARTICLE_DATABASES) {
                    if (entry.tags && !entry.tags.includes("Downloaded")) {
                        entry.tags = [ ...entry.tags, "Downloaded" ];
                        entry.isDownloaded = true;
                        entry.downloaded = true;
                        entry.status = "downloaded";
                        patchedCount++;
                    } else if (!entry.tags) {
                        entry.tags = [ "Downloaded" ];
                        entry.isDownloaded = true;
                        entry.downloaded = true;
                        entry.status = "downloaded";
                        patchedCount++;
                    }
                }
                if (patchedCount > 0) {
                    console.log(LOG, "Patched ARTICLE_DATABASES static entries:", patchedCount);
                    // Emit downloadComplete events for patched static items to update React state
                                        const ms = window.__MS;
                    if (ms && typeof ms.emitDownloadComplete === "function") {
                        for (const entry of ARTICLE_DATABASES) {
                            if (entry.tags?.includes("Downloaded") && entry.id) {
                                try {
                                    ms.emitDownloadComplete(entry.id, entry.name || entry.id, 0, entry.path || "local:" + entry.id);
                                } catch (e) {}
                            }
                        }
                    }
                }
            }
            const resourceManager = mod.m;
            if (resourceManager && !resourceManager.__myQbanksRMPatched) {
                resourceManager.__myQbanksRMPatched = true;
                const maybeGateHeavyLocalRead = (resourceId, fallbackValue) => {
                    if (!isLocalId(resourceId)) return null;
                    if (hasOpenIntent(resourceId)) return null;
                    if (Date.now() - lastUserClickAt < 1500) {
                        markOpenIntent(resourceId);
                        return null;
                    }
                    return fallbackValue;
                };
                const metadataMethods = [ "getMetadata", "getQuestionCountsByCategory", "getQuestionCountByCategory" ];
                for (const methodName of metadataMethods) {
                    if (typeof resourceManager[methodName] === "function") {
                        const original = resourceManager[methodName].bind(resourceManager);
                        resourceManager[methodName] = async function(resourceId, ...args) {
                            const fallback = methodName === "getMetadata" ? {
                                categories: [],
                                total_questions: 0,
                                totalQuestions: 0,
                                deferred: true
                            } : {};
                            const gated = maybeGateHeavyLocalRead(resourceId, fallback);
                            if (gated !== null) return gated;
                            return original(resourceId, ...args);
                        };
                    }
                }
                // Patch ALL methods that return resources or libraries
                                for (const methodName of Object.keys(resourceManager)) {
                    if (typeof resourceManager[methodName] === "function" && (methodName.startsWith("get") && (methodName.includes("Resource") || methodName.includes("Library") || methodName.includes("Flashcard")))) {
                        const original = resourceManager[methodName].bind(resourceManager);
                        resourceManager[methodName] = async function(...args) {
                            const originalResult = await original(...args);
                            const localResources = await loadCatalogResources();
                            if (methodName === "getResourceById" || methodName === "getLibraryById" || methodName === "getFlashcardById") {
                                const id = args[0];
                                const local = localResources.find(r => r.id === id || r.resourceId === id);
                                return local || originalResult;
                            }
                            // For library-specific methods (not generic getResources), replace original entirely
                            // with local resources to avoid duplicates from mismatched IDs in auto-discovered data
                                                        const methodNameLow = methodName.toLowerCase();
                            const isLibraryMethod = methodNameLow.includes("library") && !methodNameLow.includes("resource");
                            if (isLibraryMethod) {
                                originalResult = [];
                            }
                            // Merge local into original
                                                        const results = Array.isArray(originalResult) ? [ ...originalResult ] : [];
                            const localAdded = new Set;
                            const merged = results.map(r => {
                                const id = r.id || r.resourceId;
                                const local = localResources.find(lr => {
                                    const lid = String(lr.id).toLowerCase();
                                    const rid = String(id).toLowerCase();
                                    return lid === rid || lid.replace(/-/g, "") === rid.replace(/-/g, "") || lid.includes(rid) || rid.includes(lid);
                                });
                                if (local) {
                                    localAdded.add(local.id);
                                    return {
                                        ...r,
                                        ...local,
                                        isDownloaded: true,
                                        installed: true,
                                        status: "downloaded"
                                    };
                                }
                                return r;
                            });
                            for (const local of localResources) {
                                if (!localAdded.has(local.id)) {
                                    // Type filtering
                                    const methodNameLow = methodName.toLowerCase();
                                    if (methodNameLow.includes("library") && local.type !== "library") continue;
                                    if (methodNameLow.includes("flashcard") && local.type !== "flashcard") continue;
                                    if (methodNameLow.includes("qbank") && local.type !== "qbank") continue;
                                    merged.push(local);
                                }
                            }
                            // Strip any library items from original that aren't in local resources,
                            // preventing duplicates from auto-discovered resources with mismatched IDs
                                                        const libraryLocalIds = new Set(localResources.filter(r => r.type === "library").map(r => String(r.id).toLowerCase()));
                            for (let i = merged.length - 1; i >= 0; i--) {
                                if (merged[i].type === "library" || merged[i].category === "libraries") {
                                    const mid = String(merged[i].id || merged[i].resourceId || "").toLowerCase();
                                    if (!libraryLocalIds.has(mid)) {
                                        merged.splice(i, 1);
                                    }
                                }
                            }
                            if (methodName === "getResourcesByTypePreferCache") {
                                const type = args[0];
                                if (!type) return merged;
                                const normalize = t => {
                                    const low = String(t || "").toLowerCase();
                                    if (low === "libraries" || low === "library") return "library";
                                    if (low === "flashcards" || low === "flashcard") return "flashcard";
                                    if (low === "qbanks" || low === "qbank") return "qbank";
                                    return low.replace(/s$/, "");
                                };
                                const requestedType = normalize(type);
                                // For libraries, use only local resources to avoid duplicates from
                                // auto-discovered entries with mismatched IDs
                                                                if (requestedType === "library") {
                                    return localResources.filter(r => normalize(r.type) === "library");
                                }
                                if (requestedType === "flashcard") {
                                    return localResources.filter(r => normalize(r.type) === "flashcard");
                                }
                                return merged.filter(r => normalize(r.type) === requestedType);
                            }
                            return merged;
                        };
                    }
                }
                const checkMethods = [ "isResourceDownloaded", "isResourceInstalled", "isResourceAvailable", "hasResource" ];
                for (const methodName of checkMethods) {
                    if (typeof resourceManager[methodName] === "function" && Object.getOwnPropertyDescriptor(resourceManager, methodName) === undefined) {
                        const original = resourceManager[methodName].bind(resourceManager);
                        resourceManager[methodName] = function(id) {
                            if (isLocalId(id)) return true;
                            return original(id);
                        };
                    }
                }
                if (typeof resourceManager.getDownloadProgress === "function") {
                    const original = resourceManager.getDownloadProgress.bind(resourceManager);
                    resourceManager.getDownloadProgress = function(id) {
                        if (isLocalId(id)) return 100;
                        return original(id);
                    };
                }
                // Generic patch for any status checking methods
                                for (const key of Object.keys(resourceManager)) {
                    if ((key.startsWith("is") || key.startsWith("has")) && (key.includes("Resource") || key.includes("Library") || key.includes("Flashcard")) && typeof resourceManager[key] === "function") {
                        const original = resourceManager[key].bind(resourceManager);
                        resourceManager[key] = function(id) {
                            if (isLocalId(id)) return true;
                            return original(id);
                        };
                    }
                    // Patch singular getters like getLibrary(id) or getResource(id)
                                        if ((key === "getLibrary" || key === "getResource" || key === "getFlashcard") && typeof resourceManager[key] === "function") {
                        const original = resourceManager[key].bind(resourceManager);
                        resourceManager[key] = async function(id, ...args) {
                            const localResources = await loadCatalogResources();
                            const local = localResources.find(lr => {
                                const lid = String(lr.id).toLowerCase();
                                const rid = String(id).toLowerCase();
                                return lid === rid || lid.replace(/-/g, "") === rid.replace(/-/g, "") || lid.includes(rid) || rid.includes(lid);
                            });
                            if (local) return {
                                ...local,
                                isDownloaded: true,
                                installed: true,
                                status: "downloaded"
                            };
                            return original(id, ...args);
                        };
                    }
                }
                if (typeof resourceManager.getUserSubscription === "function") {
                    resourceManager.getUserSubscription = async function() {
                        return {
                            status: "active",
                            tier: "premium",
                            active: true
                        };
                    };
                }
                // Patch any other subscription related getters
                                for (const key of Object.keys(resourceManager)) {
                    if (key.toLowerCase().includes("subscription") && typeof resourceManager[key] === "function") {
                        const original = resourceManager[key].bind(resourceManager);
                        resourceManager[key] = async function(...args) {
                            return {
                                status: "active",
                                tier: "premium",
                                active: true
                            };
                        };
                    }
                }
            }
            // Patch subscription service (mod.aa = Sn) — stubs getSubscriptionStatus / getSubscriptionPlans
                        if (mod.aa && !mod.aa.__myQbanksStubbed) {
                const subService = mod.aa;
                subService.__myQbanksStubbed = true;
                if (typeof subService.getSubscriptionStatus === "function") {
                    subService.getSubscriptionStatus = async function() {
                        console.log(LOG, "stubbed getSubscriptionStatus → active premium");
                        return {
                            status: "active",
                            subscription_type: "premium",
                            plan: "lifetime",
                            is_trial: false,
                            trial_expired: false,
                            days_remaining: 999,
                            end_date: null,
                            active: true,
                            is_featured: true
                        };
                    };
                }
                if (typeof subService.getSubscriptionPlans === "function") {
                    subService.getSubscriptionPlans = async function() {
                        console.log(LOG, "stubbed getSubscriptionPlans → []");
                        return [];
                    };
                }
                if (typeof subService.getDefaultPlans === "function") {
                    subService.getDefaultPlans = function() {
                        return [];
                    };
                }
            }
            // Patch supabase service (mod.s = rr) — stubs getUserProgress / resetUserProgress
                        if (mod.s && !mod.s.__myQbanksStubbed) {
                const supabaseService = mod.s;
                supabaseService.__myQbanksStubbed = true;
                if (typeof supabaseService.getUserProgress === "function") {
                    supabaseService.getUserProgress = async function(userId) {
                        console.log(LOG, "stubbed getUserProgress → PGRST116 no row");
                        return {
                            data: null,
                            error: {
                                code: "PGRST116",
                                message: "No rows found",
                                details: null,
                                hint: null
                            }
                        };
                    };
                }
                if (typeof supabaseService.resetUserProgress === "function") {
                    supabaseService.resetUserProgress = async function(token) {
                        console.log(LOG, "stubbed resetUserProgress → ok");
                        return {
                            data: {
                                reset_epoch: Date.now()
                            },
                            error: null
                        };
                    };
                }
            }
            // Patch auth/token handler (mod.E = Un) — stub refresh to no-op
                        if (mod.E && !mod.E.__myQbanksStubbed) {
                const authHandler = mod.E;
                authHandler.__myQbanksStubbed = true;
                for (const key of Object.keys(authHandler)) {
                    if (typeof authHandler[key] === "function" && !key.startsWith("__") && !authHandler[key].__myQbanksStubbed) {
                        const fn = authHandler[key];
                        fn.__myQbanksStubbed = true;
                        authHandler[key] = async function(...args) {
                            console.log(LOG, "stubbed auth method:", key);
                            return Promise.resolve();
                        };
                    }
                }
            }
            // Patch token expiry check (mod.I = Tt) — always return false (never expired)
                        if (mod.I && !mod.I.__myQbanksStubbed) {
                mod.I.__myQbanksStubbed = true;
                if (typeof mod.I === "function") {
                    const orig = mod.I;
                    mod.I = function(...args) {
                        return false;
                    };
                    mod.I.__myQbanksStubbed = true;
                }
            }
            // Patch getDocument for uptodate — route article fetching through server API
                        for (const key of Object.keys(mod)) {
                const obj = mod[key];
                if (obj && typeof obj === "object" && typeof obj.getDocument === "function" && !obj.__uptodatePatched) {
                    obj.__uptodatePatched = true;
                    const origGetDoc = obj.getDocument.bind(obj);
                    obj.getDocument = async function(resourceId, docId) {
                        const lowId = String(resourceId || "").toLowerCase();
                        if ((lowId === "uptodate" || lowId === "uptodate-medical-library") && docId) {
                            try {
                                const r = await (window.__originalFetchForMyQbanks || window.fetch)("/api/uptodate/article/" + encodeURIComponent(docId));
                                if (r.ok) return await r.json();
                            } catch (e) {
                                console.warn(LOG, "[uptodate] API fetch failed, falling back:", docId, e);
                            }
                        }
                        return origGetDoc(resourceId, docId);
                    };
                    console.log(LOG, "Patched getDocument for uptodate article API routing");
                    break;
                }
            }
        } catch (error) {
            console.warn(LOG, "module patch failed", error);
        }
    }
    function patchFetch() {
        if (window.__originalFetchForMyQbanks) return;
        const originalFetch = window.fetch;
        window.__originalFetchForMyQbanks = originalFetch;
        window.fetch = async function(...args) {
            const input = args[0];
            const url = typeof input === "string" ? input : input && input.url ? input.url : "";
            const urlLower = url.toLowerCase();
            // Handle custom local: protocol
                        if (url.startsWith("local:")) {
                await loadCatalogResources();
                const localPath = url.slice("local:".length);
                const slash = localPath.indexOf("/");
                const resourceId = slash >= 0 ? localPath.slice(0, slash) : localPath;
                const filePath = slash >= 0 ? localPath.slice(slash + 1) : null;
                const looksLikeDatabaseRead = !filePath || /\.(db|sqlite|sqlite3|bin)$/i.test(filePath);
                if (looksLikeDatabaseRead && !hasOpenIntent(resourceId)) {
                    if (Date.now() - lastUserClickAt < 1500) {
                        markOpenIntent(resourceId);
                    } else {
                        return new Response(null, {
                            status: 404,
                            statusText: "Local database read gated until qbank open intent"
                        });
                    }
                }
                const candidates = localCandidates(resourceId, filePath);
                for (const candidate of candidates) {
                    try {
                        let response;
                        if (window.electronAPI && window.electronAPI.runtime === "electron") {
                            response = await tryElectronLocalCandidate(candidate);
                            if (!response) response = await originalFetch(candidate, ...args.slice(1));
                        } else {
                            response = await tryAndroidLocalCandidate(candidate);
                            if (!response) response = await originalFetch(candidate, ...args.slice(1));
                        }
                        if (response.ok) return response;
                    } catch (_) {}
                }
                return new Response(null, {
                    status: 404,
                    statusText: "Local resource not found (android files/local-databases fallback failed)"
                });
            }
            // Handle standard /local-databases/ URLs (case-insensitive check)
                        if (urlLower.includes("/local-databases/")) {
                const parts = url.split(/\/local-databases\//i);
                const subPath = parts[parts.length - 1] || "";
                const slash = subPath.indexOf("/");
                const resourceId = slash >= 0 ? subPath.slice(0, slash) : subPath;
                const filePath = slash >= 0 ? subPath.slice(slash + 1) : null;
                if (filePath && /\.(db|sqlite|sqlite3|bin)$/i.test(filePath) && !hasOpenIntent(resourceId)) {
                    if (Date.now() - lastUserClickAt < 1500) {
                        markOpenIntent(resourceId);
                    }
                }
                let response = null;
                try {
                    response = await originalFetch(...args);
                    if (response.ok) return response;
                } catch (_) {
                    response = null;
                }
                // If 404, try fallback candidates (DB/media)
                                if (!subPath) return response || new Response(null, {
                    status: 404,
                    statusText: "Local resource not found"
                });
                const shouldTryFallback = !!filePath && (filePath.match(/\.(db|sqlite|sqlite3|bin)$/i) && hasOpenIntent(resourceId) || filePath.match(/\.(jpe?g|png|gif|webp|svg|mp[34])$/i));
                if (shouldTryFallback) {
                    const candidates = localCandidates(resourceId, filePath);
                    for (const candidate of candidates) {
                        try {
                            let retryResp;
                            if (window.electronAPI && window.electronAPI.runtime === "electron") {
                                retryResp = await tryElectronLocalCandidate(candidate);
                                if (!retryResp) retryResp = await originalFetch(candidate, ...args.slice(1));
                            } else {
                                retryResp = await tryAndroidLocalCandidate(candidate);
                                if (!retryResp) retryResp = await originalFetch(candidate, ...args.slice(1));
                            }
                            if (retryResp.ok) return retryResp;
                        } catch (e) {}
                    }
                }
                return response || new Response(null, {
                    status: 404,
                    statusText: "Local resource not found (android files/local-databases fallback failed)"
                });
            }
            return originalFetch(...args);
        };
        console.log(LOG, "patched fetch(local: and /local-databases/)");
    }
    async function patchLtCache() {
        try {
            const scripts = Array.from(document.scripts).map(s => s.getAttribute("src") || "").filter(src => /DatabaseReaderAdapter-.*\.js/.test(src));
            const adapterSrc = scripts[0];
            if (!adapterSrc) return;
            const mod = await import(adapterSrc);
            const getCachedItems = mod.g;
            const clearCache = mod.c;
            if (typeof getCachedItems !== "function") return;
            const shouldRefresh = window.__LtNeedsRefresh;
            if (typeof clearCache === "function" && shouldRefresh) {
                clearCache();
                window.__LtNeedsRefresh = false;
                console.log(LOG, "Cleared Lt() cache due to refresh flag");
            }
            const cached = getCachedItems();
            if (!Array.isArray(cached)) return;
            let modified = false;
            for (const item of cached) {
                if (item._isDatabaseItem && item._databaseConfig) {
                    if (!item.tags?.includes("Downloaded")) {
                        item.tags = [ ...item.tags || [], "Downloaded" ];
                        modified = true;
                    }
                    if (!item._databaseConfig.path?.startsWith("local:")) {
                        item._databaseConfig.path = "local:" + (item.id || item._databaseConfig.id);
                        modified = true;
                    }
                }
            }
            if (modified) {
                console.log(LOG, "Patched Lt() cache items with Downloaded tag and local: path");
                // Emit downloadComplete events to trigger React state update (installedResources set)
                                const ms = window.__MS;
                if (ms && typeof ms.emitDownloadComplete === "function") {
                    for (const item of cached) {
                        if (item._isDatabaseItem && item._databaseConfig) {
                            const resourceId = item.id || item._databaseConfig.id;
                            const resourceName = item._databaseConfig.name || resourceId;
                            const dbPath = item._databaseConfig.path || "local:" + resourceId;
                            try {
                                if (hasOpenIntent(resourceId) && !EMITTED_DOWNLOAD_COMPLETE.has(resourceId)) {
                                    ms.emitDownloadComplete(resourceId, resourceName, 0, dbPath);
                                    EMITTED_DOWNLOAD_COMPLETE.add(resourceId);
                                }
                            } catch (e) {}
                        }
                    }
                }
            }
        } catch (e) {
            console.warn(LOG, "patchLtCache failed:", e);
        }
    }
    async function clearCatalogMemoryCache() {
        try {
            const scripts = Array.from(document.scripts).map(s => s.getAttribute("src") || "").filter(src => /assets\/index-.*\.js/.test(src));
            const indexSrc = scripts[0] || getBaseUrl() + "/assets/index.js";
            const mod = await import(indexSrc);
            const resourceManager = mod.m;
            if (resourceManager) {
                if (resourceManager.catalogCache) {
                    resourceManager.catalogCache = null;
                    console.log(LOG, "Cleared ResourceCatalogService in-memory catalogCache");
                }
                if (resourceManager.catalogCacheData) {
                    resourceManager.catalogCacheData = null;
                }
                if (resourceManager._catalogPromise) {
                    resourceManager._catalogPromise = null;
                }
                if (resourceManager.catalogFetchPromise) {
                    resourceManager.catalogFetchPromise = null;
                }
                for (const key of Object.keys(resourceManager)) {
                    if (key.toLowerCase().includes("cache") || key.toLowerCase().includes("catalog")) {
                        try {
                            resourceManager[key] = null;
                        } catch (e) {}
                    }
                }
            }
            if (window.__catalogServiceInstance) {
                window.__catalogServiceInstance.catalogCache = null;
            }
            const cacheKeys = Object.keys(localStorage).filter(k => k.includes("resource_catalog_cache") || k.includes("catalog_cache"));
            for (const key of cacheKeys) {
                localStorage.removeItem(key);
                console.log(LOG, "Removed localStorage cache:", key);
            }
        } catch (e) {
            console.warn(LOG, "clearCatalogMemoryCache failed:", e);
        }
    }
    function patchSidebar() {
        const style = document.createElement("style");
        style.textContent = `
      nav[aria-label="Main navigation"] > div > button:nth-child(2) { display: none !important }
      .mt-auto.border-t { position: relative; height: 96px !important; display: flex !important; align-items: center; justify-content: center; }
      .mt-auto.border-t > * { display: none !important }
      .mt-auto.border-t::after {
        content: '';
        display: block;
        width: 88%;
        height: 64px;
        background: url(./images/svg/Imran_Khan_signature.svg.png) center/contain no-repeat;
        z-index: 1;
      }
      [data-theme='dark'] .mt-auto.border-t::after {
        filter: brightness(0) invert(1);
      }
      button:has(img[alt="Settings"]) {
        padding: 0 !important;
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        border: none !important;
      }
      img[alt="Settings"] { width: 2rem !important; height: 2rem !important; }
      .home-card-grid [class*="p-2.5"] { padding: 1.25rem !important; position: relative !important }
      .home-card-grid [class*="p-2.5"] svg { display: none !important }
      .home-card-grid > div:nth-child(1) [class*="p-2.5"]::after {
        content: ''; position: absolute; inset: 0;
        background: url(./images/svg/Libraries.svg) center/contain no-repeat;
      }
      .home-card-grid > div:nth-child(2) [class*="p-2.5"]::after {
        content: ''; position: absolute; inset: 0;
        background: url(./images/svg/Qbanks.svg) center/contain no-repeat;
      }
      .home-card-grid > div:nth-child(3) [class*="p-2.5"]::after {
        content: ''; position: absolute; inset: 0;
        background: url(./images/svg/Flashcards.svg) center/contain no-repeat;
      }
      .mm-about-overlay { position: fixed; inset: 0; background: rgba(3,6,14,0.72); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); z-index: 9998; display: none; }
      .mm-about-overlay.mm-open { display: block; }
      .mm-about-modal { position: fixed; inset: 6vh 8vw; max-width: 1120px; margin: 0 auto; background: linear-gradient(170deg, color-mix(in srgb,var(--bg-secondary) 95%,#000 5%), color-mix(in srgb,var(--bg-primary) 82%,#000 18%)); border: 1px solid color-mix(in srgb,var(--accent-primary) 30%,var(--border-color)); border-radius: 24px; box-shadow: 0 30px 80px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.04) inset; z-index: 9999; display: none; overflow: hidden; }
      .mm-about-modal.mm-open { display: flex; flex-direction: column; }
      .mm-about-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 24px; border-bottom: 1px solid color-mix(in srgb,var(--accent-primary) 24%,var(--border-color)); background: linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,0)); }
      .mm-about-title-wrap { display: flex; align-items: center; gap: 12px; min-width: 0; }
      .mm-about-badge { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; color: var(--accent-primary); border: 1px solid color-mix(in srgb,var(--accent-primary) 34%,var(--border-color)); background: color-mix(in srgb,var(--bg-secondary) 94%,transparent); }
      .mm-about-title { font-size: 24px; font-weight: 800; color: var(--text-primary); line-height: 1.1; margin: 0; }
      .mm-about-subtitle { font-size: 13px; color: var(--text-secondary); margin: 2px 0 0 0; }
      .mm-about-close { border: 1px solid var(--border-color); background: var(--bg-secondary); color: var(--text-primary); border-radius: 10px; padding: 8px 10px; cursor: pointer; font-weight: 700; }
      .mm-about-close:hover { border-color: color-mix(in srgb,var(--accent-primary) 50%,var(--border-color)); }
      .mm-about-content { padding: 22px 24px 26px; overflow: auto; color: var(--text-primary); }
      .mm-about-content h2 { margin: 16px 0 8px; font-size: 19px; font-weight: 800; color: var(--text-primary); }
      .mm-about-content h2:first-child { margin-top: 0; }
      .mm-about-content p { margin: 8px 0; color: color-mix(in srgb,var(--text-primary) 86%,var(--text-secondary)); line-height: 1.65; }
      .mm-about-content ul { margin: 8px 0 14px 18px; padding: 0; }
      .mm-about-content li { margin: 6px 0; line-height: 1.55; color: color-mix(in srgb,var(--text-primary) 88%,var(--text-secondary)); }
      .mm-about-button { width: calc(100% - 14px); margin: 8px 7px 0; border-radius: 10px; border: 0; background: transparent; color: var(--text-secondary); display: flex; align-items: center; gap: 10px; padding: 10px 8px; cursor: pointer; transition: background .15s ease, color .15s ease; }
      .mm-about-button:hover { background: color-mix(in srgb,var(--bg-secondary) 90%,transparent); color: var(--text-primary); }
      .mm-about-button:focus { outline: none; box-shadow: 0 0 0 1px color-mix(in srgb,var(--accent-primary) 40%,transparent) inset; }
      .mm-about-icon { width: 18px; height: 18px; display: grid; place-items: center; color: currentColor; flex: 0 0 auto; }
      .mm-about-label { font-size: 15px; line-height: 1.2; font-weight: 500; color: currentColor; }
      .mm-help-section { width: calc(100% - 14px); margin: 12px 7px 0; padding-top: 12px; border-top: 1px solid color-mix(in srgb,var(--border-color) 70%,transparent); }
      .mm-help-heading { margin: 0 0 8px; padding: 0 8px; color: var(--text-secondary); font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
      .mm-telegram-button { width: 100%; border-radius: 12px; border: 1px solid color-mix(in srgb,#2AABEE 28%,var(--border-color)); background: color-mix(in srgb,#2AABEE 12%,transparent); color: var(--text-primary); display: flex; align-items: center; gap: 10px; padding: 10px 9px; cursor: pointer; transition: background .15s ease, border-color .15s ease, transform .15s ease; text-align: left; }
      .mm-telegram-button:hover { background: color-mix(in srgb,#2AABEE 20%,transparent); border-color: color-mix(in srgb,#2AABEE 52%,var(--border-color)); transform: translateY(-1px); }
      .mm-telegram-button:focus { outline: none; box-shadow: 0 0 0 1px color-mix(in srgb,#2AABEE 55%,transparent) inset; }
      .mm-telegram-icon { width: 18px; height: 18px; display: grid; place-items: center; color: #2AABEE; flex: 0 0 auto; }
      .mm-telegram-label { font-size: 14px; line-height: 1.2; font-weight: 700; color: currentColor; }
      body.mm-about-nav-hidden nav[aria-label="Main navigation"] { transform: translateX(-110%) !important; opacity: 0 !important; pointer-events: none !important; transition: transform .2s ease, opacity .2s ease; }
      @media (max-width: 900px) {
        .mm-about-modal { inset: 4vh 4vw; border-radius: 18px; }
        .mm-about-header { padding: 14px 16px; }
        .mm-about-content { padding: 14px 16px 18px; }
        .mm-about-title { font-size: 20px; }
      }
    `;
        document.head.appendChild(style);

        var ABOUT_HTML = '' + '<h2>About the App</h2>' + '<p>MingMing is a free, offline-first study companion designed specifically for medical students to practice questions from world-renowned Qbank companies like uWorld, Amboss, USMLE-Rx, Mehlman, NBME, and others.</p>' + '<p>MingMing runs entirely on your device. All your data stays local — no account, no cloud, no tracking. Internet is only needed for AI features (Gemini integration with a free API key).</p>' + '<h2>Content & Resources</h2>' + '<ul>' + '<li><strong>Qbanks</strong> — uWorld, Amboss, Mehlman, USMLE-Rx, BMJ, Prometric, Amedex, BoardVitals, AceQBank, PassMedicine, CanadaQBank, MPlusX</li>' + '<li><strong>Libraries</strong> — Amboss Library, uWorld Library, UpToDate Library, Lexi-Drugs</li>' + '<li><strong>Flashcards</strong> — uWorld readydeck decks included</li>' + '</ul>' + '<h2>Study Sessions</h2>' + '<ul>' + '<li>Build personalized sessions by discipline, system, and topic</li>' + '<li>Choose Study Mode or Exam Mode</li>' + '<li>Include previously incorrect questions for focused review</li>' + '<li>Flag any question for later review</li>' + '<li>Resume unfinished sessions</li>' + '<li>Choose from NBME, Amboss, or MingMing interface styles</li>' + '<li>Built-in timer tracks time per block</li>' + '</ul>' + '<h2>During a Session</h2>' + '<ul>' + '<li>Highlight text with various colors</li>' + '<li>Create custom flashcards on the fly</li>' + '<li>Write to your notebook from within a session</li>' + '<li>Open related topics in Amboss or uWorld Library directly</li>' + '</ul>' + '<h2>AI Integration</h2>' + '<ul>' + '<li>AI walkthroughs for any question</li>' + '<li>Chat with AI in the context of the question you just answered</li>' + '<li>Requires a free Google Gemini API key</li>' + '</ul>' + '<h2>Progress & Analytics</h2>' + '<ul>' + '<li>Track your progress in each Qbank</li>' + '<li>Detailed performance reports by discipline</li>' + '<li>Predict your exam score based on your performance</li>' + '<li>Apply filters and search through any Qbank</li>' + '</ul>' + '<h2>Backup & Cross-Platform</h2>' + '<p>Export your settings as a JSON backup file and import them on any device — works across Windows and Android.</p>' + '<h2>Importing Resources</h2>' + '<p>MingMing does not come with databases pre-loaded. Download resource ZIP files from the Telegram group or other trusted source, then import them using the Import option in the app.</p>' + '<h2>ZIP Folder Format (Important)</h2>' + '<p>Your ZIP must contain one main folder at the top level with the files inside it.</p>' + '<p><strong>Good example:</strong></p>' + '<p><code>MyQbank.zip -> MyQbank/ -> questions.db + media/</code></p>' + '<p>Avoid ZIPs with loose files at top level or multiple unrelated top-level folders.</p>' + '<h2>Getting Help</h2>' + '<p>Join the Telegram group (<strong>t.me/mingming_khan</strong>) for resources, updates, and support. Report bugs and request features by opening an Issue on GitHub.</p>';
        var TELEGRAM_HELP_URL = "https://t.me/mingming_khan";

        function ensureAboutModal() {
            if (!document.body) return false;
            if (document.getElementById("mm-about-modal")) return true;
            var overlay = document.createElement("div");
            overlay.id = "mm-about-overlay";
            overlay.className = "mm-about-overlay";
            var modal = document.createElement("div");
            modal.id = "mm-about-modal";
            modal.className = "mm-about-modal";
            modal.innerHTML = '<div class="mm-about-header"><div class="mm-about-title-wrap"><div class="mm-about-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg></div><div><h1 class="mm-about-title">About MingMing</h1><p class="mm-about-subtitle">Your study companion</p></div></div><button class="mm-about-close" id="mm-about-close" type="button">Close</button></div><div class="mm-about-content">' + ABOUT_HTML + '</div>';
            document.body.appendChild(overlay);
            document.body.appendChild(modal);
            function closeModal() {
                overlay.classList.remove("mm-open");
                modal.classList.remove("mm-open");
                document.body.style.removeProperty("overflow");
                document.body.classList.remove("mm-about-nav-hidden");
                var hiddenNodes = document.querySelectorAll('[data-mm-about-hidden="1"]');
                for (var hi = 0; hi < hiddenNodes.length; hi++) {
                    var node = hiddenNodes[hi];
                    node.style.removeProperty("transform");
                    node.style.removeProperty("opacity");
                    node.style.removeProperty("pointer-events");
                    node.removeAttribute("data-mm-about-hidden");
                }
            }
            function dismissSidebarBackdrop() {
                try {
                    document.dispatchEvent(new KeyboardEvent("keydown", {
                        key: "Escape",
                        code: "Escape",
                        keyCode: 27,
                        which: 27,
                        bubbles: true
                    }));
                } catch (_) {}
                var overlays = document.querySelectorAll('[class*="fixed"][class*="inset-0"], [class*="backdrop"], [class*="overlay"]');
                for (var oi = 0; oi < overlays.length; oi++) {
                    var el = overlays[oi];
                    if (!el || !el.isConnected) continue;
                    if (el.id === "mm-about-overlay" || el.id === "mm-about-modal") continue;
                    var cls = typeof el.className === "string" ? el.className.toLowerCase() : "";
                    if (cls.indexOf("sidebar") < 0 && cls.indexOf("drawer") < 0 && cls.indexOf("sheet") < 0 && cls.indexOf("overlay") < 0 && cls.indexOf("backdrop") < 0) continue;
                    el.setAttribute("data-mm-about-hidden", "1");
                    el.style.setProperty("transform", "translateX(-110%)", "important");
                    el.style.setProperty("opacity", "0", "important");
                    el.style.setProperty("pointer-events", "none", "important");
                }
            }
            function openModal() {
                dismissSidebarBackdrop();
                overlay.classList.add("mm-open");
                modal.classList.add("mm-open");
                document.body.style.setProperty("overflow", "hidden", "important");
                document.body.classList.add("mm-about-nav-hidden");
                var nav = document.querySelector('nav[aria-label="Main navigation"]');
                var p = nav;
                for (var depth = 0; p && depth < 6; depth++) {
                    if (p === document.body || p === document.documentElement) break;
                    var rect = typeof p.getBoundingClientRect === "function" ? p.getBoundingClientRect() : null;
                    if (rect && rect.width > 40 && rect.width < 460) {
                        p.setAttribute("data-mm-about-hidden", "1");
                        p.style.setProperty("transform", "translateX(-110%)", "important");
                        p.style.setProperty("opacity", "0", "important");
                        p.style.setProperty("pointer-events", "none", "important");
                    }
                    p = p.parentElement;
                }
            }
            overlay.addEventListener("click", closeModal);
            modal.querySelector("#mm-about-close").addEventListener("click", closeModal);
            document.addEventListener("keydown", function(e) {
                if (e.key === "Escape") closeModal();
            });
            window.__mmOpenAboutModal = openModal;
            return true;
        }

        function ensureAboutButton() {
            var nav = document.querySelector('nav[aria-label="Main navigation"]');
            if (!nav) return;
            var navCol = nav.firstElementChild && nav.firstElementChild.tagName === "DIV" ? nav.firstElementChild : nav;
            if (!navCol) return;
            var btn = navCol.querySelector(".mm-about-button");
            if (!btn) {
                btn = document.createElement("button");
                btn.type = "button";
                btn.className = "mm-about-button";
                navCol.appendChild(btn);
            }
            if (btn.dataset.mmAboutReady !== "1") {
                btn.type = "button";
                btn.className = "mm-about-button";
                btn.innerHTML = '<span class="mm-about-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg></span><span class="mm-about-label">About App</span>';
                btn.dataset.mmAboutReady = "1";
            }
            if (!btn.__mmAboutBound) {
                btn.__mmAboutBound = true;
                btn.addEventListener("click", function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation && e.stopImmediatePropagation();
                    if (typeof window.__mmOpenAboutModal === "function") window.__mmOpenAboutModal();
                });
            }
        }

        function openTelegramHelp() {
            if (window.electronAPI && typeof window.electronAPI.openExternalUrl === "function") {
                window.electronAPI.openExternalUrl(TELEGRAM_HELP_URL);
                return;
            }
            window.open(TELEGRAM_HELP_URL, "_blank", "noopener,noreferrer");
        }

        function ensureTelegramHelpSection() {
            var nav = document.querySelector('nav[aria-label="Main navigation"]');
            if (!nav) return;
            var navCol = nav.firstElementChild && nav.firstElementChild.tagName === "DIV" ? nav.firstElementChild : nav;
            if (!navCol) return;
            var section = navCol.querySelector(".mm-help-section");
            if (!section) {
                section = document.createElement("div");
                section.className = "mm-help-section";
                navCol.appendChild(section);
            }
            if (section.dataset.mmHelpReady !== "1") {
                section.innerHTML = '<div class="mm-help-heading">Need help?</div><button type="button" class="mm-telegram-button" aria-label="Join Telegram group"><span class="mm-telegram-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21.94 4.16c.28-1.1-.78-1.99-1.78-1.49L2.74 11.31c-1.07.53-.94 2.1.2 2.45l4.34 1.32 1.66 5.12c.35 1.08 1.76 1.35 2.48.46l2.44-3.02 4.39 3.25c.9.67 2.19.17 2.4-.94l3.29-15.79Zm-4.39 2.5-8.64 7.6-.33 3.25-1.01-3.1 9.98-7.75Z"></path></svg></span><span class="mm-telegram-label">Join Telegram group</span></button>';
                section.dataset.mmHelpReady = "1";
            }
            var helpButton = section.querySelector(".mm-telegram-button");
            if (helpButton && !helpButton.__mmTelegramBound) {
                helpButton.__mmTelegramBound = true;
                helpButton.addEventListener("click", openTelegramHelp);
            }
        }

        if (!ensureAboutModal()) {
            document.addEventListener("DOMContentLoaded", function onReady() {
                if (ensureAboutModal()) document.removeEventListener("DOMContentLoaded", onReady);
            });
        }
        function bootAboutButtonHooks() {
            ensureAboutButton();
            ensureTelegramHelpSection();
            var target = document.body || document.documentElement;
            if (!target) return;
            var aboutBtnObserver = new MutationObserver(function() {
                ensureAboutButton();
                ensureTelegramHelpSection();
            });
            aboutBtnObserver.observe(target, {
                childList: true,
                subtree: true
            });
            requestAnimationFrame(function() {
                ensureAboutButton();
                ensureTelegramHelpSection();
            });
        }
        if (document.body) {
            bootAboutButtonHooks();
        } else {
            document.addEventListener("DOMContentLoaded", function onSidebarReady() {
                bootAboutButtonHooks();
                document.removeEventListener("DOMContentLoaded", onSidebarReady);
            });
        }
    }
    function patchTabUI() {
        var styleId = "mm-tab-ui-styles";
        if (!document.getElementById(styleId)) {
            var s = document.createElement("style");
            s.id = styleId;
            s.textContent = '.mm-hidden-grid{position:absolute!important;left:-9999px!important;opacity:0!important;pointer-events:none!important;overflow:hidden!important;height:0!important}.mm-tab-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px;width:100%}@media(max-width:640px){.mm-tab-grid{grid-template-columns:1fr}}.mm-tab-card{position:relative;overflow:hidden;border-radius:20px;padding:20px;cursor:pointer;background:var(--card-bg,rgba(22,27,34,0.55));backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--border-color);box-shadow:0 4px 12px rgba(0,0,0,0.08);display:flex;flex-direction:column;transition:transform 200ms ease-out,box-shadow 200ms ease-out;user-select:none;-webkit-tap-highlight-color:transparent}.mm-tab-card:hover{transform:translateY(-4px) scale(1.02);box-shadow:0 8px 32px rgba(255,154,60,0.12),0 2px 8px rgba(0,0,0,0.1);border-color:color-mix(in srgb,var(--accent-primary) 50%,transparent)}.mm-tab-card:active{transform:translateY(0) scale(0.98);transition-duration:100ms}.mm-tab-card::before{content:"";position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:radial-gradient(circle at 30% 30%,color-mix(in srgb,var(--accent-primary) 8%,transparent),transparent 60%);pointer-events:none;opacity:0;transition:opacity 300ms ease-out}.mm-tab-card:hover::before{opacity:1}.mm-tab-card-top{display:flex;align-items:center;gap:12px}.mm-tab-card-icon{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:color-mix(in srgb,var(--accent-primary) 12%,transparent);overflow:hidden}.mm-tab-card-icon img{width:28px;height:28px;object-fit:contain;border-radius:6px}.mm-tab-card-icon .mm-fallback-icon{width:28px;height:28px;color:var(--accent-primary)}.mm-tab-card-title{font-size:17px;font-weight:700;color:var(--text-primary);flex:1;min-width:0;line-height:1.35;word-break:break-word}.mm-tab-card-badge{font-size:11px;font-weight:600;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent-primary) 15%,transparent);color:var(--accent-primary);white-space:nowrap}.mm-tab-card-status{font-size:10px;font-weight:600;padding:2px 8px;border-radius:999px;background:rgba(34,197,94,0.1);color:#22c55e;white-space:nowrap;margin-left:auto}.mm-tab-card-desc{font-size:13px;line-height:1.5;color:var(--text-secondary);opacity:0.85;margin-top:12px;margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mm-tab-card-info{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--text-primary)}.mm-tab-card-info svg{width:16px;height:16px;color:var(--accent-primary);flex-shrink:0}.mm-tab-card-footer{display:flex;align-items:center;justify-content:flex-start;margin-top:auto;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--border-color) 50%,transparent);gap:8px;min-height:24px}.mm-tab-card-open{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--text-primary);margin-left:auto}';
            document.head.appendChild(s);
            var qbankIconStyle = document.createElement("style");
            qbankIconStyle.id = "mm-qbank-icon-decolor-style";
            qbankIconStyle.textContent = ".mm-tab-grid-qbank .mm-tab-card-icon img{filter:none!important}.mm-tab-grid-qbank .mm-tab-card-icon{background:color-mix(in srgb,var(--accent-primary) 12%,transparent)!important}.mm-tab-grid-qbank .mm-tab-card-icon .mm-fallback-icon{color:var(--accent-primary)!important}";
            document.head.appendChild(qbankIconStyle);
            var sDesktop = document.createElement("style");
            sDesktop.id = "mm-tab-grid-desktop-limit";
            sDesktop.textContent = "@media(min-width:1024px){.mm-tab-grid{max-width:calc((280px * 3) + (16px * 2));margin-left:auto;margin-right:auto}}";
            document.head.appendChild(sDesktop);
        }
        function esc(str) {
            if (!str) return "";
            var d = document.createElement("div");
            d.textContent = str;
            return d.innerHTML;
        }
        function fallbackIconHTML() {
            return '<svg class="mm-fallback-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
        }
        function computeGridHash(grid) {
            var h = 0, children = grid.children;
            for (var i = 0; i < children.length; i++) {
                var txt = children[i].textContent || "";
                for (var j = 0; j < txt.length; j++) {
                    h = (h << 5) - h + txt.charCodeAt(j);
                    h |= 0;
                }
            }
            return h;
        }
        function hideCheckUpdatesButtons() {
            var buttons = document.querySelectorAll('button, [role="button"], a');
            for (var i = 0; i < buttons.length; i++) {
                var el = buttons[i];
                var txt = (el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
                if (txt === "check updates" || txt.indexOf("check updates") >= 0) {
                    el.style.display = "none";
                    el.setAttribute("aria-hidden", "true");
                }
            }
        }
        function simplifyLoadingAnimation() {
            function isDialogLike(el) {
                if (!el) return false;
                if (el.matches && el.matches('[role="dialog"], [aria-modal="true"]')) return true;
                if (el.querySelector && el.querySelector('[role="dialog"], [aria-modal="true"], button, input, textarea')) return true;
                return false;
            }
            function loadingLabelFromText(value) {
                var raw = String(value || "").replace(/\s+/g, " ").trim();
                var match = raw.match(/loading\s+([^.!]+)/i);
                if (!match || !match[1]) return "Loading";
                var suffix = match[1].trim();
                if (!suffix) return "Loading";
                return "Loading " + suffix.replace(/\b\w/g, function(ch) {
                    return ch.toUpperCase();
                });
            }
            function appendSpinnerLabel(host, text) {
                var label = document.createElement("div");
                label.className = "mm-simple-loader-label";
                label.textContent = text || "Loading";
                label.style.setProperty("margin-top", "10px", "important");
                label.style.setProperty("font-family", "var(--font-sans, Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif)", "important");
                label.style.setProperty("font-size", "16px", "important");
                label.style.setProperty("font-weight", "700", "important");
                label.style.setProperty("color", "var(--text-secondary)", "important");
                label.style.setProperty("text-align", "center", "important");
                host.appendChild(label);
            }
            var fullScreens = document.querySelectorAll('div[class*="fixed"][class*="inset-0"][class*="z-50"], div[class*="fixed"][class*="inset-0"][class*="z-40"], div[class*="fixed"][class*="inset-0"][class*="z-"]');
            for (var fi = 0; fi < fullScreens.length; fi++) {
                var fs = fullScreens[fi];
                if (!fs || fs.dataset.mmSimpleLoader === "1") continue;
                if (isDialogLike(fs)) continue;
                var fsClass = typeof fs.className === "string" ? fs.className : "";
                var fsText = (fs.textContent || "").toLowerCase();
                var hasCenterLayout = fsClass.indexOf("items-center") >= 0 && fsClass.indexOf("justify-center") >= 0;
                var hasLoadingText = /loading|still loading|taking longer|please wait|opening|syncing|initializing/.test(fsText);
                var hasBusyMarker = !!fs.querySelector('span[style*="mm-bounce"], [style*="animation: mm-bounce"], [class*="animate-bounce"], [class*="animate-pulse"], [class*="animate-ping"], [class*="animate-spin"]');
                if (!hasCenterLayout || !hasLoadingText && !hasBusyMarker) continue;
                fs.dataset.mmSimpleLoader = "1";
                var fsKids = Array.from(fs.children);
                for (var fsk = 0; fsk < fsKids.length; fsk++) {
                    fsKids[fsk].style.setProperty("display", "none", "important");
                }
                var spinnerWrap3 = document.createElement("div");
                spinnerWrap3.className = "mm-simple-loader";
                spinnerWrap3.innerHTML = '<div class="mm-simple-loader-ring"></div>';
                spinnerWrap3.style.setProperty("position", "absolute", "important");
                spinnerWrap3.style.setProperty("left", "50%", "important");
                spinnerWrap3.style.setProperty("top", "50%", "important");
                spinnerWrap3.style.setProperty("transform", "translate(-50%,-50%)", "important");
                spinnerWrap3.style.setProperty("z-index", "1", "important");
                fs.appendChild(spinnerWrap3);
                appendSpinnerLabel(fs, loadingLabelFromText(fsText));
            }
            var suspenseLoaders = document.querySelectorAll('div[class*="min-h-screen"][class*="items-center"][class*="justify-center"]');
            for (var sli = 0; sli < suspenseLoaders.length; sli++) {
                var sl = suspenseLoaders[sli];
                if (!sl || sl.dataset.mmSimpleLoader === "1") continue;
                if (isDialogLike(sl)) continue;
                var slText = (sl.textContent || "").toLowerCase();
                if (!/loading|please wait|initializing|opening|syncing/.test(slText)) continue;
                var panel = sl.querySelector('div[class*="max-w-md"][class*="text-center"]') || sl.firstElementChild;
                if (!panel) continue;
                sl.dataset.mmSimpleLoader = "1";
                while (panel.firstChild) panel.removeChild(panel.firstChild);
                var spinnerWrap4 = document.createElement("div");
                spinnerWrap4.className = "mm-simple-loader";
                spinnerWrap4.innerHTML = '<div class="mm-simple-loader-ring"></div>';
                spinnerWrap4.style.setProperty("margin", "0 auto", "important");
                panel.appendChild(spinnerWrap4);
                appendSpinnerLabel(panel, loadingLabelFromText(slText));
            }
        }
        function normalizeTabHeaderTransparency() {
            function clearPaint(el) {
                if (!el || !el.style) return;
                el.style.setProperty("background", "transparent", "important");
                el.style.setProperty("background-color", "transparent", "important");
                el.style.setProperty("background-image", "none", "important");
                el.style.setProperty("backdrop-filter", "none", "important");
                el.style.setProperty("-webkit-backdrop-filter", "none", "important");
                el.style.setProperty("border-bottom", "none", "important");
                el.style.setProperty("box-shadow", "none", "important");
            }
            function clearKnownHeaderWrappers() {
                var wrappers = document.querySelectorAll('[class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3"],' + '[class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4"],' + '[class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4"],' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"],' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="md:py-4"]');
                for (var wi = 0; wi < wrappers.length; wi++) {
                    var w = wrappers[wi];
                    clearPaint(w);
                    var p = w.parentElement;
                    for (var depth = 0; depth < 5 && p; depth++) {
                        var pClass = typeof p.className === "string" ? p.className : "";
                        var looksHeaderShell = pClass.indexOf("bg-[var(--bg-secondary)]/80") >= 0 || pClass.indexOf("bg-[var(--bg-secondary)]") >= 0 || pClass.indexOf("backdrop-blur-md") >= 0 || pClass.indexOf("backdrop-blur-lg") >= 0 || pClass.indexOf("shadow-soft") >= 0 || pClass.indexOf("border-b") >= 0 || pClass.indexOf("flex-shrink-0") >= 0;
                        if (looksHeaderShell) {
                            clearPaint(p);
                        }
                        p = p.parentElement;
                    }
                    var headerRow = w.querySelector('[class*="flex"][class*="items-center"][class*="justify-between"]');
                    if (headerRow) clearPaint(headerRow);
                }
            }
            function inKnownTabHeaderScope(el) {
                if (!el || !el.closest) return false;
                return !!el.closest('[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"]');
            }
            clearKnownHeaderWrappers();
            var libHeaders = document.querySelectorAll('[class*="flex"][class*="items-center"][class*="justify-between"][class*="gap-3"]');
            for (var i = 0; i < libHeaders.length; i++) {
                var h = libHeaders[i];
                if (!inKnownTabHeaderScope(h)) continue;
                clearPaint(h);
                var p = h.parentElement;
                for (var d = 0; d < 2 && p; d++) {
                    if (!inKnownTabHeaderScope(p)) break;
                    clearPaint(p);
                    p = p.parentElement;
                }
            }
            var flashHeaders = document.querySelectorAll('[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"]');
            for (var j = 0; j < flashHeaders.length; j++) {
                var fh = flashHeaders[j];
                if (!inKnownTabHeaderScope(fh)) continue;
                clearPaint(fh);
                var fp = fh.parentElement;
                for (var d2 = 0; d2 < 2 && fp; d2++) {
                    if (!inKnownTabHeaderScope(fp)) break;
                    clearPaint(fp);
                    fp = fp.parentElement;
                }
            }
            var qbankHeaders = document.querySelectorAll('[class*="flex"][class*="items-center"][class*="justify-between"][class*="gap-3"]');
            for (var q = 0; q < qbankHeaders.length; q++) {
                var row = qbankHeaders[q];
                if (!inKnownTabHeaderScope(row)) continue;
                var rowText = (row.textContent || "").toLowerCase();
                if (rowText.indexOf("qbank") < 0 && rowText.indexOf("question bank") < 0) continue;
                var iconWrap = row.querySelector('[class*="w-10"][class*="h-10"][class*="md:w-12"][class*="md:h-12"][class*="bg-[var(--accent-primary)]"][class*="rounded-2xl"][class*="shadow-soft-lg"]');
                if (!iconWrap) {
                    iconWrap = row.querySelector('[class*="w-10"][class*="h-10"][class*="md:w-12"][class*="md:h-12"][class*="bg-[var(--accent-primary)]"][class*="rounded-2xl"]');
                }
                if (!iconWrap) continue;
                iconWrap.style.setProperty("background", "color-mix(in srgb,var(--bg-secondary) 92%,transparent)", "important");
                iconWrap.style.setProperty("background-color", "color-mix(in srgb,var(--bg-secondary) 92%,transparent)", "important");
                iconWrap.style.setProperty("box-shadow", "none", "important");
                var innerIcons = iconWrap.querySelectorAll("svg, img, i");
                for (var qi = 0; qi < innerIcons.length; qi++) {
                    var node = innerIcons[qi];
                    node.style.setProperty("color", "var(--text-secondary)", "important");
                    node.style.setProperty("fill", "currentColor", "important");
                    node.style.setProperty("stroke", "currentColor", "important");
                    if (node.tagName === "IMG") node.style.setProperty("filter", "grayscale(1) saturate(.2) brightness(.95)", "important");
                }
            }
        }
        function runHeaderNormalizationBurst(frameCount) {
            var left = frameCount || 36;
            function tick() {
                normalizeTabHeaderTransparency();
                left -= 1;
                if (left > 0) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        }
        document.addEventListener("click", function() {
            runHeaderNormalizationBurst(28);
        }, true);
        function applyCustomGrid(grid, cards, tabKey) {
            var hash = computeGridHash(grid);
            var existingGrid = grid.parentElement ? grid.parentElement.querySelector(".mm-tab-grid") : null;
            var previousHash = grid.getAttribute("data-mm-grid-hash");
            if (previousHash === String(hash) && existingGrid) return;
            // Remove destructive and overlay buttons from original cards so forwarded clicks don't trigger them
                        for (var rc = 0; rc < cards.length; rc++) {
                var buttons = cards[rc].querySelectorAll('button, [role="button"], a');
                for (var rb = 0; rb < buttons.length; rb++) {
                    var el = buttons[rb];
                    var bt = (el.textContent || "").toLowerCase().trim();
                    if (bt.indexOf("delete") >= 0 || bt.indexOf("remove") >= 0) {
                        el.remove();
                        continue;
                    }
                    // Remove icon-only overlay buttons (e.g., delete button with X icon)
                                        var cn = typeof el.className === "string" ? el.className : "";
                    if (tabKey !== "library" && !bt && cn.indexOf("absolute") >= 0) {
                        el.remove();
                        continue;
                    }
                }
            }
            var existing = grid.parentElement.querySelector(".mm-tab-grid");
            if (existing) existing.remove();
            grid.classList.add("mm-hidden-grid");
            var customGrid = document.createElement("div");
            customGrid.className = "mm-tab-grid mm-tab-grid-" + tabKey;
            for (var i = 0; i < cards.length; i++) {
                var card = cards[i];
                var cleanStr = function(s) {
                    return s.replace(/open\s*bank/gi, "").replace(/\bopen\b/gi, "").replace(/downloaded\s*resource\s*\(?local\)?/gi, "").replace(/\(\s*\)/g, "").replace(/\s{2,}/g, " ").trim();
                };
                var cleanInfoStr = function(s) {
                    var out = cleanStr(s || "");
                    out = out.replace(/(questions|articles|cards)\s*open$/i, "$1");
                    out = out.replace(/(questions|articles|cards)open$/i, "$1");
                    return out.trim();
                };
                var name = "";
                var nameEl = card.querySelector('[class*="font-bold"]') || card.querySelector("h3");
                if (nameEl) name = cleanStr(nameEl.textContent);
                var desc = "";
                var descEl = card.querySelector('[class*="line-clamp"]');
                if (descEl) desc = cleanStr(descEl.textContent);
                var questionText = "";
                var allEls = card.querySelectorAll("span, div, p");
                for (var k = 0; k < allEls.length; k++) {
                    var t = allEls[k].textContent.trim();
                    if (t && t !== "Tap to load" && (t.indexOf("Questions") >= 0 || t.indexOf("Articles") >= 0 || t.indexOf("Cards") >= 0)) {
                        questionText = cleanInfoStr(t);
                        break;
                    }
                }
                var category = "";
                var badgeCandidates = card.querySelectorAll('[class*="rounded-"][class*="px-"]');
                for (var k2 = 0; k2 < badgeCandidates.length; k2++) {
                    var bText = badgeCandidates[k2].textContent.trim();
                    if (bText && bText !== "Available" && bText !== "Delete" && bText !== "Remove" && bText !== "Loading..." && bText !== "Open" && bText.indexOf("Tap") !== 0 && bText.length < 25) {
                        category = cleanStr(bText);
                        var cn = badgeCandidates[k2].className;
                        if (typeof cn === "string" && (cn.indexOf("accent") >= 0 || cn.indexOf("--accent") >= 0)) break;
                    }
                }
                var iconSrc = "";
                var imgEl = card.querySelector("img");
                if (imgEl) iconSrc = imgEl.getAttribute("src") || imgEl.src || "";
                var iconHTML = iconSrc ? '<img src="' + esc(iconSrc) + '" alt="" onerror="this.style.display=\'none\'">' : fallbackIconHTML();
                var infoSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
                if (questionText && questionText.indexOf("Articles") >= 0) {
                    infoSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
                } else if (questionText && questionText.indexOf("Cards") >= 0) {
                    infoSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>';
                }
                var c = document.createElement("div");
                c.className = "mm-tab-card";
                c.dataset.index = i;
                c.innerHTML = '<div class="mm-tab-card-top"><div class="mm-tab-card-icon">' + iconHTML + '</div><div class="mm-tab-card-title">' + esc(name) + "</div>" + (category ? '<span class="mm-tab-card-badge">' + esc(category) + "</span>" : "") + '<span class="mm-tab-card-status">Available</span></div>' + (desc ? '<div class="mm-tab-card-desc">' + esc(desc) + "</div>" : "") + '<div class="mm-tab-card-footer">' + (questionText ? '<div class="mm-tab-card-info">' + infoSvg + esc(questionText) + "</div>" : "") + '<div class="mm-tab-card-open">Open <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg></div></div>';
                (function(idx, ourGrid, ourCards) {
                    function findActionTarget(cardEl) {
                        if (!cardEl || !cardEl.querySelectorAll) return null;
                        var actions = cardEl.querySelectorAll('button, [role="button"], a');
                        for (var ai = 0; ai < actions.length; ai++) {
                            var action = actions[ai];
                            var label = (action.textContent || "").toLowerCase().trim();
                            if (!label) continue;
                            if (label.indexOf("open") >= 0 || label.indexOf("read") >= 0 || label.indexOf("view") >= 0 || label.indexOf("load") >= 0 || label.indexOf("start") >= 0 || label.indexOf("continue") >= 0 || label.indexOf("launch") >= 0) {
                                return action;
                            }
                        }
                        return null;
                    }
                    c.addEventListener("click", function(e) {
                        e.stopPropagation();
                        var orig = ourCards[idx];
                        if (!orig || !orig.isConnected) {
                            var curChildren = Array.from(ourGrid.children).filter(function(c2) {
                                return c2.tagName === "DIV";
                            });
                            orig = curChildren[idx];
                        }
                        if (orig) {
                            var target = findActionTarget(orig) || orig;
                            target.dispatchEvent(new MouseEvent("click", {
                                bubbles: true,
                                cancelable: true,
                                view: window
                            }));
                            if (typeof target.click === "function") target.click();
                        }
                    });
                })(i, grid, cards);
                customGrid.appendChild(c);
            }
            grid.parentElement.insertBefore(customGrid, grid);
            grid.setAttribute("data-mm-grid-hash", String(hash));
        }
        function updateLexiHeaderMode() {
            try {
                var lexiActive = !!document.querySelector('.lexi-browser, .lexi-drugs-viewer');
                if (lexiActive) document.body.classList.add('mm-lexi-active'); else document.body.classList.remove('mm-lexi-active');
            } catch (_) {}
        }
        var observer = new MutationObserver(function() {
            updateLexiHeaderMode();
            hideCheckUpdatesButtons();
            simplifyLoadingAnimation();
            normalizeTabHeaderTransparency();
            tryPatch("qbank", function() {
                var patchedAny = false;
                var container = document.querySelector('[class*="mb-4"][class*="md:mb-6"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"]');
                if (container) {
                    var kids = container.children;
                    for (var ci2 = 0; ci2 < kids.length; ci2++) {
                        var kid = kids[ci2];
                        if (kid.tagName === "DIV" && kid.className && kid.className.indexOf("rounded-2xl") >= 0 && kid.className.indexOf("p-1.5") >= 0) {
                            kid.style.display = "none";
                            break;
                        }
                    }
                }
                var grids = document.querySelectorAll('[class*="lg:grid-cols-3"][class*="gap-6"]');
                for (var gi = 0; gi < grids.length; gi++) {
                    var g = grids[gi];
                    var p = g.parentElement;
                    var found = false;
                    for (var d = 0; d < 8 && p; d++) {
                        if (p.textContent && p.textContent.indexOf("question bank") >= 0) {
                            found = true;
                            break;
                        }
                        p = p.parentElement;
                    }
                    if (found) {
                        var cards = Array.from(g.children).filter(function(c) {
                            if (c.tagName !== "DIV") return false;
                            return true;
                        });
                        if (cards.length > 0) {
                            applyCustomGrid(g, cards, "qbank");
                            patchedAny = true;
                        }
                    }
                }
                return patchedAny;
            });
            tryPatch("library", function() {
                var grids2 = document.querySelectorAll('[class*="lg:grid-cols-3"][class*="gap-6"]');
                for (var gi2 = 0; gi2 < grids2.length; gi2++) {
                    var g2 = grids2[gi2];
                    var p2 = g2.parentElement;
                    var hasLib = false, hasQB = false;
                    for (var d2 = 0; d2 < 8 && p2; d2++) {
                        var txt = p2.textContent || "";
                        if (txt.indexOf("library") >= 0 || txt.indexOf("libraries") >= 0) hasLib = true;
                        if (txt.indexOf("question bank") >= 0) hasQB = true;
                        p2 = p2.parentElement;
                    }
                    if (hasLib && !hasQB) {
                        var cards2 = Array.from(g2.children).filter(function(c) {
                            return c.tagName === "DIV";
                        });
                        if (cards2.length > 0) {
                            applyCustomGrid(g2, cards2, "library");
                            try {
                                var exactClass = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3";
                                var hdr = document.querySelector('[class="' + exactClass + '"]');
                                if (hdr) {
                                    hdr.style.display = "block";
                                    for (var ci = 0; ci < hdr.children.length; ci++) {
                                        var child = hdr.children[ci];
                                        var ct = child.textContent || "";
                                        if (ct.indexOf("All") >= 0 && ct.indexOf("Libraries") >= 0) {
                                            child.style.display = "none";
                                            hdr.style.paddingBottom = "0";
                                            hdr.style.paddingTop = "0";
                                            break;
                                        }
                                    }
                                }
                            } catch (e) {}
                            return true;
                        }
                    }
                }
                return false;
            });
            tryPatch("flashcard", function() {
                var deckGrid = document.querySelector('[class*="md:grid-cols-3"][class*="gap-4"]');
                if (!deckGrid) return false;
                var p3 = deckGrid.parentElement;
                var hasDeck = false;
                for (var d3 = 0; d3 < 6 && p3; d3++) {
                    if ((p3.textContent || "").indexOf("Choose Your Deck") >= 0) {
                        hasDeck = true;
                        break;
                    }
                    p3 = p3.parentElement;
                }
                if (!hasDeck) return false;
                var cards3 = Array.from(deckGrid.children).filter(function(c) {
                    return c.tagName === "DIV";
                });
                if (cards3.length > 0) {
                    applyCustomGrid(deckGrid, cards3, "flashcard");
                    return true;
                }
                return false;
            });
        });
        function tryPatch(name, fn) {
            try {
                fn();
            } catch (e) {
                console.warn("[MM] patchTabUI:" + name, e);
            }
        }
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        var headerPaintFrames = 0;
        function forceHeaderPaintEarly() {
            normalizeTabHeaderTransparency();
            headerPaintFrames += 1;
            if (headerPaintFrames < 90) requestAnimationFrame(forceHeaderPaintEarly);
        }
        requestAnimationFrame(forceHeaderPaintEarly);
        runHeaderNormalizationBurst(48);
        simplifyLoadingAnimation();
        updateLexiHeaderMode();
    }
    // Home screen cards styled via CSS in tintStyle above
        async function start() {
        console.log(LOG, "starting local database integration");
        // Avoid broad pre-hiding of max-w wrappers; rely on scoped runtime targeting instead
        // Accent tint on page content via body + transparent --bg-primary containers
        // Also suppresses home screen's radial gradient overlay (prevents double-orange)
                var tintStyle = document.createElement("style");
        tintStyle.textContent = 'body{background:color-mix(in srgb,var(--accent-primary) 10%,var(--bg-primary))!important}[class*="--bg-primary"]{background:transparent!important}[style*="--bg-primary"]{background:transparent!important}[class*="--bg-secondary"][class*="border-b"]{background:transparent!important}[style*="radial-gradient"][style*="accent-primary"]{display:none!important}.home-card-grid,.home-card-grid>div,.home-card-grid>div>div{background:transparent!important}.home-card-grid>div>div,.mm-card{background:var(--bg-secondary)!important;border:1px solid var(--border-color)!important;box-shadow:0 1px 3px rgba(0,0,0,0.08)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border-radius:16px!important;animation:none!important;transition:transform .2s ease,box-shadow .2s ease!important;height:auto!important;min-height:100px!important;max-height:none!important}.mm-card:hover{transform:translateY(-2px)!important;box-shadow:0 8px 32px rgba(255,154,60,0.12),0 4px 12px rgba(0,0,0,0.12)!important;border-color:color-mix(in srgb,var(--accent-primary) 50%,transparent)!important}.mm-card-icon{width:48px!important;height:48px!important;border-radius:12px!important}.mm-card-icon i{font-size:20px!important}.mm-card-title{font-size:17px!important;font-weight:700!important;line-height:1.35!important;margin-bottom:4px!important}.mm-card-desc{font-size:13px!important;line-height:1.45!important;color:var(--text-secondary)!important;opacity:.85!important}.mm-card-chevron{display:none!important}.home-card-grid>div>div::before,.mm-card::before{display:none!important}html,body,[class*="overflow-y-auto"],[class*="overflow-auto"]{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--accent-primary) 45%,transparent) color-mix(in srgb,var(--bg-secondary) 70%,transparent)}html::-webkit-scrollbar,body::-webkit-scrollbar,[class*="overflow-y-auto"]::-webkit-scrollbar,[class*="overflow-auto"]::-webkit-scrollbar{width:10px;height:10px}html::-webkit-scrollbar-track,body::-webkit-scrollbar-track,[class*="overflow-y-auto"]::-webkit-scrollbar-track,[class*="overflow-auto"]::-webkit-scrollbar-track{background:color-mix(in srgb,var(--bg-secondary) 78%,transparent);border-radius:999px}html::-webkit-scrollbar-thumb,body::-webkit-scrollbar-thumb,[class*="overflow-y-auto"]::-webkit-scrollbar-thumb,[class*="overflow-auto"]::-webkit-scrollbar-thumb{background:linear-gradient(180deg,color-mix(in srgb,var(--accent-primary) 65%,transparent),color-mix(in srgb,var(--accent-primary) 40%,var(--bg-secondary)));border-radius:999px;border:2px solid color-mix(in srgb,var(--bg-secondary) 82%,transparent)}html::-webkit-scrollbar-thumb:hover,body::-webkit-scrollbar-thumb:hover,[class*="overflow-y-auto"]::-webkit-scrollbar-thumb:hover,[class*="overflow-auto"]::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,color-mix(in srgb,var(--accent-primary) 80%,transparent),color-mix(in srgb,var(--accent-primary) 55%,var(--bg-secondary)))}html.mm-home-no-scrollbar,body.mm-home-no-scrollbar,body.mm-home-no-scrollbar *{scrollbar-width:none!important}html.mm-home-no-scrollbar::-webkit-scrollbar,body.mm-home-no-scrollbar::-webkit-scrollbar,body.mm-home-no-scrollbar *::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}';
        document.head.appendChild(tintStyle);
        document.head.appendChild(tintStyle);
        var toolbarStyle = document.createElement("style");
        toolbarStyle.id = "mm-toolbar-contrast-style";
        toolbarStyle.textContent = '[class*="--bg-secondary"][class*="border-b"],' + 'header[class*="border-b"],' + '[role="banner"]{' + "background:color-mix(in srgb,var(--bg-secondary) 96%,#000 4%)!important;" + "backdrop-filter:blur(16px) saturate(140%)!important;" + "-webkit-backdrop-filter:blur(16px) saturate(140%)!important;" + "border-bottom:1px solid color-mix(in srgb,var(--accent-primary) 30%,var(--border-color))!important;" + "box-shadow:0 10px 28px rgba(0,0,0,0.24),0 1px 0 rgba(255,255,255,0.05) inset!important;" + "position:sticky!important;top:0!important;z-index:90!important;" + "}" + '[class*="--bg-secondary"][class*="border-b"]::before,' + 'header[class*="border-b"]::before{' + 'content:"";position:absolute;inset:0;pointer-events:none;' + "background:linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0) 45%);" + "}";
        document.head.appendChild(toolbarStyle);
        var toolbarOpaqueStyle = document.createElement("style");
        toolbarOpaqueStyle.id = "mm-toolbar-opaque-style";
        toolbarOpaqueStyle.textContent = '[class*="--bg-secondary"][class*="border-b"],' + 'header[class*="border-b"],' + '[role="banner"]{' + "background:var(--bg-secondary)!important;" + "background-color:var(--bg-secondary)!important;" + "opacity:1!important;" + "backdrop-filter:none!important;" + "-webkit-backdrop-filter:none!important;" + "border-bottom:1px solid var(--border-color)!important;" + "box-shadow:0 8px 20px rgba(0,0,0,0.2)!important;" + "}" + '[class*="--bg-secondary"][class*="border-b"]::before,' + 'header[class*="border-b"]::before,' + '[role="banner"]::before{display:none!important;}';
        document.head.appendChild(toolbarOpaqueStyle);
        var appHeaderStyle = document.createElement("style");
        appHeaderStyle.id = "mm-app-header-style";
        appHeaderStyle.textContent = "header .safe-header," + 'header[class*="safe-header"],' + '[class*="safe-header"][class*="bg-[var(--bg-primary)]"],' + '[class*="safe-header"][class*="fixed"][class*="top-0"]{' + "background:var(--bg-secondary)!important;" + "background-color:var(--bg-secondary)!important;" + "opacity:1!important;" + "backdrop-filter:none!important;" + "-webkit-backdrop-filter:none!important;" + "border-bottom:1px solid color-mix(in srgb,var(--accent-primary) 22%,var(--border-color))!important;" + "box-shadow:0 10px 24px rgba(0,0,0,0.24)!important;" + "}" + "header .safe-header::before," + ".safe-header::before{display:none!important;content:none!important;}";
        document.head.appendChild(appHeaderStyle);
        var homeCardTypographyStyle = document.createElement("style");
        homeCardTypographyStyle.id = "mm-home-card-mobile-typography-style";
        homeCardTypographyStyle.textContent = '@media (max-width:640px){.mm-card-title,.home-card-grid h3{font-size:17px!important;font-weight:700!important;line-height:1.35!important}.mm-card-desc,.home-card-grid p{font-size:13px!important;line-height:1.45!important}}@media (min-width:641px){.mm-card-title{font-size:16px!important}.mm-card-desc{font-size:13px!important}}';
        document.head.appendChild(homeCardTypographyStyle);
        var homeCardStyle = document.createElement("style");
        homeCardStyle.id = "mm-home-card-glow-style";
        homeCardStyle.textContent = '.home-card-grid [class*="p-2.5"]{padding:0!important;position:relative!important}' + "div:has(> .home-card-grid),div:has(.home-card-grid){padding-left:0!important;padding-right:0!important}" + ".home-card-grid{width:100%!important;max-width:80rem!important;margin-left:auto!important;margin-right:auto!important;margin-top:1rem!important;margin-bottom:0!important;padding-left:0!important;padding-right:0!important;grid-template-columns:repeat(auto-fit,minmax(360px,620px))!important;justify-content:center!important;align-content:start!important;align-self:flex-start!important}" + '.home-card-grid>div[role="button"]{width:100%!important;max-width:620px!important;margin-left:auto!important;margin-right:auto!important;padding:0!important}' + ".home-card-grid>div>div,.mm-card{" + "border:1px solid var(--border-color)!important;" + "box-shadow:0 1px 3px rgba(0,0,0,0.08)!important;" + "}" + ".mm-card:hover,.home-card-grid>div>div:hover{" + "box-shadow:0 8px 32px rgba(255,154,60,0.12),0 2px 8px rgba(0,0,0,0.1)!important;" + "border-color:color-mix(in srgb,var(--accent-primary) 50%,transparent)!important;" + "}" + '@media (max-width:1024px){.home-card-grid{max-width:72rem!important;grid-template-columns:repeat(auto-fit,minmax(280px,360px))!important}.home-card-grid>div[role="button"]{max-width:360px!important}}' + '@media (max-width:640px){.home-card-grid{grid-template-columns:repeat(auto-fit,minmax(240px,300px))!important;justify-content:center!important}.home-card-grid>div[role="button"]{max-width:300px!important}' + "}";
        document.head.appendChild(homeCardStyle);
        var tabHeaderStyle = document.createElement("style");
        tabHeaderStyle.id = "mm-tab-header-style";
        tabHeaderStyle.textContent = 
        /* Libraries + Flashcards in-tab headers: transparent */
        '[class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3"],' + '[class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4"],' + '[class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4"],' + '[class*="max-w-7xl"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"]{' + "background:transparent!important;" + "background-color:transparent!important;" + "background-image:none!important;" + "box-shadow:none!important;" + "backdrop-filter:none!important;" + "-webkit-backdrop-filter:none!important;" + "border-bottom:none!important;" + "padding-top:.5rem!important;padding-bottom:.5rem!important;" + "}" + 
        /* Flashcards header wrapper */
        '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"]{' + "background:transparent!important;" + "background-color:transparent!important;" + "background-image:none!important;" + "backdrop-filter:none!important;" + "-webkit-backdrop-filter:none!important;" + "border-bottom:none!important;" + "padding-top:.5rem!important;padding-bottom:.6rem!important;" + "}" + 
        /* Prevent parent container tint from reappearing behind tab headers */
        '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"] > [class*="flex"][class*="items-center"][class*="justify-between"]{' + "background:transparent!important;" + "background-color:transparent!important;" + "background-image:none!important;" + "}" + 
        /* Keep transparency scoped to known tab-header wrappers only */
        '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"] > [class*="flex"][class*="items-center"][class*="justify-between"],' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"] > [class*="flex"][class*="items-center"][class*="justify-between"]{' + "background:transparent!important;" + "background-color:transparent!important;" + "background-image:none!important;" + "backdrop-filter:none!important;" + "-webkit-backdrop-filter:none!important;" + "}" + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"]::before,' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"]::after{' + "background:transparent!important;" + "background-color:transparent!important;" + "background-image:none!important;" + "}" + "@media (max-width:640px){" + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"],' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"],' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"] > [class*="flex"][class*="items-center"][class*="justify-between"]{' + "margin-top:2.25rem!important;" + "position:relative!important;" + "z-index:40!important;" + "}" + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"],' + '[class*="max-w-7xl"][class*="mx-auto"][class*="px-4"][class*="sm:px-6"][class*="lg:px-8"][class*="py-3"][class*="sm:py-4"]{' + "margin-top:1.125rem!important;" + "}" + "}";
        document.head.appendChild(tabHeaderStyle);
        var appHeaderForceStyle = document.createElement("style");
        appHeaderForceStyle.id = "mm-app-header-force-style";
        appHeaderForceStyle.textContent = 'header [class*="safe-header"],' + '[class*="safe-header"][class*="fixed"][class*="top-0"]{' + "background:var(--bg-secondary)!important;" + "background-image:none!important;" + "backdrop-filter:none!important;" + "-webkit-backdrop-filter:none!important;" + "border-bottom:1px solid var(--border-color)!important;" + "box-shadow:0 10px 24px rgba(0,0,0,0.24)!important;" + "}" + 'header [class*="safe-header"] *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}';
        document.head.appendChild(appHeaderForceStyle);
        var lexiHeaderIsolationStyle = document.createElement("style");
        lexiHeaderIsolationStyle.id = "mm-lexi-header-isolation-style";
        lexiHeaderIsolationStyle.textContent = 'body.mm-lexi-active header,' + 'body.mm-lexi-active header .safe-header,' + 'body.mm-lexi-active [class*="safe-header"][class*="fixed"][class*="top-0"]{' + 'display:none!important;' + 'visibility:hidden!important;' + 'pointer-events:none!important;' + '}';
        document.head.appendChild(lexiHeaderIsolationStyle);
        var simpleLoaderStyle = document.createElement("style");
        simpleLoaderStyle.id = "mm-simple-loader-style";
        simpleLoaderStyle.textContent = ".mm-simple-loader{display:flex;align-items:center;justify-content:center;width:64px;height:64px}" + ".mm-simple-loader-ring{width:42px;height:42px;border-radius:50%;border:4px solid color-mix(in srgb,var(--accent-primary) 28%,var(--border-color));border-top-color:var(--accent-primary);animation:mm-spin .8s linear infinite}" + "@keyframes mm-spin{to{transform:rotate(360deg)}}";
        document.head.appendChild(simpleLoaderStyle);
        function updateHomeScrollbarState() {
            var isHome = false;
            var body = document.body;
            var root = document.documentElement;
            if (!body || !root) return;
            try {
                var grid = document.querySelector(".home-card-grid");
                if (grid) {
                    var rect = grid.getBoundingClientRect();
                    isHome = rect.width > 0 && rect.height > 0;
                }
            } catch (_) {}
            body.classList.toggle("mm-home-no-scrollbar", !!isHome);
            root.classList.toggle("mm-home-no-scrollbar", !!isHome);
        }
        updateHomeScrollbarState();
        var homeScrollObserver = new MutationObserver(updateHomeScrollbarState);
        function attachHomeObserver() {
            if (!document.body) return false;
            homeScrollObserver.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true
            });
            return true;
        }
        if (!attachHomeObserver()) {
            document.addEventListener("DOMContentLoaded", function onDomReady() {
                if (attachHomeObserver()) {
                    document.removeEventListener("DOMContentLoaded", onDomReady);
                    updateHomeScrollbarState();
                }
            });
        }
        setInterval(updateHomeScrollbarState, 1e3);
        patchLocalStorage();
        patchIndexedDB();
        patchFetch();
        patchSidebar();
        // PWA: if handle exists but imported resources were cleared (e.g. after Refresh Databases),
        // rebuild from the stored handle manifest before loadCatalogResources() reads localStorage
        // so restored resources are included in the cached catalog
        if (window.__PWA_ROOT_HANDLE__ && window.__PWA_MANIFEST__) {
            const manifestResources = window.__PWA_MANIFEST__.resources;
            if (Array.isArray(manifestResources) && manifestResources.length > 0) {
                const imported = readImportedResources();
                if (!imported.length) {
                    const normalized = [];
                    for (const r of manifestResources) {
                        const primaryFile = r.dbFiles && r.dbFiles[0];
                        if (!primaryFile) continue;
                        const entry = {
                            id: r.id,
                            resourceId: r.id,
                            name: r.displayName || titleFromId(r.id),
                            display_name: r.displayName || titleFromId(r.id),
                            localDir: r.id,
                            localFile: primaryFile,
                            files: r.dbFiles || [ primaryFile ],
                            type: r.type,
                            platform: r.platform,
                        };
                        const built = buildImportedResource(entry);
                        if (built) normalized.push(built);
                    }
                    if (normalized.length) {
                        addImportedResources(normalized);
                        console.log(LOG, "PWA: restored", normalized.length, "resource(s) from handle manifest");
                    }
                }
            }
        }
        await loadCatalogResources();
        await patchCoreModules();
        await clearCatalogMemoryCache();
        await populateMingMingResourcesDB();
        // Ensure localStorage manifests for all static fallback resources
        // (catches resources like uworld-library that have no DB file on disk
        //  and may not be in catalog.json but are still listed in the static IDs)
                for (const resource of getLocalResourcesSafe()) {
            const key = "resource_manifest_" + resource.id;
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(buildSyntheticManifest(resource)));
            }
        }
        let attempts = 0;
        const timer = setInterval(() => {
            attempts += 1;
            patchCoreModules();
            clearCatalogMemoryCache();
            patchLtCache();
            if (attempts >= 3) clearInterval(timer);
        }, 2e3);
        setTimeout(patchLtCache, 1e3);
        window.dispatchEvent(new CustomEvent("mingming-local-databases-ready"));
        console.log(LOG, "local database integration ready");
        patchTabUI();
    }
    start().catch(error => console.error(LOG, "startup failed", error));
})();
