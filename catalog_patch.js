/**
 * catalog_patch.js - Patches the Download subtab to show qbanks from catalog.json
 *
 * This version is updated to mark local resources as 'isDownloaded: true'
 * so they appear in 'My Libraries' instead of the download section.
 */
(function() {
    "use strict";
    console.log("[MingMing PWA] catalog_patch.js loaded");
    let _catalogCache = null;
    let _catalogLoadPromise = null;
    let _alreadyPatched = false;
    async function loadCatalogData() {
        if (_catalogCache) return _catalogCache;
        if (_catalogLoadPromise) return _catalogLoadPromise;
        _catalogLoadPromise = (async () => {
            try {
                const resp = await fetch("./catalog.json");
                if (!resp.ok) throw new Error("Failed to load catalog.json: " + resp.status);
                const data = await resp.json();
                const resources = data.resources || [];
                const transformed = resources.map(r => ({
                    id: r.id,
                    resourceId: r.id,
                    name: r.display_name || r.name,
                    display_name: r.display_name || r.name,
                    description: r.description || "",
                    category: r.category || "question-banks",
                    type: r.type || "qbank",
                    version: r.version || "1.0",
                    size: r.size_bytes || r.size || 0,
                    size_bytes: r.size_bytes || r.size || 0,
                    storage_path: r.storage_path || "",
                    tags: [ ...Array.isArray(r.tags) ? r.tags : [], "Downloaded" ],
                    subscription_tier: "free",
                    requiredSubscription: "free",
                    is_featured: r.is_featured || r.isFeatured || false,
                    isFeatured: r.isFeatured || r.is_featured || false,
                    thumbnail_url: r.thumbnail_url || r.thumbnailUrl || null,
                    thumbnailUrl: r.thumbnailUrl || r.thumbnail_url || null,
                    releaseDate: r.releaseDate || "",
                    lastUpdated: r.lastUpdated || "",
                    content_count: r.content_count || r.contentCount || 0,
                    contentCount: r.contentCount || r.content_count || 0,
                    md5: r.md5 || "",
                    remoteUrl: r.remoteUrl || r.storage_path || "",
                    // MARK AS DOWNLOADED IF LOCAL
                    isDownloaded: true,
                    downloaded: true,
                    downloadStatus: "downloaded",
                    status: "downloaded",
                    installed: true,
                    isInstalled: true,
                    downloadedVersion: r.version || "1.0",
                    localSize: r.size_bytes || r.size || 0,
                    lastAccessed: (new Date).toISOString(),
                    downloadedAt: (new Date).toISOString(),
                    needsUpdate: false,
                    canDownload: true
                }));
                _catalogCache = transformed;
                console.log("[MingMing PWA] Catalog data loaded (marked as downloaded):", transformed.length);
                return transformed;
            } catch (e) {
                console.error("[MingMing PWA] Failed to load catalog:", e);
                _catalogLoadPromise = null;
                return [];
            }
        })();
        return _catalogLoadPromise;
    }
    async function getMockCatalogResponse() {
        const resources = await loadCatalogData();
        return {
            resources: resources,
            userSubscription: "premium",
            featuredResources: resources.filter(r => r.isFeatured),
            newResources: []
        };
    }
    async function prePopulateCatalogCache() {
        try {
            const resources = await loadCatalogData();
            const cacheData = {
                data: {
                    resources: resources,
                    userSubscription: "premium",
                    featuredResources: resources.filter(r => r.isFeatured),
                    newResources: []
                },
                timestamp: Date.now()
            };
            const userId = localStorage.getItem("MM_user_id") || "local-user-001";
            const cacheKey = "resource_catalog_cache_" + userId;
            localStorage.setItem(cacheKey, JSON.stringify(cacheData));
            localStorage.setItem("resource_catalog_cache_local-user-001", JSON.stringify(cacheData));
            if (window.__catalogServiceInstance) {
                window.__catalogServiceInstance.catalogCache = {
                    data: cacheData.data,
                    timestamp: Date.now()
                };
            }
        } catch (e) {
            console.error("[MingMing PWA] Failed to pre-populate catalog cache:", e);
        }
    }
    prePopulateCatalogCache();
    if (!window.__catalogFetchPatched) {
        const originalFetch = window.fetch;
        window.fetch = async function(...args) {
            const url = args[0]?.toString() || "";
            if (url.includes("catalog") || url.includes("resources/catalog")) {
                const catalogResp = await getMockCatalogResponse();
                return new Response(JSON.stringify(catalogResp), {
                    status: 200,
                    headers: {
                        "Content-Type": "application/json"
                    }
                });
            }
            return originalFetch.apply(this, args);
        };
        window.__catalogFetchPatched = true;
    }
    function patchGetCatalogOnInstance(obj) {
        if (!obj || typeof obj !== "object") return false;
        if (typeof obj.getCatalog !== "function") return false;
        obj.getCatalog = async function(forceRefresh) {
            const resources = await loadCatalogData();
            const response = {
                resources: resources,
                userSubscription: "premium",
                featuredResources: resources.filter(r => r.isFeatured),
                newResources: []
            };
            if (obj.catalogCache !== undefined) {
                obj.catalogCache = {
                    data: response,
                    timestamp: Date.now()
                };
            }
            return response;
        };
        if (typeof obj.getCatalogPreferCache === "function") {
            obj.getCatalogPreferCache = async function() {
                return await this.getCatalog();
            };
        }
        if (typeof obj.getDownloadableResources === "function") {
            obj.getDownloadableResources = async function(filter) {
                const catalogResp = await this.getCatalog();
                return catalogResp.resources || [];
            };
        }
        if (typeof obj.getDownloadableResourcesPreferCache === "function") {
            obj.getDownloadableResourcesPreferCache = async function(filter) {
                return await this.getDownloadableResources(filter);
            };
        }
        if (typeof obj.getResources === "function") {
            obj.getResources = async function(filter) {
                const resources = await loadCatalogData();
                return resources;
            };
        }
        if (typeof obj.getResourcesPreferCache === "function") {
            obj.getResourcesPreferCache = async function(filter) {
                const resources = await loadCatalogData();
                return resources;
            };
        }
        if (typeof obj.getDownloadedResources === "function") {
            obj.getDownloadedResources = async function() {
                const resources = await loadCatalogData();
                return resources;
            };
        }
        if (typeof obj.checkForUpdates === "function") {
            obj.checkForUpdates = async function() {
                return [];
            };
        }
        console.log("[MingMing PWA] UnifiedResourceManager methods patched in catalog_patch.js!");
        return true;
    }
    function searchAndPatch() {
        if (_alreadyPatched) return true;
        let patched = false;
        for (const key of Object.keys(window)) {
            try {
                const val = window[key];
                if (val && typeof val === "object" && typeof val.getCatalog === "function") {
                    patched = patchGetCatalogOnInstance(val);
                    if (patched) break;
                }
                if (val && typeof val === "object") {
                    for (const prop of Object.keys(val)) {
                        try {
                            const nested = val[prop];
                            if (nested && typeof nested === "object" && typeof nested.getCatalog === "function") {
                                patched = patchGetCatalogOnInstance(nested);
                                if (patched) break;
                            }
                        } catch (e) {}
                    }
                }
                if (patched) break;
            } catch (e) {}
        }
        if (patched) _alreadyPatched = true;
        return patched;
    }
    searchAndPatch();
    setTimeout(searchAndPatch, 2e3);
    setTimeout(searchAndPatch, 5e3);
    window.addEventListener("catalogRefreshed", () => {
        _catalogCache = null;
        _catalogLoadPromise = null;
        loadCatalogData();
    });
})();