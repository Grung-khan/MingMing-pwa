/**
 * profile-db-refresh.js
 * 
 * Removes the "Sound Settings" card from ProfilePage.
 * Injects a "Local Database" section with a "Refresh Databases" button
 * and a "Theme" section with a theme dropdown after the Access Status card.
 */
(function() {
    "use strict";
    const SECTION_ID = "mingming-local-db-section";
    const THEME_SECTION_ID = "mingming-theme-section";
    const AI_SECTION_ID = "mingming-ai-section";
    const THEMES = [ [ "light", "Light" ], [ "dark", "Dark" ], [ "surgical-scrub", "Surgical Scrub" ], [ "petri-dish", "Petri Dish" ], [ "biohazard", "Biohazard" ], [ "champion-gold", "Champion Gold" ], [ "neon-virus", "Neon Virus" ] ];
    let injected = false;
    let themeInjected = false;
    function ensureProfileCardWidthStyle() {
        if (document.getElementById("mingming-profile-card-width-style")) return;
        const style = document.createElement("style");
        style.id = "mingming-profile-card-width-style";
        style.textContent = ".mm-profile-width-scope{" + "max-width:min(100%,48rem)!important;" + "margin-left:auto!important;" + "margin-right:auto!important;" + "}" + '.mm-profile-width-scope [class*="rounded-2xl"],.mm-profile-width-scope [class*="rounded-xl"]{' + "width:100%!important;" + "max-width:min(100%,44rem)!important;" + "margin-left:auto!important;" + "margin-right:auto!important;" + "}" + '@media (max-width:768px){.mm-profile-width-scope,.mm-profile-width-scope [class*="rounded-2xl"],.mm-profile-width-scope [class*="rounded-xl"]{max-width:100%!important;}}';
        document.head.appendChild(style);
    }
    function applyProfileWidthScope() {
        const headings = Array.from(document.querySelectorAll("h1,h2,h3"));
        const profileHeading = headings.find(el => {
            const t = (el.textContent || "").trim();
            return t === "User Settings" || t === "Profile & Settings";
        });
        if (!profileHeading) return;
        let scope = profileHeading.closest('[class*="max-w-"]') || profileHeading.closest('[class*="mx-auto"]') || profileHeading.closest('[class*="px-4"]') || profileHeading.parentElement;
        if (!scope) return;
        scope.classList.add("mm-profile-width-scope");
    }
    async function refreshLocalDatabases() {
        try {
            localStorage.removeItem("mingming_qbank_metadata_cache");
            localStorage.removeItem("MM_resource_catalog_cache");
            for (const key of Object.keys(localStorage)) {
                if (key.startsWith("resource_catalog_cache_")) {
                    localStorage.removeItem(key);
                }
            }
            localStorage.removeItem("MM_imported_resources_catalog");
        } catch (_) {}
        try {
            const cap = window.Capacitor;
            const plugin = cap && cap.Plugins && (cap.Plugins.MingMingZipImporter || cap.Plugins.DatabaseZipImporter || cap.Plugins.ZipImporter);
            if (plugin && typeof plugin.listLocalDatabases === "function" && window.MingMingZipImporter && typeof window.MingMingZipImporter.registerResources === "function") {
                const result = await plugin.listLocalDatabases();
                const resources = Array.isArray(result && result.resources) ? result.resources : [];
                const registered = window.MingMingZipImporter.registerResources(resources);
                if (registered && registered.changed && typeof plugin.restartApp === "function") {
                    window.dispatchEvent(new CustomEvent("mingming-local-databases-refresh"));
                    await plugin.restartApp();
                    return;
                }
            }
        } catch (_) {}
        window.dispatchEvent(new CustomEvent("mingming-local-databases-refresh"));
        setTimeout(() => window.location.reload(), 400);
    }
    function injectSection() {
        if (document.getElementById(SECTION_ID)) {
            injected = true;
            return;
        }
        // Find the Access Status section heading (subscription card)
                const allH2 = Array.from(document.querySelectorAll("h2"));
        const targetHeading = allH2.find(el => el.textContent.trim() === "Access Status");
        if (!targetHeading) return;
        // Find the parent card container (rounded-2xl)
                const targetCard = targetHeading.closest('[class*="rounded-2xl"]');
        if (!targetCard) return;
        // Get the same classes as other cards
                const cardClasses = targetCard.className;
        // Create the new section
                const section = document.createElement("div");
        section.id = SECTION_ID;
        section.className = cardClasses;
        section.style.marginTop = "24px";
        section.innerHTML = `\n      <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">\n        <svg style="width:32px;height:32px;color:var(--accent-primary);" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n          <path d="M21.5 2v6h-6"></path>\n          <path d="M2.5 22v-6h6"></path>\n          <path d="M2.5 11.5a19 19 0 0 1 18.772-9"></path>\n          <path d="M21.5 12.5a19 19 0 0 1-18.772 9"></path>\n        </svg>\n        <h2 style="font-size:1.5rem;font-weight:700;color:var(--text-primary);">Local Database</h2>\n      </div>\n      <div style="display:flex;flex-direction:column;gap:16px;">\n        <p style="font-size:0.875rem;color:var(--text-secondary);">Refresh the local database index to detect newly added databases.</p>\n        <button type="button" id="mingming-refresh-db-btn" style="width:100%;padding:12px 16px;background:var(--accent-primary);color:white;font-weight:600;border-radius:12px;border:none;cursor:pointer;transition:all 200ms ease-out;display:flex;align-items:center;justify-content:center;gap:8px;">\n          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;">\n            <path d="M21.5 2v6h-6"></path>\n            <path d="M2.5 22v-6h6"></path>\n            <path d="M2.5 11.5a19 19 0 0 1 18.772-9"></path>\n            <path d="M21.5 12.5a19 19 0 0 1-18.772 9"></path>\n          </svg>\n          Refresh Databases\n        </button>\n        <button type="button" id="mingming-import-db-zip-btn" style="width:100%;padding:12px 16px;background:var(--bg-primary);color:var(--text-primary);font-weight:600;border-radius:12px;border:1px solid var(--border-color);cursor:pointer;transition:all 200ms ease-out;display:flex;align-items:center;justify-content:center;gap:8px;">\n          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;">\n            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>\n            <polyline points="7 10 12 15 17 10"></polyline>\n            <line x1="12" y1="15" x2="12" y2="3"></line>\n          </svg>\n          <span id="mingming-import-db-zip-label">Import Database ZIP</span>\n        </button>\n        <p id="mingming-import-db-zip-msg" style="display:none;font-size:0.8rem;color:var(--text-secondary);"></p>\n      </div>\n    `;
        // Insert after the Access Status section
                targetCard.parentNode.insertBefore(section, targetCard.nextSibling);
        // Add click handler
                const btn = document.getElementById("mingming-refresh-db-btn");
        if (btn) {
            btn.addEventListener("click", refreshLocalDatabases);
        }
        const importBtn = document.getElementById("mingming-import-db-zip-btn");
        const importMsg = document.getElementById("mingming-import-db-zip-msg");
        const label = document.getElementById("mingming-import-db-zip-label");
        if (label && !window.electronAPI && !window.Capacitor?.Plugins?.MingMingZipImporter && window.__PWA_HANDLE_STORE__) {
            label.textContent = "Select Folder for Local Databases";
            label.title = "Open Folder dialog to select local databases folder on disk";
        } else if (label) {
            label.textContent = "Import Database ZIP";
        }
        if (importBtn) {
            importBtn.addEventListener("click", async function() {
                const setMsg = function(text, color) {
                    if (!importMsg) return;
                    importMsg.style.display = "block";
                    importMsg.textContent = text;
                    importMsg.style.color = color || "var(--text-secondary)";
                };
                if (!window.MingMingZipImporter || typeof window.MingMingZipImporter.importFromPicker !== "function") {
                    setMsg("ZIP importer is not available in this build.", "var(--incorrect,#ef4444)");
                    return;
                }
                importBtn.disabled = true;
                importBtn.style.opacity = "0.7";
                setMsg("Starting import…", "var(--text-secondary)");
                // Progress callback for webkitdirectory IndexedDB copy phase (Safari/iOS)
                window.__PWA_ON_IMPORT_PROGRESS__ = function(state) {
                    if (!importMsg) return;
                    importMsg.style.display = "block";
                    if (state.phase === "importing") {
                        importMsg.textContent = state.detail || "Importing…";
                        importMsg.style.color = "var(--text-secondary)";
                    } else if (state.phase === "scanning") {
                        importMsg.textContent = "Scanning folder…";
                        importMsg.style.color = "var(--text-secondary)";
                    } else if (state.phase === "copying") {
                        const pct = state.total > 0 ? Math.round(state.done / state.total * 100) : 0;
                        const fileLabel = state.currentFile ? " (" + state.currentFile.split("/").pop() + ")" : "";
                        const mbDone = state.doneBytes ? Math.round(state.doneBytes / 1048576) : 0;
                        const mbTotal = state.totalBytes ? Math.round(state.totalBytes / 1048576) : 0;
                        importMsg.textContent = "Copying " + state.done + "/" + state.total + fileLabel + " — " + pct + "%" + (mbTotal > 0 ? " (" + mbDone + "/" + mbTotal + " MB)" : "");
                        importMsg.style.color = "var(--text-secondary)";
                    }
                };
                try {
                    const result = await window.MingMingZipImporter.importFromPicker();
                    window.__PWA_ON_IMPORT_PROGRESS__ = null;
                    const count = result && result.count ? result.count : 0;
                    setMsg(count > 0 ? "Imported " + count + " resource(s). Refreshing..." : "No resources imported.", count > 0 ? "var(--accent-primary)" : "var(--incorrect,#ef4444)");
                    if (count > 0) {
                        window.dispatchEvent(new CustomEvent("mingming-local-databases-refresh"));
                        setTimeout(() => window.location.reload(), 450);
                    }
                } catch (err) {
                    window.__PWA_ON_IMPORT_PROGRESS__ = null;
                    const raw = err && err.message ? err.message : "Failed to import ZIP package.";
                    let msg = raw;
                    if (raw.includes("USER_CANCELLED")) msg = "Import cancelled.";
                    if (raw.includes("ZIP_STRUCTURE_INVALID")) msg = "Invalid ZIP structure. ZIP must contain one top-level folder.";
                    if (raw.includes("NO_DATABASE_FILE_FOUND")) msg = "No .db/.sqlite/.sqlite3/.bin file found in ZIP.";
                    if (raw.includes("Native ZIP importer plugin is missing")) msg = "Android importer plugin is missing from this APK build.";
                    setMsg(msg, "var(--incorrect,#ef4444)");
                } finally {
                    window.__PWA_ON_IMPORT_PROGRESS__ = null;
                    importBtn.disabled = false;
                    importBtn.style.opacity = "1";
                }
            });
        }
        injected = true;
    }
    function setTheme(theme) {
        localStorage.setItem("MM_theme", theme);
        localStorage.setItem("mingming_theme", theme);
        document.documentElement.setAttribute("data-theme", theme);
        window.dispatchEvent(new StorageEvent("storage", {
            key: "MM_theme",
            newValue: theme
        }));
    }
    function injectThemeSection() {
        if (document.getElementById(THEME_SECTION_ID)) {
            themeInjected = true;
            return;
        }
        // Insert right after the Local Database section (or after Access Status if not found)
                const dbSection = document.getElementById(SECTION_ID);
        let anchor;
        if (dbSection) {
            anchor = dbSection;
        } else {
            const allH2 = Array.from(document.querySelectorAll("h2"));
            const status = allH2.find(el => el.textContent.trim() === "Access Status");
            if (!status) return;
            anchor = status.closest('[class*="rounded-2xl"]');
            if (!anchor) return;
        }
        const currentTheme = localStorage.getItem("MM_theme") || document.documentElement.getAttribute("data-theme") || "light";
        const cardClasses = anchor.className;
        const section = document.createElement("div");
        section.id = THEME_SECTION_ID;
        section.className = cardClasses;
        section.style.marginTop = "24px";
        section.innerHTML = `\n      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">\n        <svg style="width:32px;height:32px;color:var(--accent-primary);" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n          <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"></circle>\n          <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"></circle>\n          <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"></circle>\n          <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"></circle>\n          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path>\n        </svg>\n        <h2 style="font-size:1.5rem;font-weight:700;color:var(--text-primary);">Theme</h2>\n      </div>\n      <div style="display:flex;flex-direction:column;gap:12px;">\n        <select id="mingming-theme-select" style="width:100%;padding:12px 14px;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-color);border-radius:12px;font-size:14px;outline:none;cursor:pointer;">\n          ${THEMES.map(([value, label]) => `<option value="${value}" ${value === currentTheme ? "selected" : ""}>${label}</option>`).join("")}\n        </select>\n      </div>\n    `;
        anchor.parentNode.insertBefore(section, anchor.nextSibling);
        const select = document.getElementById("mingming-theme-select");
        if (select) {
            select.addEventListener("change", function() {
                setTheme(this.value);
                // Update selected state visually in local-menu dropdown too if open
                        });
        }
        themeInjected = true;
    }
    function getAiSettings() {
        try {
            const v = localStorage.getItem("MM_ai_settings");
            return v ? JSON.parse(v) : {
                enabled: false,
                apiKey: "",
                additionalApiKeys: []
            };
        } catch (_) {
            return {
                enabled: false,
                apiKey: "",
                additionalApiKeys: []
            };
        }
    }
    function saveAiSettings(settings) {
        localStorage.setItem("MM_ai_settings", JSON.stringify(settings));
    }
    function injectAISection() {
        if (document.getElementById(AI_SECTION_ID)) return;
        // Find "Data Backup" heading as anchor — insert AI section before it
                const allHeadings = Array.from(document.querySelectorAll("h2, h3, h4, h5, h6"));
        const backupHeading = allHeadings.find(function(el) {
            return el.textContent.trim() === "Data Backup";
        });
        if (!backupHeading) return;
        // The Data Backup heading is inside a card; we want to insert before its outermost rounded-2xl
                var backupCard = backupHeading.closest('[class*="rounded-2xl"]');
        if (!backupCard) return;
        const cardClasses = backupCard.className;
        const settings = getAiSettings();
        const currentKey = settings.apiKey || "";
        const currentEnabled = settings.enabled || false;
        var section = document.createElement("div");
        section.id = AI_SECTION_ID;
        section.className = cardClasses;
        section.style.marginTop = "24px";
        section.innerHTML = '<div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">' + '<span style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#3b82f6,#8b5cf6);display:flex;align-items:center;justify-content:center;color:#fff;font-size:16px;font-weight:bold;">AI</span>' + '<h2 style="font-size:1.5rem;font-weight:700;color:var(--text-primary);">AI Features</h2>' + "</div>" + '<div style="display:flex;flex-direction:column;gap:16px;max-width:32rem;">' + '<div style="display:flex;align-items:center;justify-content:space-between;">' + '<div style="display:flex;align-items:center;gap:12px;">' + '<span id="mm-ai-status-icon" style="width:40px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.2rem;font-weight:700;background:' + (currentEnabled ? "var(--accent-primary)" : "var(--bg-secondary)") + ";color:" + (currentEnabled ? "#fff" : "var(--text-secondary)") + ";border:" + (currentEnabled ? "none" : "1px solid var(--border-color)") + ';">' + (currentEnabled ? "ON" : "OFF") + "</span>" + "<div>" + '<div style="color:var(--text-primary);font-weight:500;">AI Features</div>' + '<div style="color:var(--text-secondary);font-size:0.875rem;">' + (currentEnabled ? "Enabled" : "Disabled") + "</div>" + "</div>" + "</div>" + '<label id="mm-ai-toggle-label" style="position:relative;display:inline-block;width:44px;height:24px;flex-shrink:0;cursor:pointer;">' + '<input id="mm-ai-toggle-input" type="checkbox" ' + (currentEnabled ? "checked" : "") + ' style="display:none;">' + '<span id="mm-ai-toggle-slider" style="position:absolute;inset:0;border-radius:12px;background:' + (currentEnabled ? "var(--accent-primary)" : "rgba(156,163,175,0.4)") + ';transition:background 0.2s;"></span>' + '<span id="mm-ai-toggle-knob" style="position:absolute;top:2px;left:' + (currentEnabled ? "22px" : "2px") + ';width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.2);transition:left 0.2s;"></span>' + "</label>" + "</div>" + '<div style="display:flex;flex-direction:column;gap:8px;">' + '<div style="display:flex;align-items:center;justify-content:space-between;">' + '<label style="font-size:0.875rem;font-weight:500;color:var(--text-primary);">Google Gemini API Key</label>' + "</div>" + '<div style="display:flex;gap:8px;">' + '<div style="position:relative;flex:1;">' + '<input id="mm-ai-key-input" type="password" value="' + currentKey.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + '" placeholder="AIzaSy..." style="width:100%;padding:10px 12px;padding-right:40px;border-radius:8px;font-size:0.875rem;outline:none;background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border-color);transition:border-color 0.2s;box-sizing:border-box;">' + '<button id="mm-ai-toggle-vis" type="button" style="position:absolute;right:4px;top:50%;transform:translateY(-50%);width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:none;border-radius:6px;cursor:pointer;color:var(--text-secondary);background:transparent;">' + '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>' + "</button>" + "</div>" + '<button id="mm-ai-manage-keys" type="button" title="Additional API keys" style="width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid var(--border-color);cursor:pointer;color:var(--accent-primary);background:var(--bg-secondary);flex-shrink:0;">' + '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>' + "</button>" + "</div>" + '<div style="display:flex;align-items:center;gap:8px;padding-top:4px;">' + '<button id="mm-ai-save-btn" type="button" style="padding:6px 12px;border-radius:6px;font-size:0.75rem;font-weight:600;border:none;cursor:pointer;background:var(--accent-primary);color:#fff;">Save</button>' + '<button id="mm-ai-clear-btn" type="button" style="padding:6px 12px;border-radius:6px;font-size:0.75rem;font-weight:600;border:none;cursor:pointer;color:var(--incorrect,#ef4444);background:transparent;">Clear</button>' + '<span id="mm-ai-saved-msg" style="font-size:0.75rem;color:var(--accent-primary);display:none;">Saved</span>' + "</div>" + "</div>" + '<div style="font-size:0.75rem;line-height:1.5;border-radius:8px;padding:12px;background:var(--bg-secondary);color:var(--text-secondary);">' + '<p style="font-weight:500;margin-bottom:4px;color:var(--text-primary);">How to get a free API key:</p>' + '<ol style="list-style:decimal;padding-left:1.25rem;margin:0;display:flex;flex-direction:column;gap:2px;">' + '<li>Go to <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="color:var(--accent-primary);text-decoration:underline;">aistudio.google.com/apikey</a></li>' + "<li>Sign in with your Google account</li>" + '<li>Click "Create API Key" and copy it</li>' + "<li>Paste it above and click Save</li>" + "</ol>" + '<p style="margin-top:8px;font-size:0.625rem;opacity:0.7;">Your API key is stored locally on this device only and never sent to our servers.</p>' + "</div>" + "</div>";
        backupCard.parentNode.insertBefore(section, backupCard);
        var helpHeading = Array.from(section.querySelectorAll("p")).find(function(el) {
            return (el.textContent || "").trim() === "How to get a free API key:";
        });
        if (helpHeading && helpHeading.parentNode) {
            helpHeading.parentNode.remove();
        }
        // Wire up toggle
                var toggleInput = document.getElementById("mm-ai-toggle-input");
        var toggleSlider = document.getElementById("mm-ai-toggle-slider");
        var toggleKnob = document.getElementById("mm-ai-toggle-knob");
        if (toggleInput) {
            toggleInput.addEventListener("change", function() {
                var on = toggleInput.checked;
                toggleSlider.style.background = on ? "var(--accent-primary)" : "rgba(156,163,175,0.4)";
                toggleKnob.style.left = on ? "22px" : "2px";
                var s = getAiSettings();
                s.enabled = on;
                s.apiKey = s.apiKey || "";
                saveAiSettings(s);
                // Update status text
                                var parentRow = toggleInput.closest('div[style*="justify-content:space-between"]');
                if (parentRow) {
                    var statusEls = parentRow.querySelectorAll('div[style*="color:var(--text-secondary)"]');
                    if (statusEls.length > 0) statusEls[statusEls.length - 1].textContent = on ? "Enabled" : "Disabled";
                }
            });
        }
        // Wire up visibility toggle
                var toggleVisBtn = document.getElementById("mm-ai-toggle-vis");
        var keyInput = document.getElementById("mm-ai-key-input");
        if (toggleVisBtn && keyInput) {
            toggleVisBtn.addEventListener("click", function() {
                var isPassword = keyInput.type === "password";
                keyInput.type = isPassword ? "text" : "password";
            });
        }
        // Wire up Save
                var saveBtn = document.getElementById("mm-ai-save-btn");
        var savedMsg = document.getElementById("mm-ai-saved-msg");
        if (saveBtn && keyInput) {
            saveBtn.addEventListener("click", function() {
                var key = keyInput.value.trim();
                var s = getAiSettings();
                s.apiKey = key;
                s.enabled = !!key && key.length > 10;
                if (!key) s.enabled = false;
                saveAiSettings(s);
                savedMsg.style.display = "inline";
                setTimeout(function() {
                    savedMsg.style.display = "none";
                }, 2e3);
                // Sync toggle state
                                if (toggleInput) {
                    toggleInput.checked = s.enabled;
                    toggleSlider.style.background = s.enabled ? "var(--accent-primary)" : "rgba(156,163,175,0.4)";
                    toggleKnob.style.left = s.enabled ? "22px" : "2px";
                }
            });
        }
        // Wire up Clear
                var clearBtn = document.getElementById("mm-ai-clear-btn");
        if (clearBtn && keyInput) {
            clearBtn.addEventListener("click", function() {
                keyInput.value = "";
                var s = getAiSettings();
                s.apiKey = "";
                s.enabled = false;
                saveAiSettings(s);
                if (toggleInput) {
                    toggleInput.checked = false;
                    toggleSlider.style.background = "rgba(156,163,175,0.4)";
                    toggleKnob.style.left = "2px";
                }
            });
        }
    }
    function tryInjectAll() {
        ensureProfileCardWidthStyle();
        applyProfileWidthScope();
        injectSection();
        if (injected) injectThemeSection();
        injectAISection();
    }
    // Use MutationObserver to watch for ProfilePage rendering.
    // Observe document.documentElement (<html>) because this script runs
    // inside <head> before <body> is parsed. document.body would be null.
        const observer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            if (mutation.addedNodes.length > 0) {
                tryInjectAll();
                if (injected && themeInjected && document.getElementById(AI_SECTION_ID)) break;
            }
        }
    });
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
    // Also retry periodically for 15 seconds (covers lazy-loaded ProfilePage)
        let retries = 0;
    const retryInterval = setInterval(() => {
        tryInjectAll();
        retries++;
        if (retries > 30 || injected && themeInjected && document.getElementById(AI_SECTION_ID)) clearInterval(retryInterval);
    }, 500);
    // Cleanup on page unload
        window.addEventListener("beforeunload", () => {
        observer.disconnect();
        clearInterval(retryInterval);
    });
    window.MingMingProfileDbRefresh = {
        inject: injectSection,
        refresh: refreshLocalDatabases,
        injectTheme: injectThemeSection,
        setTheme: setTheme,
        injectAI: injectAISection,
        getAiSettings: getAiSettings,
        saveAiSettings: saveAiSettings
    };
})();
