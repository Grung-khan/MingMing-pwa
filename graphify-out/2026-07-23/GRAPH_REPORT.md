# Graph Report - public  (2026-07-21)

## Corpus Check
- 74 files · ~959,507 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 4524 nodes · 15407 edges · 153 communities (110 shown, 43 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 2076 edges (avg confidence: 0.63)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3df1c88a`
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
- .checkAndHandleExpiredSession
- ufe
- ._verify
- fl
- zo
- addStylesFromStyleDefinition
- uf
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
- lFe

## God Nodes (most connected - your core abstractions)
1. `r()` - 422 edges
2. `o()` - 285 edges
3. `i()` - 284 edges
4. `a()` - 192 edges
5. `e()` - 158 edges
6. `ya()` - 142 edges
7. `nn()` - 125 edges
8. `xe` - 113 edges
9. `c()` - 97 edges
10. `u()` - 79 edges

## Surprising Connections (you probably didn't know these)
- `lt()` --indirect_call--> `B()`  [INFERRED]
  public/assets/UserSettings.js → public/assets/FlashcardViewer.js
- `ma()` --indirect_call--> `V`  [INFERRED]
  public/assets/index.js → public/assets/vendor.js
- `ya()` --indirect_call--> `Va()`  [INFERRED]
  public/assets/qbank.js → public/assets/index.js
- `Z()` --indirect_call--> `W()`  [INFERRED]
  public/assets/ArticleMode.js → public/assets/FlashcardViewer.js
- `Z()` --indirect_call--> `r()`  [INFERRED]
  public/assets/ArticleMode.js → public/assets/vendor.js

## Import Cycles
- None detected.

## Communities (153 total, 43 thin omitted)

### Community 0 - "vendor.js"
Cohesion: 0.01
Nodes (129): Aee, B9, BPe(), Bz(), C3(), c7(), cB(), CD() (+121 more)

### Community 1 - "qbank.js"
Cohesion: 0.03
Nodes (165): ConfirmationModal(), LS_KEYS, aggregateByCategory(), classifyDiscipline(), classifySubject(), classifySystemStep1(), classifySystemStep2(), computeEPC() (+157 more)

### Community 2 - "r"
Cohesion: 0.03
Nodes (124): _0(), _6(), ACe(), aIe(), ate(), B1(), Bce(), bee (+116 more)

### Community 3 - "i"
Cohesion: 0.09
Nodes (94): T, pe(), A(), c(), d(), ImageViewer(), ia(), Ka() (+86 more)

### Community 4 - "po"
Cohesion: 0.05
Nodes (10): en(), fa, fetch(), fg, ia, Ma, mo(), [Symbol.iterator]() (+2 more)

### Community 5 - ".forEach"
Cohesion: 0.03
Nodes (69): _4(), a4(), aae(), Ale(), ase(), aue(), b4(), Bde() (+61 more)

### Community 6 - "ui-components.js"
Cohesion: 0.27
Nodes (16): getCurrentDailyStreak(), getCurrentReadingStreak(), getDateString(), getDebugInfo(), getLongestDailyStreak(), getLongestReadingStreak(), getStreakStats(), getUserStreaks() (+8 more)

### Community 7 - ".then"
Cohesion: 0.08
Nodes (22): aI(), bo(), Di, fI(), ho, IB, ik(), kk() (+14 more)

### Community 8 - "index.js"
Cohesion: 0.03
Nodes (99): Je, LEGACY_KEY_MAP, migrateLocalStorageKeys(), SOUND_URLS, AppSidebar, Ca, delete(), en() (+91 more)

### Community 9 - "va"
Cohesion: 0.07
Nodes (105): ar, ArticleReader(), br, Bt, ContextHeader(), cr(), DatabaseReaderAdapter(), dr() (+97 more)

### Community 10 - "sqlite.worker.js"
Cohesion: 0.06
Nodes (48): initSqlJs(), TODO: Make this not declare a global if used in the browser, b(), c(), d(), De(), deserialize(), f() (+40 more)

### Community 11 - "createElement"
Cohesion: 0.04
Nodes (64): ade(), aY(), BAe(), C1(), cAe(), createElement(), cue(), d3() (+56 more)

### Community 12 - "sqlite.worker.js"
Cohesion: 0.06
Nodes (48): initSqlJs(), TODO: Make this not declare a global if used in the browser, b(), c(), d(), De(), deserialize(), f() (+40 more)

### Community 13 - "ArticleMode.js"
Cohesion: 0.10
Nodes (62): ArticleMode(), be(), ce, De(), $e(), ee, fe, ge() (+54 more)

### Community 14 - "UserSettings.js"
Cohesion: 0.05
Nodes (33): aa(), ct(), da(), fa(), it(), Ms(), ot, Rs() (+25 more)

### Community 15 - "o"
Cohesion: 0.06
Nodes (16): b, C, constructor(), d(), E, g, h(), i (+8 more)

### Community 16 - "xe"
Cohesion: 0.07
Nodes (54): addSeriesToLibrary(), cleanupStaleTempFiles(), clearAllCache(), clearAllDownloadedResources(), createObjectStores(), deleteResource(), deleteResourceFromAndroidFilesystem(), deleteResourceFromIndexedDB() (+46 more)

### Community 17 - "UworldAdapter"
Cohesion: 0.07
Nodes (5): AccessMedicineAdapter, AmbossAdapter, BaseSessionAdapter, NbmeAdapter, UworldAdapter

### Community 18 - ".replace"
Cohesion: 0.05
Nodes (47): copy(), createBucket(), createSignedUploadUrl(), createSignedUrl(), createSignedUrls(), d7, deleteBucket(), deleteIndex() (+39 more)

### Community 19 - "DatabaseReaderAdapter.js"
Cohesion: 0.12
Nodes (14): AdminPage, AnalyticsPage, Button, buttonVariants, _a(), ht, SessionSetup, v (+6 more)

### Community 20 - "K"
Cohesion: 0.06
Nodes (8): Afe(), Ife(), ne, nFe, oFe, Rfe(), wNe(), yNe()

### Community 21 - "getAttribute"
Cohesion: 0.10
Nodes (13): applyEffects(), Dfe(), getAttribute(), getHrefAttribute(), getStyle(), isFirstChild(), pFe, removeStyles() (+5 more)

### Community 22 - "fix_myqbanks.js"
Cohesion: 0.10
Nodes (48): addImportedResources(), base64ToUint8Array(), basename(), buildImportedResource(), buildSyntheticManifest(), buildSyntheticMetadata(), candidateToUserDataRelative(), canonicalId() (+40 more)

### Community 23 - ".get"
Cohesion: 0.07
Nodes (31): $8, aF(), delete(), eF(), F8(), G8(), getSetCookie(), gg (+23 more)

### Community 24 - "settings-config.js"
Cohesion: 0.07
Nodes (45): ALL_DATABASES, ARTICLE_DATABASES, clearAllDownloadedResources(), closeAllDatabases(), closeDatabase(), constructor(), decryptIfNeeded(), deleteResource() (+37 more)

### Community 25 - "no"
Cohesion: 0.07
Nodes (11): Gc, initAndGetManager(), initialize(), _isIframeWebStorageSupported(), no(), ol, sl(), wc() (+3 more)

### Community 26 - "constructor"
Cohesion: 0.07
Nodes (48): _5(), a5(), addChild(), addStylesFromStyleDefinition(), applyPatches(), bindCreateImage(), constructor(), createDocumentElement() (+40 more)

### Community 27 - "sql-wasm-BuuWkxJa.js"
Cohesion: 0.08
Nodes (40): a(), Bb(), Be(), close(), constructor(), D, De(), et() (+32 more)

### Community 28 - "to"
Cohesion: 0.07
Nodes (8): Wa, as(), Do(), jc(), Qo, to(), uo, za

### Community 30 - "aa"
Cohesion: 0.08
Nodes (5): Ao, aa, ki(), nl(), yo()

### Community 31 - "get"
Cohesion: 0.05
Nodes (49): accessor(), ah(), c0(), c5(), Ci(), clear(), f0(), fh() (+41 more)

### Community 34 - "FlashcardModeWrapper.js"
Cohesion: 0.08
Nodes (46): ae(), ce(), de(), DeckQueueManager, ee(), FlashcardModeWrapper(), H, he() (+38 more)

### Community 35 - ".catch"
Cohesion: 0.07
Nodes (7): ms(), so, ua(), uc(), va(), vo(), wa()

### Community 38 - "sp"
Cohesion: 0.12
Nodes (3): gk(), sp, toAbortSignal()

### Community 39 - ".toString"
Cohesion: 0.08
Nodes (27): Bv(), cloneRequestState(), Ev(), fpe(), fv(), gm, gv(), HQ() (+19 more)

### Community 40 - "crossBankAnalysisService.js"
Cohesion: 0.09
Nodes (37): buildAttemptSequence(), buildQuestionPool(), buildSearchText(), computeSubjectEPC(), computeWeightedScore(), CrossBankAnalysisModule, crossBankAnalysisService, detectExamType() (+29 more)

### Community 42 - "getStyle"
Cohesion: 0.12
Nodes (6): eUe, INe, renderChildren(), setViewBox(), SUPPORT_FOREIGNOBJECT_DRAWING(), SUPPORT_SVG_DRAWING()

### Community 43 - ".push"
Cohesion: 0.13
Nodes (7): e8(), Efe(), emSize(), gNe(), L6(), mNe(), W6()

### Community 46 - "myWorldSupabaseService.js"
Cohesion: 0.13
Nodes (24): cacheAnswerToLocalStorage(), constructor(), deleteSession(), deleteSessionsForBank(), getActiveSessions(), getActiveSessionsFromLocalStorage(), getAllCachedSessionsForSync(), getCachedSessions() (+16 more)

### Community 48 - "u"
Cohesion: 0.08
Nodes (20): unlock(), Pr, shuffleArray(), errorNotificationService, favoritesService, createDebouncedErrorHandler(), logError(), nt (+12 more)

### Community 49 - "clamp"
Cohesion: 0.07
Nodes (33): $7(), _9(), are(), c9(), clamp(), displayable(), dre(), e9() (+25 more)

### Community 50 - "concat"
Cohesion: 0.11
Nodes (10): ame(), cOe(), concat(), gfe(), kFe, matchesSelector(), mfe(), pNe() (+2 more)

### Community 53 - "JPe"
Cohesion: 0.08
Nodes (8): ANe(), bNe(), fNe(), hNe(), JPe(), LNe, nne(), uNe()

### Community 54 - "_c"
Cohesion: 0.12
Nodes (9): bc(), _c, deref(), hc(), mc, Qz(), uu(), xi (+1 more)

### Community 55 - "Cl"
Cohesion: 0.08
Nodes (13): add(), al(), Cl, dk(), HU(), Jv(), lU(), remove() (+5 more)

### Community 57 - "Zge"
Cohesion: 0.05
Nodes (21): pn, bf(), cN(), createIndex(), dn(), gl, hn(), index() (+13 more)

### Community 58 - "sg"
Cohesion: 0.14
Nodes (5): dg(), im, rm(), sg(), Zg()

### Community 59 - "hk"
Cohesion: 0.16
Nodes (4): aV(), bk(), gz(), hk()

### Community 60 - "error"
Cohesion: 0.18
Nodes (4): componentDidCatch(), error(), vg(), warn()

### Community 61 - "waitForAuth"
Cohesion: 0.18
Nodes (14): abandonSession(), cacheSessionToLocalStorage(), completeSession(), deleteAllSessions(), getAllSessions(), getAnswersFromLocalStorage(), getSessionFromLocalStorage(), getSessionsFromLocalStorage() (+6 more)

### Community 63 - "od"
Cohesion: 0.14
Nodes (11): ck(), ek(), fk(), hL(), lk(), Qk(), sk(), tk() (+3 more)

### Community 64 - "yl"
Cohesion: 0.12
Nodes (9): cs(), es, fs, gs(), io(), _s(), sa(), ws() (+1 more)

### Community 65 - "._returnResult"
Cohesion: 0.20
Nodes (3): jg(), Rg(), um()

### Community 66 - ".add"
Cohesion: 0.16
Nodes (3): AU(), dU(), lc

### Community 68 - "readScoped"
Cohesion: 0.10
Nodes (5): ds, Gi(), go(), ka(), na()

### Community 69 - "gn"
Cohesion: 0.10
Nodes (17): Fc(), gn(), hs, is(), ja, kc, ko(), ks() (+9 more)

### Community 70 - "imageInterceptor.js"
Cohesion: 0.11
Nodes (16): cacheImage(), cleanup(), constructor(), evictOldest(), getCachedImage(), preloadImage(), preloadImages(), removeFromCache() (+8 more)

### Community 71 - "dc"
Cohesion: 0.22
Nodes (4): Cc, dc(), dl(), ts()

### Community 72 - ".split"
Cohesion: 0.10
Nodes (7): GPe(), nm, QFe, QNe, Xfe(), YPe(), zNe()

### Community 73 - "manifest.json"
Cohesion: 0.11
Nodes (17): background_color, categories, description, display, icons, lang, name, orientation (+9 more)

### Community 74 - "local-storage-service.js"
Cohesion: 0.24
Nodes (13): deleteMetadata(), deleteQuestions(), ensureInitialized(), getAllMetadata(), getDb(), getMetadata(), initialize(), localStorageService (+5 more)

### Community 75 - "ye"
Cohesion: 0.12
Nodes (5): ec, ic(), nc(), oc, ye

### Community 76 - "fix_images.js"
Cohesion: 0.29
Nodes (14): base64ToUint8Array(), candidateToUserDataRelative(), fetchImageAsBlob(), fixImageElement(), getActiveQBank(), getMimeType(), getResourceIdFromPath(), installDOMFallback() (+6 more)

### Community 77 - "patch.js"
Cohesion: 0.30
Nodes (12): bootstrap(), buildDatabaseConfig(), compactQbankFilterPills(), createManifest(), detectPlatform(), err(), loadCoreModule(), log() (+4 more)

### Community 78 - "resource-event-emitter.js"
Cohesion: 0.20
Nodes (13): constructor(), emit(), emitCatalogRefreshed(), emitDownloadComplete(), emitDownloadError(), emitDownloadProgress(), emitDownloadStarted(), emitResourceDeleted() (+5 more)

### Community 79 - "Pu"
Cohesion: 0.14
Nodes (3): bl, cU(), Pu()

### Community 80 - "il"
Cohesion: 0.06
Nodes (13): ca, el(), fo(), il(), kl, la, oa, _openRedirect() (+5 more)

### Community 81 - "AdminPage.js"
Cohesion: 0.53
Nodes (8): cleanSpaces(), extractAndroidModel(), getDeviceDisplayName(), getDeviceInfoString(), getPlatformIcon(), getPlatformName(), isBrowserUserAgent(), isElectronDevice()

### Community 82 - "flashcardProgressService.js"
Cohesion: 0.21
Nodes (5): FlashcardProgressModule, FlashcardScheduler, LEARNING_DELAYS, minutesToDays(), RELEARNING_DELAYS

### Community 83 - "Qa"
Cohesion: 0.17
Nodes (4): na, oa(), Qa, Rc

### Community 84 - "t"
Cohesion: 0.18
Nodes (7): BSe, dse(), lse(), Nse(), pJ, pse(), use()

### Community 85 - "un"
Cohesion: 0.07
Nodes (13): cf, contains(), iF(), Kf(), KN(), nF(), oF(), rF() (+5 more)

### Community 86 - "Eg"
Cohesion: 0.16
Nodes (6): Eg(), Ig(), mm(), tm(), Vi(), ym()

### Community 91 - "oc"
Cohesion: 0.24
Nodes (8): fn, Ii, ji, Li(), Mi(), read(), Ri(), Rn()

### Community 94 - "ul"
Cohesion: 0.16
Nodes (3): uI(), ul(), zt

### Community 95 - "isSyncEnabled"
Cohesion: 0.31
Nodes (9): loadSessionQuestionOrder(), loadSessionQuestionOrderAsync(), saveProgressToCache(), saveSessionQuestionOrder(), saveSessionTime(), saveUSMLEExamState(), updateCurrentQuestion(), updateSessionFieldInLocalStorage() (+1 more)

### Community 98 - "fn"
Cohesion: 0.23
Nodes (4): close(), fn, fsync(), yQ()

### Community 99 - "ImageCacheService.js"
Cohesion: 0.21
Nodes (6): cp(), Ep(), jk(), rP(), vk(), zk

### Community 102 - "bf"
Cohesion: 0.15
Nodes (13): dhe(), ehe(), fhe(), ghe(), hhe(), ihe(), m8(), mhe() (+5 more)

### Community 103 - ".getId"
Cohesion: 0.29
Nodes (6): bi, Ei(), isComponentSet(), Ni(), Si, wn

### Community 104 - "qu"
Cohesion: 0.17
Nodes (5): a, Bu(), Gu(), qu(), su()

### Community 106 - "local-menu.js"
Cohesion: 0.36
Nodes (10): closeMenu(), escapeHtml(), getAiSettings(), installStyles(), readJSON(), refreshLocalDatabases(), renderMenu(), setGeminiKey() (+2 more)

### Community 107 - "profile-db-refresh.js"
Cohesion: 0.40
Nodes (4): getDatabaseFileName(), resolveAndroidDbDir(), __vite__mapDeps(), Rge

### Community 108 - ".renderChildren"
Cohesion: 0.33
Nodes (3): Dh, request(), zl

### Community 111 - "ro"
Cohesion: 0.15
Nodes (8): ea(), lo, _openPopup(), ra(), ro(), _shouldInitProactively(), ta(), vl

### Community 112 - "Gf"
Cohesion: 0.12
Nodes (7): eu, fF(), Gf(), pF(), Vf(), window(), zf()

### Community 113 - "ga"
Cohesion: 0.10
Nodes (8): catch(), finally(), ga, getPromise(), ha, then(), xo(), ya

### Community 116 - "fetchProgressFromSupabase"
Cohesion: 0.22
Nodes (10): deleteProgressForBank(), getProgress(), getProgressFromCache(), getStats(), getStatsFromCache(), invalidateProgressCache(), loadUSMLEExamState(), readScopedComposite() (+2 more)

### Community 117 - "catalog_patch.js"
Cohesion: 0.39
Nodes (7): filterCatalog(), getAvailableIds(), getMockCatalogResponse(), loadCatalogData(), patchGetCatalogOnInstance(), prePopulateCatalogCache(), searchAndPatch()

### Community 118 - "e"
Cohesion: 0.12
Nodes (26): e(), unlink(), Ho(), Ko(), ag, AJ(), cX(), d6() (+18 more)

### Community 119 - "fp"
Cohesion: 0.25
Nodes (9): createTable(), createTableIfNotExists(), dropTable(), fp(), hP(), listTables(), loadTable(), tableExists() (+1 more)

### Community 120 - "zb"
Cohesion: 0.33
Nodes (9): Db(), Hb(), jb(), Kb(), mb(), Pb(), Qb(), Vb() (+1 more)

### Community 122 - "Jfe"
Cohesion: 0.32
Nodes (4): ape, epe(), Jfe(), Zfe()

### Community 123 - ".checkAndHandleExpiredSession"
Cohesion: 0.29
Nodes (5): bh(), cancel(), g2(), p2(), wh()

### Community 124 - "ufe"
Cohesion: 0.25
Nodes (5): cZ(), jz(), kZ(), ufe(), y1()

### Community 128 - "addStylesFromStyleDefinition"
Cohesion: 0.40
Nodes (5): createNode(), Ne(), Ue(), Xa(), createNode()

### Community 129 - "uf"
Cohesion: 0.50
Nodes (4): bm(), fm(), pm(), xm

### Community 131 - "ErrorBoundary"
Cohesion: 0.09
Nodes (16): ErrorBoundary, ga(), Hs(), la(), qa, _a(), qa(), Ba() (+8 more)

### Community 132 - "b6"
Cohesion: 0.47
Nodes (6): b6(), E1(), Jre(), tne(), x6(), Zre()

### Community 133 - "tq"
Cohesion: 0.53
Nodes (6): fq(), iq(), nq(), oq(), rq(), tq()

### Community 135 - "yx"
Cohesion: 0.19
Nodes (15): gx(), HX(), ix(), jX(), Kx(), mx(), ox(), px() (+7 more)

### Community 137 - "textEncoding.js"
Cohesion: 0.67
Nodes (3): fixEncoding(), fixEncodingArray(), windows1252Map

### Community 142 - "sw-custom.js"
Cohesion: 0.83
Nodes (3): getBlob(), openDB(), serveFromIndexedDB()

## Knowledge Gaps
- **164 isolated node(s):** `AdminPage`, `AnalyticsPage`, `Q`, `ue`, `fe` (+159 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **43 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `e()` connect `e` to `addStylesFromStyleDefinition`, `qbank.js`, `r`, `i`, `po`, `.forEach`, `yx`, `index.js`, `va`, `sqlite.worker.js`, `eu`, `createElement`, `ArticleMode.js`, `UserSettings.js`, `sqlite.worker.js`, `xe`, `o`, `.replace`, `getAttribute`, `fix_myqbanks.js`, `.get`, `settings-config.js`, `no`, `constructor`, `sql-wasm-BuuWkxJa.js`, `to`, `up`, `get`, `SqlJsEngine`, `FlashcardModeWrapper.js`, `.catch`, `.toString`, `CapacitorSqliteEngine`, `Cl`, `om`, `Zge`, `error`, `tc`, `od`, `yl`, `.add`, `local-storage-service.js`, `fix_images.js`, `patch.js`, `t`, `un`, `xf`, `CacheService`, `oc`, `ju`, `qu`, `ap`, `ga`, `wf`, `catalog_patch.js`, `zb`, `.checkAndHandleExpiredSession`, `fl`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Why does `rr` connect `rr` to `vendor.js`, `.catch`, `po`, `gn`, `va`, `.createSignInResult`, `il`, `Ql`, `aa`, `get`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Why does `r()` connect `r` to `vendor.js`, `qbank.js`, `uf`, `i`, `po`, `.forEach`, `.then`, `index.js`, `va`, `yx`, `createElement`, `ArticleMode.js`, `UserSettings.js`, `.replace`, `DatabaseReaderAdapter.js`, `K`, `getAttribute`, `.get`, `settings-config.js`, `no`, `constructor`, `to`, `up`, `aa`, `get`, `SqlJsEngine`, `FlashcardModeWrapper.js`, `.catch`, `Lge`, `sp`, `.toString`, `rr`, `getStyle`, `clamp`, `concat`, `JNe`, `CapacitorSqliteEngine`, `_c`, `Cl`, `om`, `Zge`, `sg`, `hk`, `error`, `tc`, `od`, `yl`, `._returnResult`, `.add`, `readScoped`, `gn`, `dc`, `ye`, `Pu`, `il`, `t`, `un`, `Eg`, `oc`, `ul`, `bf`, `.getId`, `qu`, `ap`, `Df`, `Gf`, `ga`, `e`, `fp`, `zb`, `.checkAndHandleExpiredSession`, `fl`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 266 inferred relationships involving `r()` (e.g. with `ArticleMode()` and `ne()`) actually correct?**
  _`r()` has 266 INFERRED edges - model-reasoned connections that need verification._
- **Are the 157 inferred relationships involving `o()` (e.g. with `pe()` and `X()`) actually correct?**
  _`o()` has 157 INFERRED edges - model-reasoned connections that need verification._
- **Are the 181 inferred relationships involving `i()` (e.g. with `pe()` and `.copyDatabaseFromAndroidFilesystem()`) actually correct?**
  _`i()` has 181 INFERRED edges - model-reasoned connections that need verification._
- **Are the 118 inferred relationships involving `a()` (e.g. with `.constructor()` and `.loadDatabase()`) actually correct?**
  _`a()` has 118 INFERRED edges - model-reasoned connections that need verification._