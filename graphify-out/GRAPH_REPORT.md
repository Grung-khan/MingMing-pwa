# Graph Report - public  (2026-07-23)

## Corpus Check
- 69 files · ~956,150 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 4500 nodes · 15373 edges · 146 communities (103 shown, 43 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 2071 edges (avg confidence: 0.63)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91b68b51`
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
- ErrorBoundary
- b6
- tq
- Qf
- difficulty.js
- textEncoding.js
- pa
- check.cjs
- sw-custom.js
- pg
- wl
- SqlJsWorker-BR1Eo-oJ.js

## God Nodes (most connected - your core abstractions)
1. `r()` - 421 edges
2. `o()` - 285 edges
3. `i()` - 284 edges
4. `a()` - 192 edges
5. `e()` - 156 edges
6. `ya()` - 142 edges
7. `nn()` - 125 edges
8. `xe` - 112 edges
9. `c()` - 97 edges
10. `u()` - 79 edges

## Surprising Connections (you probably didn't know these)
- `lt()` --indirect_call--> `B()`  [INFERRED]
  public/assets/UserSettings.js → public/assets/FlashcardViewer.js
- `Z()` --indirect_call--> `W()`  [INFERRED]
  public/assets/ArticleMode.js → public/assets/FlashcardViewer.js
- `Z()` --indirect_call--> `r()`  [INFERRED]
  public/assets/ArticleMode.js → public/assets/vendor.js
- `ee` --indirect_call--> `u()`  [INFERRED]
  public/assets/ArticleMode.js → public/assets/myWorldSupabaseService.js
- `te` --indirect_call--> `c()`  [INFERRED]
  public/assets/ArticleMode.js → public/assets/geminiService.js

## Import Cycles
- None detected.

## Communities (146 total, 43 thin omitted)

### Community 0 - "vendor.js"
Cohesion: 0.01
Nodes (132): Aee, B9, bm(), BPe(), Bz(), c7(), cB(), CD() (+124 more)

### Community 1 - "qbank.js"
Cohesion: 0.03
Nodes (120): groupByThenFlatten(), ConfirmationModal(), computePassProbability(), distributeQuestionsBySystem(), formatBankName(), isQBankForAnalysis(), MIN_QUESTIONS_CONFIG, thetaToScore() (+112 more)

### Community 2 - "r"
Cohesion: 0.04
Nodes (86): _0(), _6(), ate(), B1(), Bce(), Cfe(), cte(), d9() (+78 more)

### Community 3 - "i"
Cohesion: 0.14
Nodes (47): T, pe(), me(), A(), B(), c(), d(), ImageViewer() (+39 more)

### Community 4 - "po"
Cohesion: 0.05
Nodes (7): fa, Gi(), ia, ka(), Ma, mo(), na()

### Community 5 - ".forEach"
Cohesion: 0.02
Nodes (95): _4(), a4(), aae(), Ale(), ase(), aue(), b4(), Bde() (+87 more)

### Community 6 - "ui-components.js"
Cohesion: 0.27
Nodes (16): getCurrentDailyStreak(), getCurrentReadingStreak(), getDateString(), getDebugInfo(), getLongestDailyStreak(), getLongestReadingStreak(), getStreakStats(), getUserStreaks() (+8 more)

### Community 7 - ".then"
Cohesion: 0.06
Nodes (27): a, bl, bo(), Bu(), ck(), cp(), ek(), fk() (+19 more)

### Community 8 - "index.js"
Cohesion: 0.05
Nodes (48): _a(), aa(), Ao, AppSidebar, AuthPage(), Bs(), Co(), constructor() (+40 more)

### Community 9 - "va"
Cohesion: 0.06
Nodes (85): ee, ar, br, Bt, ContextHeader(), cr(), DatabaseReaderAdapter(), dr() (+77 more)

### Community 10 - "sqlite.worker.js"
Cohesion: 0.06
Nodes (48): initSqlJs(), TODO: Make this not declare a global if used in the browser, b(), c(), d(), De(), deserialize(), f() (+40 more)

### Community 11 - "createElement"
Cohesion: 0.06
Nodes (54): ade(), aY(), BAe(), C1(), cAe(), createElement(), cue(), d3() (+46 more)

### Community 12 - "sqlite.worker.js"
Cohesion: 0.06
Nodes (48): initSqlJs(), TODO: Make this not declare a global if used in the browser, b(), c(), d(), De(), deserialize(), f() (+40 more)

### Community 13 - "ArticleMode.js"
Cohesion: 0.11
Nodes (56): ArticleMode(), be(), ce, De(), $e(), fe, ge(), he() (+48 more)

### Community 14 - "UserSettings.js"
Cohesion: 0.02
Nodes (108): AnalyticsPage, Button, buttonVariants, LS_KEYS, ur(), favoritesService, m, o (+100 more)

### Community 15 - "o"
Cohesion: 0.06
Nodes (16): b, C, constructor(), d(), E, g, h(), i (+8 more)

### Community 16 - "xe"
Cohesion: 0.07
Nodes (54): addSeriesToLibrary(), cleanupStaleTempFiles(), clearAllCache(), clearAllDownloadedResources(), createObjectStores(), deleteResource(), deleteResourceFromAndroidFilesystem(), deleteResourceFromIndexedDB() (+46 more)

### Community 17 - "UworldAdapter"
Cohesion: 0.09
Nodes (3): AmbossAdapter, NbmeAdapter, UworldAdapter

### Community 18 - ".replace"
Cohesion: 0.04
Nodes (54): add(), copy(), createBucket(), createSignedUploadUrl(), createSignedUrl(), createSignedUrls(), d7, deleteBucket() (+46 more)

### Community 19 - "DatabaseReaderAdapter.js"
Cohesion: 0.06
Nodes (65): ACe(), aIe(), bee, cCe(), cee, Cie(), DBe(), dCe() (+57 more)

### Community 20 - "K"
Cohesion: 0.09
Nodes (4): ne, nFe, wNe(), yNe()

### Community 21 - "getAttribute"
Cohesion: 0.11
Nodes (15): applyEffects(), Dfe(), fFe, getAttribute(), getHrefAttribute(), getStyle(), isFirstChild(), KN() (+7 more)

### Community 22 - "fix_myqbanks.js"
Cohesion: 0.10
Nodes (48): addImportedResources(), base64ToUint8Array(), basename(), buildImportedResource(), buildSyntheticManifest(), buildSyntheticMetadata(), candidateToUserDataRelative(), canonicalId() (+40 more)

### Community 23 - ".get"
Cohesion: 0.13
Nodes (7): e8(), eF(), eu, normalizeInstanceIdentifier(), onInit(), subscribe(), vh()

### Community 24 - "settings-config.js"
Cohesion: 0.10
Nodes (41): ALL_DATABASES, clearAllDownloadedResources(), closeAllDatabases(), closeDatabase(), constructor(), decryptIfNeeded(), deleteResource(), getAllResourceFiles() (+33 more)

### Community 25 - "no"
Cohesion: 0.12
Nodes (6): cancel(), no(), wc(), wrapCallback(), Yi(), zc

### Community 26 - "constructor"
Cohesion: 0.07
Nodes (47): _5(), a5(), addChild(), addStylesFromStyleDefinition(), applyPatches(), bindCreateImage(), constructor(), createDocumentElement() (+39 more)

### Community 27 - "sql-wasm-BuuWkxJa.js"
Cohesion: 0.09
Nodes (34): a(), Bb(), close(), constructor(), D, De(), et(), Fe() (+26 more)

### Community 28 - "to"
Cohesion: 0.07
Nodes (12): Do(), eo(), gg, mc, Qo, [Symbol.iterator](), to(), toString() (+4 more)

### Community 29 - "up"
Cohesion: 0.11
Nodes (3): getChannels(), up, Yf()

### Community 30 - "aa"
Cohesion: 0.09
Nodes (3): aa, nl(), vs()

### Community 31 - "get"
Cohesion: 0.06
Nodes (50): $8, accessor(), c0(), c5(), clear(), defineProperty(), e4(), f0() (+42 more)

### Community 32 - "SqlJsEngine"
Cohesion: 0.08
Nodes (3): SqlJsEngine, SqlJsWorkerClient, __vite__mapDeps()

### Community 34 - "FlashcardModeWrapper.js"
Cohesion: 0.07
Nodes (53): or(), j, ae(), ce(), de(), DeckQueueManager, ee(), FlashcardModeWrapper() (+45 more)

### Community 35 - ".catch"
Cohesion: 0.06
Nodes (11): catch(), finally(), getPromise(), oo(), so, ua(), uc(), va() (+3 more)

### Community 37 - "Lge"
Cohesion: 0.06
Nodes (5): Dh, Lge, lm(), request(), zl

### Community 38 - "sp"
Cohesion: 0.11
Nodes (4): gk(), _isIframeWebStorageSupported(), sp, toAbortSignal()

### Community 39 - ".toString"
Cohesion: 0.11
Nodes (16): Bv(), cloneRequestState(), delete(), fpe(), gm, Hw(), insert(), jQ() (+8 more)

### Community 40 - "crossBankAnalysisService.js"
Cohesion: 0.09
Nodes (38): buildAttemptSequence(), buildQuestionPool(), buildSearchText(), computeEPC(), computeSubjectEPC(), computeWeightedScore(), CrossBankAnalysisModule, crossBankAnalysisService (+30 more)

### Community 42 - "getStyle"
Cohesion: 0.08
Nodes (9): cOe(), eUe, INe, kFe, pNe(), renderChildren(), setViewBox(), uh() (+1 more)

### Community 43 - ".push"
Cohesion: 0.13
Nodes (5): Efe(), emSize(), L6(), mNe(), W6()

### Community 44 - "ge"
Cohesion: 0.06
Nodes (7): ge, Jge(), ji, read(), vre(), yre(), Zge

### Community 45 - "Zz"
Cohesion: 0.09
Nodes (3): r0(), Yz, Zz

### Community 46 - "myWorldSupabaseService.js"
Cohesion: 0.11
Nodes (30): constructor(), deleteProgressForBank(), getActiveSessions(), getActiveSessionsFromLocalStorage(), getLocalUserIdFallback(), getMigrationMarkerKey(), getProgress(), getProgressFromCache() (+22 more)

### Community 48 - "u"
Cohesion: 0.20
Nodes (9): Pr, shuffleArray(), createDebouncedErrorHandler(), logError(), nt, retryAsync(), safeAsyncTuple(), loggerService (+1 more)

### Community 49 - "clamp"
Cohesion: 0.07
Nodes (36): $7(), _9(), are(), c9(), clamp(), displayable(), dre(), e9() (+28 more)

### Community 50 - "concat"
Cohesion: 0.12
Nodes (7): ame(), concat(), gfe(), lFe, mfe(), prepend(), zNe()

### Community 51 - "JNe"
Cohesion: 0.11
Nodes (6): GPe(), JNe, matchesSelector(), nm, Xfe(), YPe()

### Community 53 - "JPe"
Cohesion: 0.08
Nodes (9): ANe(), fNe(), gNe(), hNe(), LNe, nne(), uNe(), Wfe (+1 more)

### Community 54 - "_c"
Cohesion: 0.19
Nodes (5): bc(), _c, deref(), hc(), yc()

### Community 56 - "om"
Cohesion: 0.05
Nodes (20): close(), componentDidCatch(), dg(), em(), error(), fn, fsync(), im (+12 more)

### Community 57 - "Zge"
Cohesion: 0.05
Nodes (23): BSe, cN(), Da, dn(), dse(), gl, hn(), index() (+15 more)

### Community 58 - "sg"
Cohesion: 0.11
Nodes (54): ArticleReader(), jt(), O(), P, W(), m(), q, an() (+46 more)

### Community 61 - "waitForAuth"
Cohesion: 0.15
Nodes (21): abandonSession(), cacheAnswerToLocalStorage(), cacheSessionToLocalStorage(), completeSession(), deleteSession(), deleteSessionsForBank(), getAllCachedSessionsForSync(), getCachedSessions() (+13 more)

### Community 63 - "od"
Cohesion: 0.11
Nodes (5): Afe(), bNe(), JPe(), oFe, Rfe()

### Community 64 - "yl"
Cohesion: 0.20
Nodes (9): aggregateByCategory(), classifyDiscipline(), classifySubject(), classifySystemStep1(), classifySystemStep2(), ja(), na(), wa() (+1 more)

### Community 65 - "._returnResult"
Cohesion: 0.18
Nodes (8): al(), dk(), HU(), lU(), VU(), yl(), yU(), zU()

### Community 68 - "readScoped"
Cohesion: 0.14
Nodes (3): cf, sf, un()

### Community 69 - "gn"
Cohesion: 0.05
Nodes (37): as(), cs(), es, Fc(), fF(), gn(), gs(), hs (+29 more)

### Community 70 - "imageInterceptor.js"
Cohesion: 0.09
Nodes (30): fixImageElement(), getActiveQBank(), getResourceIdFromPath(), init(), injectImageStyles(), installDOMFallback(), installMutationObserver(), installPeriodicScanner() (+22 more)

### Community 71 - "dc"
Cohesion: 0.23
Nodes (3): Cc, dc(), dl()

### Community 73 - "manifest.json"
Cohesion: 0.11
Nodes (17): background_color, categories, description, display, icons, lang, name, orientation (+9 more)

### Community 74 - "local-storage-service.js"
Cohesion: 0.24
Nodes (13): deleteMetadata(), deleteQuestions(), ensureInitialized(), getAllMetadata(), getDb(), getMetadata(), initialize(), localStorageService (+5 more)

### Community 77 - "patch.js"
Cohesion: 0.30
Nodes (12): bootstrap(), buildDatabaseConfig(), compactQbankFilterPills(), createManifest(), detectPlatform(), err(), loadCoreModule(), log() (+4 more)

### Community 78 - "resource-event-emitter.js"
Cohesion: 0.20
Nodes (13): constructor(), emit(), emitCatalogRefreshed(), emitDownloadComplete(), emitDownloadError(), emitDownloadProgress(), emitDownloadStarted(), emitResourceDeleted() (+5 more)

### Community 80 - "il"
Cohesion: 0.07
Nodes (11): ca, el(), fetch(), fg, fo(), il(), kl, la (+3 more)

### Community 81 - "AdminPage.js"
Cohesion: 0.53
Nodes (8): cleanSpaces(), extractAndroidModel(), getDeviceDisplayName(), getDeviceInfoString(), getPlatformIcon(), getPlatformName(), isBrowserUserAgent(), isElectronDevice()

### Community 83 - "Qa"
Cohesion: 0.17
Nodes (4): na, oa(), Qa, Rc

### Community 85 - "un"
Cohesion: 0.17
Nodes (3): Kf(), tu, uf

### Community 88 - "xf"
Cohesion: 0.15
Nodes (5): iF(), nF(), oF(), rF(), xf()

### Community 90 - "CacheService"
Cohesion: 0.19
Nodes (6): CacheService, requestStoragePersistence(), lookup(), rename(), rmdir(), xe

### Community 91 - "oc"
Cohesion: 0.42
Nodes (7): i(), n(), getAllUserIds(), getUserId(), isElectron(), isValidUserId(), parseUserIdFromJson()

### Community 94 - "ul"
Cohesion: 0.15
Nodes (5): io(), _openRedirect(), _originValidation(), ul(), zt

### Community 96 - "aI"
Cohesion: 0.15
Nodes (4): ThemeSection(), aI(), ho, Oi

### Community 98 - "fn"
Cohesion: 0.29
Nodes (6): Je, LEGACY_KEY_MAP, migrateLocalStorageKeys(), SOUND_URLS, Be(), Ve()

### Community 99 - "ImageCacheService.js"
Cohesion: 0.06
Nodes (69): ia(), Ka(), xa, fn, pn, Wa, a(), bk() (+61 more)

### Community 103 - ".getId"
Cohesion: 0.08
Nodes (29): bi, Ci(), Di, Ei(), getComponent(), getImmediate(), getOrInitializeService(), Hi() (+21 more)

### Community 105 - "LexiDrugsDatabaseAdapter"
Cohesion: 0.15
Nodes (3): FIELD_LABELS, FIELD_SEQUENCE, LexiDrugsDatabaseAdapter

### Community 106 - "local-menu.js"
Cohesion: 0.36
Nodes (10): closeMenu(), escapeHtml(), getAiSettings(), installStyles(), readJSON(), refreshLocalDatabases(), renderMenu(), setGeminiKey() (+2 more)

### Community 107 - "profile-db-refresh.js"
Cohesion: 0.40
Nodes (4): getDatabaseFileName(), resolveAndroidDbDir(), __vite__mapDeps(), Rge

### Community 108 - ".renderChildren"
Cohesion: 0.33
Nodes (6): deleteAllSessions(), getAllSessions(), getAnswersFromLocalStorage(), getSessionsFromLocalStorage(), getSessionTime(), resumeSession()

### Community 110 - "Df"
Cohesion: 0.24
Nodes (3): contains(), createIndex(), Df

### Community 111 - "ro"
Cohesion: 0.17
Nodes (4): ea(), lo, ro(), wo

### Community 112 - "Gf"
Cohesion: 0.24
Nodes (5): aF(), hf, tF(), Vf(), zf()

### Community 116 - "fetchProgressFromSupabase"
Cohesion: 0.47
Nodes (6): Be(), lookup(), Me(), qe(), rename(), rmdir()

### Community 118 - "e"
Cohesion: 0.13
Nodes (26): e(), Ho(), Ko(), ag, AJ(), cX(), d6(), dJ() (+18 more)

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
Cohesion: 0.40
Nodes (5): createNode(), Ne(), Ue(), Xa(), createNode()

### Community 131 - "ErrorBoundary"
Cohesion: 0.14
Nodes (10): _a(), qa(), Ba(), defineField(), ErrorBoundary, Fa(), Ga(), Hs() (+2 more)

### Community 132 - "b6"
Cohesion: 0.47
Nodes (6): b6(), E1(), Jre(), tne(), x6(), Zre()

### Community 133 - "tq"
Cohesion: 0.53
Nodes (6): fq(), iq(), nq(), oq(), rq(), tq()

### Community 137 - "textEncoding.js"
Cohesion: 0.67
Nodes (3): fixEncoding(), fixEncodingArray(), windows1252Map

### Community 142 - "sw-custom.js"
Cohesion: 0.83
Nodes (3): getBlob(), openDB(), serveFromIndexedDB()

## Knowledge Gaps
- **161 isolated node(s):** `AnalyticsPage`, `Q`, `ue`, `fe`, `ye` (+156 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **43 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `e()` connect `e` to `addStylesFromStyleDefinition`, `qbank.js`, `r`, `i`, `.forEach`, `.then`, `index.js`, `va`, `sqlite.worker.js`, `createElement`, `sqlite.worker.js`, `ArticleMode.js`, `UserSettings.js`, `o`, `xe`, `.replace`, `DatabaseReaderAdapter.js`, `getAttribute`, `fix_myqbanks.js`, `.get`, `settings-config.js`, `no`, `constructor`, `sql-wasm-BuuWkxJa.js`, `to`, `up`, `get`, `SqlJsEngine`, `FlashcardModeWrapper.js`, `.catch`, `ge`, `CapacitorSqliteEngine`, `JPe`, `Cl`, `om`, `Zge`, `sg`, `tc`, `od`, `._returnResult`, `.add`, `gn`, `imageInterceptor.js`, `local-storage-service.js`, `patch.js`, `un`, `xf`, `CacheService`, `oc`, `ju`, `ul`, `ImageCacheService.js`, `.getId`, `qu`, `ap`, `wf`, `fetchProgressFromSupabase`, `zb`, `fl`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `rr` connect `rr` to `vendor.js`, `gn`, `.getId`, `va`, `.createSignInResult`, `Ql`, `to`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `r()` connect `r` to `vendor.js`, `qbank.js`, `i`, `po`, `.forEach`, `.then`, `index.js`, `va`, `createElement`, `ArticleMode.js`, `UserSettings.js`, `.replace`, `DatabaseReaderAdapter.js`, `getAttribute`, `.get`, `settings-config.js`, `no`, `constructor`, `to`, `up`, `aa`, `get`, `SqlJsEngine`, `FlashcardModeWrapper.js`, `.catch`, `Lge`, `sp`, `.toString`, `getStyle`, `ge`, `clamp`, `JNe`, `CapacitorSqliteEngine`, `JPe`, `_c`, `Cl`, `om`, `Zge`, `sg`, `hk`, `tc`, `od`, `._returnResult`, `.add`, `gn`, `dc`, `fix_images.js`, `Pu`, `il`, `t`, `Eg`, `xf`, `.ensureAvailable`, `ul`, `aI`, `ImageCacheService.js`, `bf`, `.getId`, `ap`, `Df`, `ro`, `Gf`, `e`, `fp`, `zb`, `fl`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 266 inferred relationships involving `r()` (e.g. with `ArticleMode()` and `ne()`) actually correct?**
  _`r()` has 266 INFERRED edges - model-reasoned connections that need verification._
- **Are the 157 inferred relationships involving `o()` (e.g. with `pe()` and `X()`) actually correct?**
  _`o()` has 157 INFERRED edges - model-reasoned connections that need verification._
- **Are the 181 inferred relationships involving `i()` (e.g. with `pe()` and `.copyDatabaseFromAndroidFilesystem()`) actually correct?**
  _`i()` has 181 INFERRED edges - model-reasoned connections that need verification._
- **Are the 118 inferred relationships involving `a()` (e.g. with `.constructor()` and `.loadDatabase()`) actually correct?**
  _`a()` has 118 INFERRED edges - model-reasoned connections that need verification._