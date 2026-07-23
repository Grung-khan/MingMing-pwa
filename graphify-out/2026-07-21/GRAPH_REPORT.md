# Graph Report - public  (2026-07-21)

## Corpus Check
- 75 files · ~974,032 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 4586 nodes · 15704 edges · 151 communities (105 shown, 46 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 2097 edges (avg confidence: 0.63)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1af7d8f5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- vendor.js
- qbank.js
- r
- i
- po
- .forEach
- ui-components.js
- .then
- index.js
- va
- sqlite.worker.js
- createElement
- sqlite.worker.js
- ArticleMode.js
- UserSettings.js
- o
- xe
- UworldAdapter
- .replace
- DatabaseReaderAdapter.js
- K
- getAttribute
- fix_myqbanks.js
- .get
- settings-config.js
- no
- constructor
- sql-wasm-BuuWkxJa.js
- to
- up
- aa
- get
- SqlJsEngine
- logger
- FlashcardModeWrapper.js
- .catch
- Uge
- Lge
- sp
- .toString
- crossBankAnalysisService.js
- rr
- getStyle
- .push
- ge
- Zz
- myWorldSupabaseService.js
- u
- clamp
- concat
- JNe
- CapacitorSqliteEngine
- JPe
- _c
- Cl
- om
- Zge
- sg
- hk
- error
- waitForAuth
- tc
- od
- yl
- ._returnResult
- .add
- ene
- readScoped
- gn
- imageInterceptor.js
- dc
- .split
- manifest.json
- local-storage-service.js
- ye
- fix_images.js
- patch.js
- resource-event-emitter.js
- Pu
- il
- AdminPage.js
- flashcardProgressService.js
- Qa
- t
- un
- Eg
- Ql
- xf
- .ensureAvailable
- CacheService
- oc
- ju
- .setContext
- ul
- isSyncEnabled
- aI
- Ak
- fn
- ImageCacheService.js
- ArticleDatabaseAdapter
- bf
- .getId
- qu
- LexiDrugsDatabaseAdapter
- local-menu.js
- profile-db-refresh.js
- .renderChildren
- ap
- Df
- ro
- Gf
- ga
- wf
- FlashcardDatabaseAdapter
- fetchProgressFromSupabase
- catalog_patch.js
- e
- fp
- zb
- jf
- Jfe
- ufe
- ._verify
- fl
- zo
- addStylesFromStyleDefinition
- uf
- zf
- ErrorBoundary
- b6
- tq
- Qf
- yx
- difficulty.js
- textEncoding.js
- eu
- Ife
- pa
- check.cjs
- sw-custom.js
- pg
- Rfe
- wl
- ContentLicenseService.js
- SqlJsWorker-BR1Eo-oJ.js

## God Nodes (most connected - your core abstractions)
1. `r()` - 426 edges
2. `i()` - 285 edges
3. `o()` - 285 edges
4. `a()` - 193 edges
5. `e()` - 162 edges
6. `ya()` - 142 edges
7. `nn()` - 124 edges
8. `xe` - 113 edges
9. `c()` - 102 edges
10. `u()` - 85 edges

## Surprising Connections (you probably didn't know these)
- `lt()` --indirect_call--> `B()`  [INFERRED]
  public/assets/UserSettings.js → public/assets/FlashcardViewer.js
- `ma()` --indirect_call--> `V`  [INFERRED]
  public/assets/index.js → public/assets/vendor.js
- `ya()` --indirect_call--> `Va()`  [INFERRED]
  public/assets/qbank.js → public/assets/index.js
- `fn` --indirect_call--> `Rn()`  [INFERRED]
  public/assets/qbank.js → public/assets/vendor.js
- `v()` --indirect_call--> `e()`  [INFERRED]
  public/assets/AdminPage.js → public/assets/sql-wasm-BuuWkxJa.js

## Import Cycles
- None detected.

## Communities (151 total, 46 thin omitted)

### Community 0 - "vendor.js"
Cohesion: 0.01
Nodes (144): Aee, B9, BPe(), Bz(), c7(), cB(), CD(), Cde() (+136 more)

### Community 1 - "qbank.js"
Cohesion: 0.03
Nodes (161): groupByThenFlatten(), aggregateByCategory(), classifyDiscipline(), classifySubject(), classifySystemStep1(), classifySystemStep2(), computeEPC(), computePassProbability() (+153 more)

### Community 2 - "r"
Cohesion: 0.03
Nodes (132): _0(), _6(), ACe(), ate(), B1(), Bce(), bee, cCe() (+124 more)

### Community 3 - "i"
Cohesion: 0.05
Nodes (102): c(), ia(), Ka(), la(), sa(), xa, Wa, rt() (+94 more)

### Community 4 - "po"
Cohesion: 0.03
Nodes (38): pn, as(), cs(), el(), en(), eo(), fa, fetch() (+30 more)

### Community 5 - ".forEach"
Cohesion: 0.02
Nodes (101): a4(), aae(), Ale(), ase(), aue(), b4(), Bde(), Bfe() (+93 more)

### Community 6 - "ui-components.js"
Cohesion: 0.04
Nodes (77): migrateLocalStorageKeys(), ta(), qa(), _a(), aa(), Ao, AppSidebar, AuthPage() (+69 more)

### Community 7 - ".then"
Cohesion: 0.06
Nodes (30): bk(), bo(), ck(), Di, Do(), ek(), fI(), fk() (+22 more)

### Community 8 - "index.js"
Cohesion: 0.04
Nodes (68): analyticsCache, AnalyticsPage, Pr, shuffleArray(), Je, LEGACY_KEY_MAP, SOUND_URLS, errorNotificationService (+60 more)

### Community 9 - "va"
Cohesion: 0.10
Nodes (78): formatBankName(), ArticleReader(), ContextHeader(), cr(), dr(), jt(), kr(), NotebookSidebar() (+70 more)

### Community 10 - "sqlite.worker.js"
Cohesion: 0.06
Nodes (48): initSqlJs(), TODO: Make this not declare a global if used in the browser, b(), c(), d(), De(), deserialize(), f() (+40 more)

### Community 11 - "createElement"
Cohesion: 0.04
Nodes (63): ade(), aY(), BAe(), BSe, C1(), cAe(), createElement(), cue() (+55 more)

### Community 12 - "sqlite.worker.js"
Cohesion: 0.06
Nodes (48): initSqlJs(), TODO: Make this not declare a global if used in the browser, b(), c(), d(), De(), deserialize(), f() (+40 more)

### Community 13 - "ArticleMode.js"
Cohesion: 0.10
Nodes (63): ArticleMode(), be(), ce, De(), $e(), fe, ge(), he() (+55 more)

### Community 14 - "UserSettings.js"
Cohesion: 0.04
Nodes (61): T, _a(), aa(), ct(), ht, it(), Ms(), ot (+53 more)

### Community 15 - "o"
Cohesion: 0.06
Nodes (16): b, C, constructor(), d(), E, g, h(), i (+8 more)

### Community 16 - "xe"
Cohesion: 0.08
Nodes (55): addSeriesToLibrary(), cleanupStaleTempFiles(), clearAllCache(), clearAllDownloadedResources(), createObjectStores(), deleteResource(), deleteResourceFromAndroidFilesystem(), deleteResourceFromIndexedDB() (+47 more)

### Community 17 - "UworldAdapter"
Cohesion: 0.07
Nodes (5): AccessMedicineAdapter, AmbossAdapter, BaseSessionAdapter, NbmeAdapter, UworldAdapter

### Community 18 - ".replace"
Cohesion: 0.04
Nodes (53): add(), cN(), copy(), createBucket(), createSignedUrl(), createSignedUrls(), deleteBucket(), deleteIndex() (+45 more)

### Community 19 - "DatabaseReaderAdapter.js"
Cohesion: 0.07
Nodes (52): Button, buttonVariants, ar, br, Bt, DatabaseReaderAdapter(), Dt, er (+44 more)

### Community 20 - "K"
Cohesion: 0.08
Nodes (5): K(), ne, nFe, wNe(), yNe()

### Community 21 - "getAttribute"
Cohesion: 0.11
Nodes (9): applyEffects(), Dfe(), fFe, getAttribute(), getHrefAttribute(), lFe, render(), Wfe (+1 more)

### Community 22 - "fix_myqbanks.js"
Cohesion: 0.10
Nodes (48): addImportedResources(), base64ToUint8Array(), basename(), buildImportedResource(), buildSyntheticManifest(), buildSyntheticMetadata(), candidateToUserDataRelative(), canonicalId() (+40 more)

### Community 23 - ".get"
Cohesion: 0.05
Nodes (39): $8, aF(), bm(), c0(), c5(), defineProperty(), e4(), f0() (+31 more)

### Community 24 - "settings-config.js"
Cohesion: 0.09
Nodes (44): ALL_DATABASES, ARTICLE_DATABASES, clearAllDownloadedResources(), closeAllDatabases(), closeDatabase(), constructor(), decryptIfNeeded(), deleteResource() (+36 more)

### Community 25 - "no"
Cohesion: 0.07
Nodes (11): al(), cancel(), Gc, no(), ol, p2(), sl(), wc() (+3 more)

### Community 26 - "constructor"
Cohesion: 0.08
Nodes (45): _5(), a5(), addChild(), applyPatches(), bindCreateImage(), constructor(), createDraft(), createTextNode() (+37 more)

### Community 27 - "sql-wasm-BuuWkxJa.js"
Cohesion: 0.11
Nodes (37): Ae(), Be(), Ce(), createNode(), De(), Ee(), et(), Fe() (+29 more)

### Community 28 - "to"
Cohesion: 0.06
Nodes (8): jc(), Qo, Qz(), [Symbol.iterator](), to(), toString(), xi, za

### Community 29 - "up"
Cohesion: 0.11
Nodes (3): getChannels(), up, Yf()

### Community 30 - "aa"
Cohesion: 0.08
Nodes (3): aa, hs, lo

### Community 31 - "get"
Cohesion: 0.08
Nodes (27): bi, Ci(), Ei(), get(), getImmediate(), getOrInitializeService(), Hi(), initAndGetManager() (+19 more)

### Community 32 - "SqlJsEngine"
Cohesion: 0.08
Nodes (3): SqlJsEngine, SqlJsWorkerClient, __vite__mapDeps()

### Community 33 - "logger"
Cohesion: 0.07
Nodes (8): unlock(), DatabaseCacheManager, FIELD_LABELS, FIELD_SEQUENCE, logger, Fn, __vite__mapDeps(), Rge

### Community 34 - "FlashcardModeWrapper.js"
Cohesion: 0.10
Nodes (27): or(), ae(), DeckQueueManager, ee(), FlashcardModeWrapper(), H, he(), J (+19 more)

### Community 35 - ".catch"
Cohesion: 0.07
Nodes (11): Ac, catch(), finally(), getPromise(), SUPPORT_FOREIGNOBJECT_DRAWING(), t1(), then(), ua() (+3 more)

### Community 37 - "Lge"
Cohesion: 0.06
Nodes (5): Dh, Lge, lm(), request(), zl

### Community 38 - "sp"
Cohesion: 0.12
Nodes (3): gk(), sp, toAbortSignal()

### Community 39 - ".toString"
Cohesion: 0.07
Nodes (21): a, Am(), Bu(), Bv(), createSignedUploadUrl(), Gu(), Hw(), jQ() (+13 more)

### Community 40 - "crossBankAnalysisService.js"
Cohesion: 0.10
Nodes (35): buildAttemptSequence(), buildQuestionPool(), buildSearchText(), computeSubjectEPC(), computeWeightedScore(), CrossBankAnalysisModule, crossBankAnalysisService, detectExamType() (+27 more)

### Community 42 - "getStyle"
Cohesion: 0.10
Nodes (10): eUe, getStyle(), INe, KN(), removeStyles(), renderChildren(), restoreStyles(), setViewBox() (+2 more)

### Community 43 - ".push"
Cohesion: 0.14
Nodes (6): Efe(), emSize(), hv(), L6(), mNe(), W6()

### Community 46 - "myWorldSupabaseService.js"
Cohesion: 0.12
Nodes (26): constructor(), deleteProgressForBank(), fetchAndCacheStatsFromSupabase(), fetchStatsFromSupabase(), flushPendingProgressUpdates(), getLocalUserIdFallback(), getMigrationMarkerKey(), getProgressFresh() (+18 more)

### Community 48 - "u"
Cohesion: 0.13
Nodes (28): ee, LS_KEYS, Rt(), zt(), A(), d(), l, m (+20 more)

### Community 49 - "clamp"
Cohesion: 0.08
Nodes (31): $7(), _9(), are(), c9(), clamp(), displayable(), dre(), formatHsl() (+23 more)

### Community 50 - "concat"
Cohesion: 0.11
Nodes (14): _4(), ame(), cOe(), concat(), d3(), gfe(), kFe, mfe() (+6 more)

### Community 51 - "JNe"
Cohesion: 0.14
Nodes (3): isFirstChild(), JNe, pFe

### Community 52 - "CapacitorSqliteEngine"
Cohesion: 0.15
Nodes (4): CapacitorSqliteEngine, getDatabaseFileName(), resolveAndroidDbDir(), __vite__mapDeps()

### Community 53 - "JPe"
Cohesion: 0.08
Nodes (8): ANe(), bNe(), fNe(), hNe(), JPe(), LNe, nne(), uNe()

### Community 54 - "_c"
Cohesion: 0.13
Nodes (9): bc(), _c, contains(), createIndex(), deref(), hc(), mc, vc() (+1 more)

### Community 57 - "Zge"
Cohesion: 0.20
Nodes (3): vre(), yre(), Zge

### Community 58 - "sg"
Cohesion: 0.15
Nodes (4): im, rm(), sg(), Zg()

### Community 59 - "hk"
Cohesion: 0.17
Nodes (3): aV(), gz(), hk()

### Community 60 - "error"
Cohesion: 0.18
Nodes (4): componentDidCatch(), error(), vg(), warn()

### Community 61 - "waitForAuth"
Cohesion: 0.18
Nodes (24): cacheAnswerToLocalStorage(), cacheSessionToLocalStorage(), canSyncAnswer(), completeSession(), deleteSessionsForBank(), flushLocalActiveSessions(), getAllCachedSessionsForSync(), getAnswersFromLocalStorage() (+16 more)

### Community 63 - "od"
Cohesion: 0.10
Nodes (21): accessor(), clear(), cloneRequestState(), delete(), has(), insert(), kv(), nd (+13 more)

### Community 64 - "yl"
Cohesion: 0.15
Nodes (8): AU(), dk(), dU(), HU(), lU(), yl(), yU(), zU()

### Community 65 - "._returnResult"
Cohesion: 0.23
Nodes (4): jg(), Qg(), Rg(), um()

### Community 66 - ".add"
Cohesion: 0.12
Nodes (6): e8(), eF(), ha, lc, onInit(), subscribe()

### Community 67 - "ene"
Cohesion: 0.11
Nodes (4): ene(), Xfe(), YPe(), zNe()

### Community 68 - "readScoped"
Cohesion: 0.18
Nodes (19): abandonSession(), deleteAllSessions(), deleteSession(), getActiveSessions(), getActiveSessionsFromLocalStorage(), getAllSessions(), getCachedSessions(), getSessionsFromLocalStorage() (+11 more)

### Community 69 - "gn"
Cohesion: 0.19
Nodes (11): Fc(), gn(), is(), ko(), ks(), ls(), ns(), os() (+3 more)

### Community 70 - "imageInterceptor.js"
Cohesion: 0.16
Nodes (12): s, getMimeType(), imageLoader, ImageLoaderModule, ImageUtils, interceptImagesInElement(), loadFromHTTP(), loadFromIndexedDB() (+4 more)

### Community 71 - "dc"
Cohesion: 0.15
Nodes (4): Cc, dc(), dl(), na()

### Community 72 - ".split"
Cohesion: 0.16
Nodes (6): GPe(), Jge(), nm, QFe, QNe, wq()

### Community 73 - "manifest.json"
Cohesion: 0.11
Nodes (17): background_color, categories, description, display, icons, lang, name, orientation (+9 more)

### Community 74 - "local-storage-service.js"
Cohesion: 0.24
Nodes (13): deleteMetadata(), deleteQuestions(), ensureInitialized(), getAllMetadata(), getDb(), getMetadata(), initialize(), localStorageService (+5 more)

### Community 75 - "ye"
Cohesion: 0.18
Nodes (3): ec, ye, ze

### Community 76 - "fix_images.js"
Cohesion: 0.29
Nodes (14): base64ToUint8Array(), candidateToUserDataRelative(), fetchImageAsBlob(), fixImageElement(), getActiveQBank(), getMimeType(), getResourceIdFromPath(), installDOMFallback() (+6 more)

### Community 77 - "patch.js"
Cohesion: 0.30
Nodes (12): bootstrap(), buildDatabaseConfig(), compactQbankFilterPills(), createManifest(), detectPlatform(), err(), loadCoreModule(), log() (+4 more)

### Community 78 - "resource-event-emitter.js"
Cohesion: 0.20
Nodes (13): constructor(), emit(), emitCatalogRefreshed(), emitDownloadComplete(), emitDownloadError(), emitDownloadProgress(), emitDownloadStarted(), emitResourceDeleted() (+5 more)

### Community 80 - "il"
Cohesion: 0.15
Nodes (6): il(), ja, kc, Qc(), tl(), Zi()

### Community 81 - "AdminPage.js"
Cohesion: 0.31
Nodes (12): AdminPage, g(), v(), ConfirmationModal(), cleanSpaces(), extractAndroidModel(), getDeviceDisplayName(), getDeviceInfoString() (+4 more)

### Community 82 - "flashcardProgressService.js"
Cohesion: 0.21
Nodes (5): FlashcardProgressModule, FlashcardScheduler, LEARNING_DELAYS, minutesToDays(), RELEARNING_DELAYS

### Community 83 - "Qa"
Cohesion: 0.17
Nodes (4): na, oa(), Qa, Rc

### Community 84 - "t"
Cohesion: 0.17
Nodes (14): a(), Bb(), close(), constructor(), D, fsync(), He(), i() (+6 more)

### Community 85 - "un"
Cohesion: 0.15
Nodes (3): cf, sf, un()

### Community 86 - "Eg"
Cohesion: 0.13
Nodes (5): dg(), Eg(), Ig(), Vi(), ym()

### Community 93 - ".setContext"
Cohesion: 0.19
Nodes (3): gNe(), SNe, tFe

### Community 95 - "isSyncEnabled"
Cohesion: 0.26
Nodes (13): extractErrorMessage(), getSubjectStats(), getSystemStats(), isSyncEnabled(), loadSessionQuestionOrder(), loadSessionQuestionOrderAsync(), saveSessionQuestionOrder(), saveSessionTime() (+5 more)

### Community 98 - "fn"
Cohesion: 0.23
Nodes (4): close(), fn, fsync(), yQ()

### Community 99 - "ImageCacheService.js"
Cohesion: 0.27
Nodes (8): cacheImage(), cleanup(), constructor(), evictOldest(), getCachedImage(), preloadImage(), preloadImages(), removeFromCache()

### Community 106 - "local-menu.js"
Cohesion: 0.36
Nodes (10): closeMenu(), escapeHtml(), getAiSettings(), installStyles(), readJSON(), refreshLocalDatabases(), renderMenu(), setGeminiKey() (+2 more)

### Community 107 - "profile-db-refresh.js"
Cohesion: 0.35
Nodes (10): applyProfileWidthScope(), ensureProfileCardWidthStyle(), getAiSettings(), injectAISection(), injectSection(), injectThemeSection(), refreshLocalDatabases(), saveAiSettings() (+2 more)

### Community 111 - "ro"
Cohesion: 0.25
Nodes (5): ea(), ra(), ro(), _shouldInitProactively(), ta()

### Community 112 - "Gf"
Cohesion: 0.27
Nodes (3): fF(), Gf(), pF()

### Community 116 - "fetchProgressFromSupabase"
Cohesion: 0.33
Nodes (10): b(), f(), fetchAndCacheProgressFromSupabase(), fetchProgressFromSupabase(), g(), getProgress(), getProgressFallbackForEmptyLocal(), p() (+2 more)

### Community 117 - "catalog_patch.js"
Cohesion: 0.39
Nodes (7): filterCatalog(), getAvailableIds(), getMockCatalogResponse(), loadCatalogData(), patchGetCatalogOnInstance(), prePopulateCatalogCache(), searchAndPatch()

### Community 118 - "e"
Cohesion: 0.25
Nodes (8): e(), unlink(), Ho(), Ko(), ag, jo, md(), uJ()

### Community 119 - "fp"
Cohesion: 0.25
Nodes (9): createTable(), createTableIfNotExists(), dropTable(), fp(), hP(), listTables(), loadTable(), tableExists() (+1 more)

### Community 120 - "zb"
Cohesion: 0.33
Nodes (9): Db(), Hb(), jb(), Kb(), mb(), Pb(), Qb(), Vb() (+1 more)

### Community 122 - "Jfe"
Cohesion: 0.32
Nodes (4): ape, epe(), Jfe(), Zfe()

### Community 124 - "ufe"
Cohesion: 0.25
Nodes (5): cZ(), jz(), kZ(), ufe(), y1()

### Community 128 - "addStylesFromStyleDefinition"
Cohesion: 0.29
Nodes (4): addStylesFromStyleDefinition(), createDocumentElement(), hfe(), matchesSelector()

### Community 132 - "b6"
Cohesion: 0.47
Nodes (6): b6(), E1(), Jre(), tne(), x6(), Zre()

### Community 133 - "tq"
Cohesion: 0.53
Nodes (6): fq(), iq(), nq(), oq(), rq(), tq()

### Community 135 - "yx"
Cohesion: 0.50
Nodes (5): HX(), jX(), UX(), yx(), zX()

### Community 137 - "textEncoding.js"
Cohesion: 0.67
Nodes (3): fixEncoding(), fixEncodingArray(), windows1252Map

### Community 142 - "sw-custom.js"
Cohesion: 0.83
Nodes (3): getBlob(), openDB(), serveFromIndexedDB()

## Knowledge Gaps
- **174 isolated node(s):** `AdminPage`, `analyticsCache`, `AnalyticsPage`, `Q`, `ue` (+169 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `e()` connect `e` to `vendor.js`, `qbank.js`, `r`, `i`, `po`, `.forEach`, `ui-components.js`, `yx`, `index.js`, `va`, `sqlite.worker.js`, `createElement`, `.then`, `ArticleMode.js`, `UserSettings.js`, `uf`, `xe`, `sqlite.worker.js`, `.replace`, `DatabaseReaderAdapter.js`, `o`, `getAttribute`, `fix_myqbanks.js`, `.get`, `settings-config.js`, `no`, `constructor`, `sql-wasm-BuuWkxJa.js`, `to`, `up`, `get`, `SqlJsEngine`, `.catch`, `.toString`, `.push`, `u`, `CapacitorSqliteEngine`, `Cl`, `om`, `Zge`, `error`, `tc`, `od`, `yl`, `local-storage-service.js`, `fix_images.js`, `patch.js`, `AdminPage.js`, `t`, `xf`, `CacheService`, `ju`, `qu`, `ap`, `ga`, `wf`, `catalog_patch.js`, `zb`, `fl`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Why does `r()` connect `r` to `vendor.js`, `qbank.js`, `addStylesFromStyleDefinition`, `i`, `po`, `.forEach`, `ui-components.js`, `.then`, `index.js`, `va`, `yx`, `createElement`, `ArticleMode.js`, `UserSettings.js`, `zf`, `Rfe`, `.replace`, `DatabaseReaderAdapter.js`, `getAttribute`, `.get`, `settings-config.js`, `no`, `constructor`, `to`, `up`, `aa`, `get`, `SqlJsEngine`, `FlashcardModeWrapper.js`, `.catch`, `Lge`, `sp`, `.toString`, `getStyle`, `u`, `clamp`, `concat`, `JNe`, `CapacitorSqliteEngine`, `_c`, `Cl`, `om`, `Zge`, `sg`, `hk`, `error`, `tc`, `od`, `yl`, `._returnResult`, `gn`, `.split`, `Pu`, `il`, `AdminPage.js`, `Eg`, `oc`, `ul`, `aI`, `bf`, `ap`, `Df`, `fp`, `zb`, `fl`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `Zz` connect `Zz` to `vendor.js`, `.forEach`, `bf`, `.then`, `.toString`, `.ensureAvailable`, `constructor`, `hk`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Are the 270 inferred relationships involving `r()` (e.g. with `g()` and `ArticleMode()`) actually correct?**
  _`r()` has 270 INFERRED edges - model-reasoned connections that need verification._
- **Are the 182 inferred relationships involving `i()` (e.g. with `g()` and `pe()`) actually correct?**
  _`i()` has 182 INFERRED edges - model-reasoned connections that need verification._
- **Are the 157 inferred relationships involving `o()` (e.g. with `pe()` and `X()`) actually correct?**
  _`o()` has 157 INFERRED edges - model-reasoned connections that need verification._
- **Are the 118 inferred relationships involving `a()` (e.g. with `.constructor()` and `.loadDatabase()`) actually correct?**
  _`a()` has 118 INFERRED edges - model-reasoned connections that need verification._