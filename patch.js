// patch.js
// MingMing PWA Patch
// v20260509
(() => {
    console.log("[MingMing PWA] Stable patch.js loaded");
    (function installAndroidBackDispatcher() {
        if (window.__MM_ANDROID_BACK_DISPATCHER_INSTALLED__) return;
        window.__MM_ANDROID_BACK_DISPATCHER_INSTALLED__ = true;
        console.log("[MingMing Android Back] Dispatcher installed (passthrough mode — app handler owns navigation)");
    })();
    // -----------------------------------------------------
    // FORCE OFFLINE DATABASE LOADING
    // -----------------------------------------------------
        (async function() {
        console.log("[OFFLINE OPENDB PATCH] Installing");
        // wait until app initializes
                const wait = ms => new Promise(r => setTimeout(r, ms));
        let patched = false;
        while (!patched) {
            try {
                // search all globals
                for (const key in window) {
                    try {
                        const obj = window[key];
                        if (obj && typeof obj === "function" && obj.prototype && obj.prototype.openDatabase) {
                            const source = obj.prototype.openDatabase.toString();
                            // verify correct class
                                                        if (source.includes("Failed to load database file from IndexedDB")) {
                                console.log("[OFFLINE OPENDB PATCH] Found DB manager:", key);
                                patched = true;
                                const originalOpenDatabase = obj.prototype.openDatabase;
                                obj.prototype.openDatabase = async function(resourceId, ...args) {
                                    try {
                                        const gate = window.MingMingQbankLazyGate;
                                        if (gate && typeof gate.hasOpenIntent === "function" && !gate.hasOpenIntent(resourceId)) {
                                            return originalOpenDatabase.call(this, resourceId, ...args);
                                        }
                                    } catch (_) {}
                                    console.log("[OFFLINE OPENDB PATCH] openDatabase:", resourceId);
                                    try {
                                        const catalog = window.__LOCAL_CATALOG__;
                                        if (!catalog) {
                                            throw new Error("Catalog missing");
                                        }
                                        const mergedResources = Array.isArray(window.__LOCAL_RESOURCES__) ? window.__LOCAL_RESOURCES__ : [];
                                        const resource = mergedResources.find(r => r.id === resourceId || r.resourceId === resourceId) || catalog.resources.find(r => r.id === resourceId);
                                        if (!resource) {
                                            throw new Error("Resource not found: " + resourceId);
                                        }
                                        const dbFile = resource.storage_path || resource.remoteUrl || resource.database || resource.databaseFile || resource.db;
                                        if (!dbFile) {
                                            throw new Error("No DB filename");
                                        }
                                        // storage_path already includes the full path like "local-databases/amboss-usmle-step3/ambossqb-USMLE Step3.db"
                                        // We need to extract just the filename and use resourceId
                                                                                const fileName = dbFile.split("/").pop();
                                        const dbPath = `./local-databases/${resourceId}/${fileName}`;
                                        console.log("[OFFLINE OPENDB PATCH] Fetching:", dbPath);
                                        const response = await fetch(dbPath + "?v=" + Date.now());
                                        if (!response.ok) {
                                            throw new Error("HTTP " + response.status);
                                        }
                                        const buffer = await response.arrayBuffer();
                                        const bytes = new Uint8Array(buffer);
                                        console.log("[OFFLINE OPENDB PATCH] Loaded:", dbFile, "| bytes:", bytes.length);
                                        // --------------------------------
                                        // INITIALIZE SQLJS
                                        // --------------------------------
                                                                                if (!window.initSqlJs) {
                                            throw new Error("initSqlJs missing");
                                        }
                                        const SQL = await window.initSqlJs({
                                            locateFile: file => "./sql-wasm.wasm"
                                        });
                                        const db = new SQL.Database(bytes);
                                        console.log("[OFFLINE OPENDB PATCH] SUCCESS");
                                        return db;
                                    } catch (e) {
                                        console.error("[OFFLINE OPENDB PATCH] FAILED:", e);
                                        return originalOpenDatabase.call(this, resourceId, ...args);
                                    }
                                };
                                console.log("[OFFLINE OPENDB PATCH] INSTALLED");
                                break;
                            }
                        }
                    } catch (e) {}
                }
            } catch (e) {
                console.error("[OFFLINE OPENDB PATCH] scan failed:", e);
            }
            if (!patched) {
                await wait(1e3);
            }
        }
    })();
    const PATCH_VERSION = "20260509";
    // ------------------------------------------------------------
    // CONFIG
    // ------------------------------------------------------------
        const LOCAL_USER_ID = "local-user-001";
    const CATALOG_PATH = "./catalog.json";
    const DATABASE_ROOT = "./local-databases";
    const DEBUG = true;
    // ------------------------------------------------------------
    // HELPERS
    // ------------------------------------------------------------
        function log(...a) {
        console.log("[MingMing PWA]", ...a);
    }
    function warn(...a) {
        console.warn("[MingMing PWA]", ...a);
    }
    function err(...a) {
        console.error("[MingMing PWA]", ...a);
    }
    function sleep(ms) {
        return new Promise(r => setTimeout(r, ms));
    }
    function detectPlatform(resourceId = "") {
        const id = resourceId.toLowerCase();
        if (id.includes("amboss")) return "amboss";
        if (id.includes("uworld")) return "uworld";
        if (id.includes("osmos")) return "osmos";
        if (id.includes("bnb")) return "bnb";
        if (id.includes("usmlerx")) return "usmlerx";
        if (id.includes("nbme")) return "nbme";
        if (id.includes("lexi")) return "lexi-drugs";
        if (id.includes("visualdx")) return "visualdx";
        return "qbank";
    }
    // ------------------------------------------------------------
    // GLOBAL STATE
    // ------------------------------------------------------------
        let unifiedDatabaseService = null;
    let cachedCatalog = null;
    // ------------------------------------------------------------
    // PWA INDEXEDDB STORE
    // ------------------------------------------------------------
        if (!window.__PWA_DB_STORE__) {
        const DB_NAME = "MingMingPWADB";
        const STORE_NAME = "databaseFiles";
        function openIdb() {
            return new Promise((resolve, reject) => {
                const req = indexedDB.open(DB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(STORE_NAME)) {
                        db.createObjectStore(STORE_NAME);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        }
        window.__PWA_DB_STORE__ = {
            put: async (key, blob) => {
                const db = await openIdb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(STORE_NAME, "readwrite");
                    tx.objectStore(STORE_NAME).put(blob, key);
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => { db.close(); reject(tx.error); };
                });
            },
            get: async (key) => {
                const db = await openIdb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(STORE_NAME, "readonly");
                    const req = tx.objectStore(STORE_NAME).get(key);
                    req.onsuccess = () => { db.close(); resolve(req.result); };
                    req.onerror = () => { db.close(); reject(req.error); };
                });
            },
            keys: async () => {
                const db = await openIdb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(STORE_NAME, "readonly");
                    const req = tx.objectStore(STORE_NAME).getAllKeys();
                    req.onsuccess = () => { db.close(); resolve(req.result); };
                    req.onerror = () => { db.close(); reject(req.error); };
                });
            },
            remove: async (key) => {
                const db = await openIdb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(STORE_NAME, "readwrite");
                    tx.objectStore(STORE_NAME).delete(key);
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => { db.close(); reject(tx.error); };
                });
            },
            clear: async () => {
                const db = await openIdb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(STORE_NAME, "readwrite");
                    tx.objectStore(STORE_NAME).clear();
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => { db.close(); reject(tx.error); };
                });
            }
        };
        log("PWA IndexedDB store initialized");
    }
    // PWA INDEXEDDB HANDLE STORE (DirectoryHandle persistence)
    if (!window.__PWA_HANDLE_STORE__) {
        const HANDLE_DB_NAME = "MingMingPWAHandles";
        const HANDLE_STORE_NAME = "handles";
        function openHandleDb() {
            return new Promise((resolve, reject) => {
                const req = indexedDB.open(HANDLE_DB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(HANDLE_STORE_NAME)) {
                        db.createObjectStore(HANDLE_STORE_NAME);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        }
        window.__PWA_HANDLE_STORE__ = {
            put: async (key, data) => {
                const db = await openHandleDb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(HANDLE_STORE_NAME, "readwrite");
                    tx.objectStore(HANDLE_STORE_NAME).put(data, key);
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => { db.close(); reject(tx.error); };
                });
            },
            get: async (key) => {
                const db = await openHandleDb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(HANDLE_STORE_NAME, "readonly");
                    const req = tx.objectStore(HANDLE_STORE_NAME).get(key);
                    req.onsuccess = () => { db.close(); resolve(req.result); };
                    req.onerror = () => { db.close(); reject(req.error); };
                });
            },
            clear: async () => {
                const db = await openHandleDb();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(HANDLE_STORE_NAME, "readwrite");
                    tx.objectStore(HANDLE_STORE_NAME).clear();
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => { db.close(); reject(tx.error); };
                });
            }
        };
        log("PWA handle store initialized");
    }
    // File System Access API helpers
    window.__PWA_ROOT_HANDLE__ = null;
    window.__PWA_MANIFEST__ = null;

    window.__PWA_RESOLVE_FILE__ = async function(relativePath) {
        const root = window.__PWA_ROOT_HANDLE__;
        if (!root) return null;
        const parts = relativePath.split('/').filter(Boolean);
        let current = root;
        for (let i = 0; i < parts.length - 1; i++) {
            try {
                current = await current.getDirectoryHandle(parts[i]);
            } catch {
                return null;
            }
        }
        try {
            const fileHandle = await current.getFileHandle(parts[parts.length - 1]);
            return await fileHandle.getFile();
        } catch {
            return null;
        }
    };

    window.__PWA_ENSURE_PERMISSION__ = async function() {
        if (!window.__PWA_HANDLE_STORE__) return null;
        try {
            const data = await window.__PWA_HANDLE_STORE__.get("root");
            if (!data || !data.handle) return null;
            let perm = await data.handle.queryPermission({ mode: 'readwrite' });
            if (perm === 'granted') {
                window.__PWA_ROOT_HANDLE__ = data.handle;
                window.__PWA_MANIFEST__ = data;
                log("Handle permission verified:", data.name);
                return data;
            }
            if (perm === 'prompt') {
                perm = await data.handle.requestPermission({ mode: 'readwrite' });
                if (perm === 'granted') {
                    window.__PWA_ROOT_HANDLE__ = data.handle;
                    window.__PWA_MANIFEST__ = data;
                    log("Handle permission granted:", data.name);
                    return data;
                }
            }
            warn("Handle permission denied");
            window.__PWA_ROOT_HANDLE__ = null;
            window.__PWA_MANIFEST__ = null;
            return null;
        } catch (e) {
            err("Permission check failed:", e);
            return null;
        }
    };
    // ------------------------------------------------------------
    // FETCH PATCH
    // ------------------------------------------------------------
        const originalFetch = window.fetch.bind(window);
    window.fetch = async function(...args) {
        const input = args[0];
        const url = typeof input === "string" ? input : input?.url || "";
        // --------------------------------------------------------
        // CATALOG INTERCEPT
        // --------------------------------------------------------
                if (url.includes("/api/resources/catalog")) {
            log("Intercepting catalog fetch:", url);
            const res = await originalFetch(CATALOG_PATH + "?v=" + PATCH_VERSION);
            const json = await res.clone().json();
            // Add 'Downloaded' to each resource's tags so the
            // Study tab's installed-set (he) recognizes them
                        if (Array.isArray(json.resources)) {
                json.resources = json.resources.map(r => ({
                    ...r,
                    tags: Array.isArray(r.tags) ? r.tags.includes("Downloaded") ? r.tags : [ ...r.tags, "Downloaded" ] : [ "Downloaded" ]
                }));
            }
            // When fix_myqbanks handles libraries/flashcards, only serve qbanks here
                        if (window.__MINGMING_FIX_MYQBANKS_ACTIVE && Array.isArray(json.resources)) {
                json.resources = json.resources.filter(r => r.type === "qbank");
            }
            cachedCatalog = json;
            window.__LOCAL_CATALOG__ = json;
            try {
                localStorage.setItem(`resource_catalog_cache_${LOCAL_USER_ID}`, JSON.stringify(json));
                log("Catalog cache set - resource count:", json?.resources?.length || 0);
            } catch (e) {
                err("Failed storing catalog cache:", e);
            }
            return new Response(JSON.stringify(json), {
                status: 200,
                headers: {
                    "Content-Type": "application/json"
                }
            });
        }
        // --------------------------------------------------------
        // LOCAL DATABASES INDEX INTERCEPT
        // --------------------------------------------------------
                if (typeof url === "string" && url.includes("/local-databases/index.json")) {
            const dynamicRes = await originalFetch(...args);
            if (dynamicRes.ok) {
                log("Local DB index served from dynamic endpoint");
                return dynamicRes;
            }
            warn("Dynamic local DB index fetch failed, falling back to static file");
            const staticRes = await originalFetch("./local-databases/index.json?v=" + PATCH_VERSION);
            if (staticRes.ok) {
                log("Local DB index served from static fallback");
                return staticRes;
            }
            warn("Static local DB index also failed, using catalog fallback");
            const fallback = {
                resources: cachedCatalog?.resources || [],
                generatedAt: (new Date).toISOString()
            };
            return new Response(JSON.stringify(fallback), {
                status: 200,
                headers: {
                    "Content-Type": "application/json"
                }
            });
        }
        // --------------------------------------------------------
        // DATABASE INTERCEPT
        // --------------------------------------------------------
                if (typeof url === "string" && (url.endsWith(".db") || url.includes("/database/") || url.includes("/databases/") || url.includes("/local-databases/"))) {
            try {
                const filename = decodeURIComponent(url.split("/").pop());
                let matchedResource = null;
                if (cachedCatalog && Array.isArray(cachedCatalog.resources)) {
                    matchedResource = cachedCatalog.resources.find(r => {
                        const db = r.database || r.databaseFile || r.db || "";
                        const storage = r.storage_path || r.remoteUrl || "";
                        return db === filename || storage.endsWith("/" + filename) || storage === "local-databases/" + r.id + "/" + filename || filename.includes(r.id);
                    });
                }
                if (matchedResource) {
                    const localPath = `${DATABASE_ROOT}/${matchedResource.id}/${filename}`;
                    log("Database fetch:", localPath, "| file:", filename, "| resourceId:", matchedResource.id);
                    const dbResponse = await originalFetch(localPath + "?v=" + PATCH_VERSION);
                    if (dbResponse.ok) {
                        log("Database file served:", localPath);
                        return dbResponse;
                    }
                    warn("Local DB fetch failed:", localPath);
                }
                // PWA: try File System Access API before IndexedDB
                if (window.__PWA_ROOT_HANDLE__ && window.__PWA_RESOLVE_FILE__) {
                    const pwaPath = typeof url === "string"
                        ? (url.includes("/local-databases/")
                            ? decodeURIComponent(url.split("/local-databases/").pop().split("?")[0])
                            : null)
                        : null;
                    if (pwaPath) {
                        const file = await window.__PWA_RESOLVE_FILE__(pwaPath);
                        if (file) {
                            log("File served from handle:", pwaPath);
                            const ext = pwaPath.split(".").pop().toLowerCase();
                            const mime = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp", ico: "image/x-icon" }[ext] || "application/octet-stream";
                            const buffer = await file.arrayBuffer();
                            return new Response(buffer, { status: 200, headers: { "Content-Type": mime } });
                        }
                        log("File not found via handle, trying fallbacks:", pwaPath);
                    }
                }
                // PWA: try IndexedDB before falling through
                if (window.__PWA_DB_STORE__) {
                    const localDbMatch = url.match(/\/local-databases\/(.+)/i);
                    const idbKey = matchedResource ? `${matchedResource.id}/${filename}` : (localDbMatch ? localDbMatch[1] : filename);
                    const blob = await window.__PWA_DB_STORE__.get(idbKey);
                    if (blob) {
                        log("Database served from IndexedDB:", idbKey);
                        const ext = (idbKey.split(".").pop() || "").toLowerCase();
                        const mime = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp", ico: "image/x-icon" }[ext] || "application/octet-stream";
                        return new Response(blob, { status: 200, headers: { "Content-Type": mime } });
                    }
                }
            } catch (e) {
                err("DB intercept failed:", e);
            }
        }
        return originalFetch(...args);
    };
    // ------------------------------------------------------------
    // LOCALSTORAGE PATCH
    // ------------------------------------------------------------
        const originalSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(k, v) {
        if (DEBUG && k.includes("resource_catalog")) {
            log("localStorage.setItem:", k, "value length:", v?.length || 0);
        }
        return originalSetItem(k, v);
    };
    // ------------------------------------------------------------
    // VITE MODULE LOADER
    // ------------------------------------------------------------
        async function loadCoreModule() {
        try {
            const mod = await import("./assets/index.js");
            log("Core module imported");
            return mod;
        } catch (e) {
            err("Failed importing core module:", e);
            return null;
        }
    }
    // ------------------------------------------------------------
    // GET UNIFIED DATABASE SERVICE
    // ------------------------------------------------------------
        async function resolveUnifiedDatabaseService() {
        if (unifiedDatabaseService) return unifiedDatabaseService;
        const mod = await loadCoreModule();
        if (!mod) return null;
        // --------------------------------------------------------
        // Try known exports
        // --------------------------------------------------------
                const candidates = [ mod.unifiedDatabaseService, mod.n, mod.aJ, mod.qn, mod.Bn ];
        for (const c of candidates) {
            if (c && typeof c.registerDatabase === "function") {
                unifiedDatabaseService = c;
                log("unifiedDatabaseService resolved");
                return c;
            }
        }
        // --------------------------------------------------------
        // Scan module exports
        // --------------------------------------------------------
                for (const k of Object.keys(mod)) {
            try {
                const v = mod[k];
                if (v && typeof v.registerDatabase === "function" && typeof v.registerAdapter === "function") {
                    unifiedDatabaseService = v;
                    log("unifiedDatabaseService found via export scan:", k);
                    return v;
                }
            } catch {}
        }
        warn("unifiedDatabaseService not found");
        return null;
    }
    // ------------------------------------------------------------
    // BUILD DATABASE CONFIG
    // ------------------------------------------------------------
        function buildDatabaseConfig(resource) {
        const platform = resource.platform || detectPlatform(resource.id);
        return {
            id: resource.id,
            name: resource.name || resource.title || resource.id,
            type: resource.type || "qbank",
            platform: platform,
            author: resource.author || "",
            version: resource.version || "offline",
            path: `local:${resource.id}`,
            local: true,
            installed: true,
            downloaded: true,
            schema: {
                tables: {
                    questions: "questions"
                },
                columns: {}
            }
        };
    }
    // ------------------------------------------------------------
    // CREATE MANIFEST
    // ------------------------------------------------------------
        function createManifest(resource) {
        const manifest = {
            resourceId: resource.id,
            version: resource.version || "offline",
            downloadedAt: Date.now(),
            installed: true,
            local: true,
            files: [ {
                path: `${DATABASE_ROOT}/${resource.id}`,
                type: "database"
            } ]
        };
        localStorage.setItem(`resource_manifest_${resource.id}`, JSON.stringify(manifest));
        log("Manifest created:", resource.id);
    }
    // ------------------------------------------------------------
    // REGISTER DATABASES
    // ------------------------------------------------------------
    async function registerLocalDatabases() {
        try {
            if (!cachedCatalog) {
                log("Loading catalog manually");
                cachedCatalog = await fetch(CATALOG_PATH + "?v=" + PATCH_VERSION).then(r => r.json());
            }
            const service = await resolveUnifiedDatabaseService();
            if (!service) {
                warn("Cannot register DBs - unifiedDatabaseService unavailable");
                return;
            }
            const resources = cachedCatalog?.resources || [];
            log("Registering local databases:", resources.length);
            // ----------------------------------------------------
            // PATCH openDatabase
            // ----------------------------------------------------
                        if (!service.__offlinePatchApplied && typeof service.openDatabase === "function") {
                service.__offlinePatchApplied = true;
                const originalOpenDatabase = service.openDatabase.bind(service);
                service.openDatabase = async function(resourceId, ...rest) {
                    log("[openDatabase]", resourceId);
                    try {
                        const config = this.databaseConfigs?.get(resourceId) || this.databaseConfigs?.get("local:" + resourceId);
                        log("[DB CONFIG]", resourceId, config);
                    } catch (e) {}
                    const result = await originalOpenDatabase(resourceId, ...rest);
                    log("[openDatabase OK]", resourceId);
                    return result;
                };
                log("openDatabase patched");
            }
            // ----------------------------------------------------
            // REGISTER ALL DATABASES
            // ----------------------------------------------------
                        for (const resource of resources) {
                try {
                    const config = buildDatabaseConfig(resource);
                    createManifest(resource);
                    service.registerDatabase(config);
                    log("Database registered:", resource.id, "| platform:", config.platform);
                } catch (e) {
                    err("Failed registering:", resource.id, e);
                }
            }
            // ----------------------------------------------------
            // PATCH RESOURCE METHODS
            // ----------------------------------------------------
                        if (typeof service.getDownloadedResources === "function") {
                const orig = service.getDownloadedResources.bind(service);
                service.getDownloadedResources = async function(...args) {
                    return resources.map(r => ({
                        ...r,
                        installed: true,
                        is_installed: true,
                        isInstalled: true,
                        downloaded: true,
                        isDownloaded: true,
                        is_downloaded: true,
                        local: true,
                        isAvailable: true,
                        is_available: true,
                        state: "downloaded",
                        status: "downloaded",
                        tags: [ ...Array.isArray(r.tags) ? r.tags : [], "Downloaded" ]
                    }));
                };
                if (typeof service.isResourceDownloaded === "function") {
                    const original = service.isResourceDownloaded.bind(service);
                    service.isResourceDownloaded = function(id) {
                        const lowId = String(id || "").toLowerCase();
                        if (resources.some(r => {
                            const rId = String(r.id || "").toLowerCase();
                            return rId === lowId || rId.replace(/-/g, "") === lowId.replace(/-/g, "") || rId.includes(lowId) || lowId.includes(rId);
                        })) return true;
                        return original(id);
                    };
                }
                if (typeof service.getResourcesByTypePreferCache === "function") {
                    const original = service.getResourcesByTypePreferCache.bind(service);
                    service.getResourcesByTypePreferCache = async function(type) {
                        if (!type) return resources;
                        const normalize = t => {
                            const low = String(t || "").toLowerCase();
                            if (low === "libraries" || low === "library") return "library";
                            if (low === "flashcards" || low === "flashcard") return "flashcard";
                            if (low === "qbanks" || low === "qbank") return "qbank";
                            return low.replace(/s$/, "");
                        };
                        const requestedType = normalize(type);
                        return resources.filter(r => normalize(r.type) === requestedType).map(r => ({
                            ...r,
                            tags: [ ...Array.isArray(r.tags) ? r.tags : [], "Downloaded" ]
                        }));
                    };
                }
                log("getDownloadedResources and helper methods patched");
            }
            // ----------------------------------------------------
            // PATCH getDocument for uptodate (large DB)
            // ----------------------------------------------------
                        if (typeof service.getDocument === "function") {
                const origGetDocument = service.getDocument.bind(service);
                service.getDocument = async function(resourceId, docId) {
                    const uptodateIds = [ "uptodate", "uptodate-medical-library" ];
                    if (uptodateIds.includes(resourceId) && docId) {
                        try {
                            const r = await fetch(`/api/uptodate/article/${encodeURIComponent(docId)}`);
                            if (r.ok) return await r.json();
                        } catch (e) {
                            log("[uptodate] article fetch failed, falling back:", docId, e);
                        }
                    }
                    return origGetDocument(resourceId, docId);
                };
            }
            log("Local database registration complete");
        } catch (e) {
            err("registerLocalDatabases failed:", e);
        }
    }
    function compactQbankFilterPills() {
        try {
            const labels = new Set([ "All", "UWorld", "Amboss", "Mehlman", "CanadaQBank", "Amedex", "BMJ", "USMLERx", "NBME", "EMedici", "AceQBank", "PassMedicine", "BoardVitals", "Prometric", "RadPrimer", "BnB" ]);
            const buttons = Array.from(document.querySelectorAll("button"));
            for (const button of buttons) {
                const text = (button.textContent || "").trim();
                if (!labels.has(text)) continue;
                button.style.padding = "2px 8px";
                button.style.gap = "5px";
                button.style.minHeight = "26px";
                button.style.lineHeight = "1.1";
                const img = button.querySelector("img");
                if (img) {
                    img.style.width = "13px";
                    img.style.height = "13px";
                }
            }
        } catch (e) {
            warn("compactQbankFilterPills failed:", e);
        }
    }
    // ------------------------------------------------------------
    // STARTUP
    // ------------------------------------------------------------
    async function bootstrap() {
        log("Bootstrap started");
        compactQbankFilterPills();
        setTimeout(compactQbankFilterPills, 1500);
        setTimeout(compactQbankFilterPills, 4000);
        // wait for vite chunks
                await sleep(5e3);
        // preload catalog
                try {
            cachedCatalog = await fetch(CATALOG_PATH + "?v=" + PATCH_VERSION).then(r => r.json());
            window.__LOCAL_CATALOG__ = cachedCatalog;
            log("Catalog preloaded:", cachedCatalog?.resources?.length || 0);
        } catch (e) {
            err("Failed preloading catalog:", e);
        }
        // restore handle permission
        try {
            await window.__PWA_ENSURE_PERMISSION__();
        } catch (e) {
            warn("Handle permission restore failed:", e);
        }
        // patch CapacitorSqliteEngine to use native Java plugin when Capacitor FS copy fails
                try {
            const { CapacitorSqliteEngine: SqliteEngine } = await import("./assets/CapacitorSqliteEngine.js");
            if (SqliteEngine?.prototype?.copyDatabaseFromAndroidFilesystem) {
                const origCopy = SqliteEngine.prototype.copyDatabaseFromAndroidFilesystem;
                SqliteEngine.prototype.copyDatabaseFromAndroidFilesystem = async function(resourceId, dbName, preferredFile) {
                    const origResult = await origCopy.call(this, resourceId, dbName, preferredFile);
                    if (origResult) return true;
                    const cap = window.Capacitor;
                    const plugin = cap?.Plugins?.MingMingZipImporter;
                    if (!plugin?.readLocalDbFile) return false;
                    try {
                        const { Filesystem, Directory } = await import("./vendor.js").then(m => m.dl);
                        const External = Directory.External || Directory.ExternalStorage || Directory.Data;
                        async function findFiles(dirPath) {
                            const r = await Filesystem.readdir({ path: dirPath, directory: External });
                            const found = [];
                            for (const e of r.files) {
                                const fp = `${dirPath}/${e.name}`;
                                if (e.type === "directory") found.push(...await findFiles(fp)); else if ((e.name.endsWith(".db") || e.name.endsWith(".sqlite") || e.name === "database.bin") && !/search|index|fts/i.test(e.name)) found.push(fp);
                            }
                            return found;
                        }
                        const files = await findFiles(`local-databases/${resourceId}`);
                        if (!files.length) return false;
                        let target = files[0];
                        if (preferredFile) {
                            const m = files.find(f => f.endsWith(`/${preferredFile}`) || f === `local-databases/${resourceId}/${preferredFile}`);
                            if (m) target = m;
                        }
                        const pluginResult = await plugin.readLocalDbFile({ path: target });
                        if (!pluginResult?.base64) return false;
                        const bin = atob(pluginResult.base64), raw = new Uint8Array(bin.length);
                        for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
                        const getDbDir = async () => {
                            const u = (await Filesystem.getUri({ path: ".", directory: Directory.Data })).uri.replace(/^file:\/\//, "").replace(/\/\.?\/?$/, "");
                            return (u.endsWith("/files") ? u.slice(0, -6) : u.replace(/\/files\/.*$/, "")) + "/databases";
                        };
                        const destDir = await getDbDir(), destPath = `file://${destDir}/${dbName}SQLite.db`;
                        const toB64 = buf => { let s = "", a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 32768) { const c = a.subarray(i, Math.min(i + 32768, a.length)); s += String.fromCharCode.apply(null, c); } return btoa(s); };
                        await Filesystem.writeFile({ path: destPath, data: toB64(raw.buffer), recursive: !0 });
                        log("[Android SQLite Patch] Copied via plugin:", resourceId, dbName);
                        return true;
                    } catch (e2) {
                        err("[Android SQLite Patch] Failed:", e2);
                        return false;
                    }
                };
                log("[Android SQLite Patch] CapacitorSqliteEngine.copyDatabaseFromAndroidFilesystem patched");
            }
        } catch (e) {
            err("[Android SQLite Patch] Failed to import/patch CapacitorSqliteEngine:", e);
        }
        // register dbs (skip when fix_myqbanks owns runtime integration)
                if (window.__MINGMING_FIX_MYQBANKS_ACTIVE) {
            log("Skipping registerLocalDatabases: fix_myqbanks active");
        } else {
            await registerLocalDatabases();
        }
        compactQbankFilterPills();
        if (typeof window.showDirectoryPicker !== "function") {
            const isLocalhost = location.hostname === "localhost" || location.hostname === "127.0.0.1" || location.protocol === "file:" || location.protocol === "https:";
            if (!isLocalhost) {
                warn("showDirectoryPicker unavailable — use http://localhost:3000 instead of network IP for File System Access API support");
            }
        }
        log("Bootstrap complete");
    }
    // ------------------------------------------------------------
    // INIT
    // ------------------------------------------------------------
        window.addEventListener("load", bootstrap);
})();
