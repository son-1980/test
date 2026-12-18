/* =========================================================================
   콩콩 두뇌 체조 — 메인 앱 (js/app.js)
   화면 라우팅(해시) · 홈(오늘의 코스·연속 출석·달력) · 놀이 · 결과 · 안내 문서
   ========================================================================= */
(function () {
  var L = window.BRAIN_LANG;
  var CFG = window.BRAIN_CONFIG || {};
  var U = Brain.ui;
  var S = Brain.store;
  var A = Brain.audio;
  var ORDER = L.games.order;
  var ROUTINE_KEY = "konkong_routine_v1";

  var app = {
    view: null,
    currentGame: null,
    currentGameId: null,
    calView: null,
    routine: { active: false, current: null }
  };

  /* ---------------- 루틴(오늘의 4종 코스) 상태 ---------------- */
  function loadRoutine() {
    try {
      var raw = window.sessionStorage.getItem(ROUTINE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p.active === "boolean") app.routine = { active: p.active, current: ORDER.indexOf(p.current) !== -1 ? p.current : null };
      }
    } catch (e) {}
  }
  function saveRoutine() {
    try { window.sessionStorage.setItem(ROUTINE_KEY, JSON.stringify(app.routine)); } catch (e) {}
  }
  function firstUndoneGame() {
    var day = S.getDay(S.todayStr());
    for (var i = 0; i < ORDER.length; i++) {
      var id = ORDER[i];
      if (!day || !day.games || !day.games[id]) return id;
    }
    return null;
  }

  /* ---------------- 라우팅 ---------------- */
  function parseHash() {
    var h = (window.location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean).map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
    if (!parts.length) return { name: "home" };
    if (parts[0] === "play" && ORDER.indexOf(parts[1]) !== -1) return { name: "play", id: parts[1] };
    if (parts[0] === "result") {
      if (parts[1] === "all") return { name: "result", id: "all" };
      if (ORDER.indexOf(parts[1]) !== -1) return { name: "result", id: parts[1] };
    }
    if (["tips", "about", "privacy", "terms"].indexOf(parts[0]) !== -1) return { name: "doc", id: parts[0] };
    return { name: "notfound" };
  }
  function go(hash) {
    if (window.location.hash === hash) render();
    else window.location.hash = hash;
  }

  function setTitle(route) {
    var t = L.site.name + " — " + L.site.tagline;
    if (route.name === "play") t = L.games[route.id].title + " | " + L.site.name;
    else if (route.name === "result") {
      if (route.id === "all") t = L.result.allDoneTitle + " | " + L.site.name;
      else t = L.games[route.id].title + " | " + L.site.name;
    } else if (route.name === "doc") {
      var d = L[route.id];
      t = ((d && d.title) || "") + " | " + L.site.name;
    } else if (route.name === "notfound") {
      t = L.errors.notFoundTitle + " | " + L.site.name;
    }
    document.title = t;
  }

  function render() {
    if (app.currentGame && app.currentGame.destroy) { try { app.currentGame.destroy(); } catch (e) {} }
    app.currentGame = null;
    app.currentGameId = null;
    U.closeAllModals();

    var route = parseHash();
    renderTopbar();
    U.clear(app.view);

    if (route.name === "home") renderHome();
    else if (route.name === "play") renderPlay(route.id);
    else if (route.name === "result") renderResult(route.id);
    else if (route.name === "doc") renderDoc(route.id);
    else renderNotFound();

    setTitle(route);
    try { window.scrollTo(0, 0); } catch (e) {}
    window.__brainTest = window.__brainTest || {};
    window.__brainTest.route = route.name;
    window.__brainTest.routeId = route.id || null;
    window.__brainTest.summary = S.todaySummary();
    window.__brainTest.storageOk = S.isStorageOk();
    window.__brainTest.standalone = U.isStandalone();
    window.__brainTest.canPrompt = U.canPrompt();
  }

  /* ---------------- 상단 바 ---------------- */
  function renderTopbar() {
    var tb = document.getElementById("topbar");
    if (!tb) return;
    U.clear(tb);
    var brand = U.el("button", { class: "brand", type: "button", "aria-label": L.site.name + " — " + L.topbar.home },
      U.el("img", { class: "brand-logo", src: "assets/img/mascot.webp", alt: "" }),
      U.el("span", { class: "brand-text" },
        U.el("span", { class: "brand-name", text: L.site.name }),
        U.el("span", { class: "brand-tag", text: L.site.tagline })
      )
    );
    brand.addEventListener("click", function () { A.tap(); go("#/"); });

    var on = S.getSettings().sound;
    var soundBtn = U.el("button", {
      class: "round-btn", type: "button", id: "soundBtn",
      "aria-pressed": on ? "true" : "false",
      "aria-label": L.topbar.soundToggle,
      title: on ? L.topbar.soundOn : L.topbar.soundOff,
      text: on ? "🔊" : "🔇"
    });
    soundBtn.addEventListener("click", toggleSound);
    tb.appendChild(brand);
    tb.appendChild(soundBtn);
  }
  function toggleSound() {
    var on = !S.getSettings().sound;
    S.setSound(on);
    A.setEnabled(on);
    var b = document.getElementById("soundBtn");
    if (b) {
      b.textContent = on ? "🔊" : "🔇";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.title = on ? L.topbar.soundOn : L.topbar.soundOff;
    }
    if (on) A.tap();
    U.toast(on ? L.topbar.soundOn : L.topbar.soundOff, 1200);
  }

  /* ---------------- 공통 조각 ---------------- */
  function homeBtn(label, cls) {
    var b = U.el("button", { type: "button", class: "btn " + (cls || ""), text: label || L.result.home });
    b.addEventListener("click", function () { A.tap(); go("#/"); });
    return b;
  }

  function streakPill(sum) {
    var st = sum.streak;
    if (st.playedToday && st.days > 0) {
      var kids = [U.fmt(L.streak.active, { n: st.days })];
      if (sum.bestStreak > st.days) kids.push(U.el("span", { class: "streak-best", text: U.fmt(L.streak.best, { n: sum.bestStreak }) }));
      return U.el("span", { class: "streak-pill" }, kids);
    }
    if (st.days > 0) return U.el("span", { class: "streak-pill" }, U.fmt(L.streak.yesterday, { n: st.days }));
    return U.el("span", { class: "streak-pill cold", text: L.streak.zero });
  }

  function ringEl(score, caption) {
    var pct = Math.max(0, Math.min(100, score));
    var ring = U.el("div", {
      class: "score-ring", role: "img",
      "aria-label": caption + " " + score + L.common.scoreUnit,
      style: { "--pct": pct + "%" }
    }, U.el("div", { class: "inner" },
      U.el("span", { class: "num", text: String(score) }),
      U.el("span", { class: "unit", text: L.common.scoreUnit })
    ));
    return U.el("div", null, ring, U.el("p", { class: "score-cap", text: caption }));
  }

  function resultGamesList(sum) {
    var list = U.el("div", { class: "result-games" });
    ORDER.forEach(function (id) {
      var g = L.games[id];
      var rec = sum.day && sum.day.games ? sum.day.games[id] : null;
      list.appendChild(U.el("div", { class: "rg-row" + (rec ? " done" : "") },
        U.el("img", { src: g.icon, alt: "" }),
        U.el("span", { class: "rg-name", text: g.title }),
        U.el("span", { class: "rg-score", text: rec ? U.fmt(L.result.pointsShort, { score: rec.score }) + " " + "★".repeat(rec.stars) : L.result.notPlayed })
      ));
    });
    return list;
  }

  function calendarCard() {
    if (!app.calView) { var t = new Date(); app.calView = { y: t.getFullYear(), m: t.getMonth() }; }
    var card = U.el("section", { class: "card", style: { marginTop: "14px" } });
    card.appendChild(U.el("h2", { class: "sec-title" }, U.el("span", { "aria-hidden": "true", text: "🗓" }), U.el("span", { text: L.home.calendarTitle })));
    fillCalendar(card);
    return card;
  }
  function fillCalendar(card) {
    var old = card.querySelector(".cal-holder");
    if (old) card.removeChild(old);
    var holder = U.el("div", { class: "cal-holder" });
    U.renderCalendar(holder, app.calView.y, app.calView.m, {
      nav: true,
      onMonth: function (delta) {
        var d = new Date(app.calView.y, app.calView.m + delta, 1);
        var now = new Date();
        if (d.getFullYear() > now.getFullYear() || (d.getFullYear() === now.getFullYear() && d.getMonth() > now.getMonth())) return;
        app.calView = { y: d.getFullYear(), m: d.getMonth() };
        fillCalendar(card);
      }
    });
    card.appendChild(holder);
  }

  /* ---------------- PWA 설치 버튼 ---------------- */
  function renderInstallCard() {
    var I = L.install;
    if (U.isStandalone()) return U.el("section", { class: "install-card", id: "installCard", hidden: true });
    var ready = U.canPrompt();
    var cta = U.el("button", { type: "button", class: "install-cta", id: "installCta", "aria-label": ready ? I.buttonReady : I.buttonGuide },
      U.el("span", { class: "ic" }, U.el("img", { src: "assets/img/icon-512.png", alt: "" })),
      U.el("span", { class: "tx" },
        U.el("span", { class: "t1", style: { display: "block" }, text: ready ? I.buttonReady : I.buttonGuide }),
        U.el("span", { class: "t2", style: { display: "block" }, text: I.buttonSub })
      ),
      U.el("span", { class: "go", "aria-hidden": "true", text: "›" })
    );
    cta.addEventListener("click", onInstallClick);
    return U.el("section", { class: "install-card", id: "installCard", style: { marginTop: "14px" } }, cta);
  }
  function onInstallClick() {
    var I = L.install;
    A.tap();
    if (U.canPrompt()) {
      U.promptInstall().then(function (res) {
        if (res.outcome === "accepted") { U.toast(I.installedToast); refreshInstallUI(); }
        else if (res.outcome === "dismissed") { U.toast(I.dismissedToast); refreshInstallUI(); }
        else U.showInstallGuide();
      });
    } else {
      U.showInstallGuide();
    }
  }
  function refreshInstallUI() {
    var card = document.getElementById("installCard");
    window.__brainTest = window.__brainTest || {};
    window.__brainTest.canPrompt = U.canPrompt();
    window.__brainTest.standalone = U.isStandalone();
    if (!card) return;
    if (U.isStandalone()) { card.hidden = true; return; }
    card.hidden = false;
    var ready = U.canPrompt(); var I = L.install;
    var t1 = card.querySelector(".t1"); if (t1) t1.textContent = ready ? I.buttonReady : I.buttonGuide;
    var cta = card.querySelector(".install-cta"); if (cta) cta.setAttribute("aria-label", ready ? I.buttonReady : I.buttonGuide);
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    var sum = S.todaySummary();
    var hour = new Date().getHours();
    var gkey = hour >= 5 && hour < 11 ? "morning" : hour >= 11 && hour < 17 ? "lunch" : hour >= 17 && hour < 22 ? "evening" : "night";
    var wrap = U.el("div", { class: "home" });

    wrap.appendChild(U.el("section", { class: "hero" },
      U.el("img", { class: "hero-mascot", src: "assets/img/mascot.webp", alt: L.site.mascotName }),
      U.el("div", { class: "hero-bubble" },
        U.el("div", null,
          U.el("span", { class: "hero-name", text: L.site.mascotName }),
          document.createTextNode(L.home.greetings[gkey])
        )
      )
    ));

    wrap.appendChild(U.el("div", { style: { textAlign: "center", margin: "0 0 12px" } }, streakPill(sum)));

    /* 오늘의 두뇌 체조 카드 */
    var card = U.el("section", { class: "routine-card", "aria-labelledby": "routineTitle" });
    card.appendChild(U.el("div", { class: "routine-top" },
      U.el("div", null,
        U.el("h2", { class: "routine-title", id: "routineTitle", text: L.home.routineTitle }),
        U.el("p", { class: "routine-sub", text: L.home.routineSub })
      )
    ));

    var prog = U.el("div", { class: "routine-progress" });
    ORDER.forEach(function (id) {
      var rec = sum.day && sum.day.games ? sum.day.games[id] : null;
      var item = U.el("div", { class: "rp-item" + (rec ? " done" : "") },
        U.el("div", { class: "rp-dot" },
          U.el("img", { src: L.games[id].icon, alt: "" }),
          rec ? U.el("span", { class: "rp-check", "aria-hidden": "true", text: "✓" }) : null
        ),
        U.el("span", { class: "rp-name", text: L.games[id].short })
      );
      item.setAttribute("aria-label", L.games[id].short + " — " + (rec ? U.fmt(L.home.gameStatusDone, { score: rec.score }) : L.home.gameStatusTodo));
      prog.appendChild(item);
    });
    card.appendChild(prog);

    var scoreBox = U.el("div", { class: "today-score" + (sum.score === null ? " empty" : "") },
      U.el("span", { class: "ts-label", text: L.home.todayScore }),
      U.el("span", { class: "ts-num", text: sum.score === null ? "–" : String(sum.score) }),
      sum.score === null ? null : U.el("span", { class: "ts-unit", text: L.home.scoreUnit })
    );
    var meta = U.el("div", { class: "today-meta" },
      U.el("span", null, sum.count > 0 ? U.el("strong", { text: U.fmt(L.home.doneOf, { n: sum.count }) }) : L.home.noneYet),
      U.el("span", { text: sum.day ? "✓ " + L.home.todayStamp : L.home.todayNoStamp })
    );
    card.appendChild(U.el("div", { class: "today-stats" }, scoreBox, meta));

    var actions = U.el("div", { class: "routine-actions" });
    if (sum.allDone) {
      var see = U.el("button", { type: "button", class: "btn", text: L.home.allDoneEmoji + " " + L.home.allDone });
      see.addEventListener("click", function () { A.tap(); go("#/result/all"); });
      var replay = U.el("button", { type: "button", class: "btn secondary", text: L.home.replay });
      replay.addEventListener("click", function () { A.tap(); startRoutine(true); });
      actions.appendChild(see);
      actions.appendChild(replay);
    } else {
      var start = U.el("button", { type: "button", class: "btn", text: (sum.count > 0 ? L.home.resume : L.home.start) + " " + L.home.startEmoji });
      start.addEventListener("click", function () { A.tap(); startRoutine(false); });
      actions.appendChild(start);
    }
    card.appendChild(actions);
    wrap.appendChild(card);

    /* 설치 카드 (홈 화면에서 바로 보이도록 루틴 카드 아래에 배치) */
    wrap.appendChild(renderInstallCard());

    /* 골라서 바로 하기 */
    wrap.appendChild(U.el("h2", { class: "sec-title", style: { marginTop: "20px" }, text: L.home.pickTitle }));
    wrap.appendChild(U.el("p", { class: "sec-sub", text: L.home.pickSub }));
    var list = U.el("div", { class: "game-list" });
    ORDER.forEach(function (id) {
      var g = L.games[id];
      var rec = sum.day && sum.day.games ? sum.day.games[id] : null;
      var b = U.el("button", { type: "button", class: "game-card" + (rec ? " done" : ""), "data-game": id },
        U.el("span", { class: "g-icon" }, U.el("img", { src: g.icon, alt: "", draggable: "false" })),
        U.el("span", { class: "g-body" },
          U.el("span", { class: "g-head" },
            U.el("span", { class: "g-no", text: String(g.no) }),
            U.el("span", { class: "g-title", text: g.title }),
            U.el("span", { class: "g-badge", text: g.badge })
          ),
          U.el("span", { class: "g-desc", style: { display: "block" }, text: g.desc }),
          U.el("span", { class: "g-status", text: rec ? "✓ " + U.fmt(L.home.gameStatusDone, { score: rec.score }) : L.home.gameStatusTodo })
        ),
        U.el("span", { class: "g-arrow", "aria-hidden": "true", text: "›" })
      );
      b.addEventListener("click", function () { A.tap(); startSingle(id); });
      list.appendChild(b);
    });
    wrap.appendChild(list);

    /* 광고 자리 (홈 — 놀이 목록 아래) */
    wrap.appendChild(U.adSlot("top"));

    wrap.appendChild(calendarCard());

    wrap.appendChild(renderFooter());
    app.view.appendChild(wrap);
  }

  function renderFooter() {
    var f = U.el("footer", { class: "foot" });
    var links = U.el("div", { class: "foot-links" });
    [["tips", L.nav.tips], ["about", L.nav.about], ["privacy", L.nav.privacy], ["terms", L.nav.terms]].forEach(function (pair) {
      links.appendChild(U.el("a", { href: "#/" + pair[0], text: pair[1] }));
    });
    f.appendChild(links);
    f.appendChild(U.el("p", { class: "foot-note", text: L.home.footerNote }));
    f.appendChild(U.el("p", { class: "foot-copy", text: "© 2026 " + L.site.name + " · " + L.site.copyright }));
    var reset = U.el("button", { type: "button", text: L.home.resetBtn });
    reset.addEventListener("click", function () {
      U.confirmDialog({ title: L.home.resetConfirmTitle, body: L.home.resetConfirmBody, yes: L.home.resetYes, no: L.home.resetNo }).then(function (ok) {
        if (!ok) return;
        S.resetAll();
        U.toast(L.home.resetDone);
        render();
      });
    });
    f.appendChild(U.el("div", { class: "foot-reset" }, reset));
    return f;
  }

  /* ---------------- 루틴/단일 시작 ---------------- */
  function startRoutine(force) {
    app.routine.active = true;
    var next = force ? null : firstUndoneGame();
    var id = next || ORDER[0];
    app.routine.current = id;
    saveRoutine();
    go("#/play/" + id);
  }
  function startSingle(id) {
    app.routine.active = false;
    app.routine.current = null;
    saveRoutine();
    go("#/play/" + id);
  }

  /* ---------------- 놀이 화면 ---------------- */
  function renderPlay(id) {
    var g = L.games[id];
    if (app.routine.active) {
      if (app.routine.current && app.routine.current !== id) { app.routine.active = false; app.routine.current = null; }
      else { app.routine.current = id; }
      saveRoutine();
    }

    var wrap = U.el("div", { class: "play" });
    var top = U.el("div", { class: "play-top" });
    var back = U.el("button", { type: "button", class: "back-btn", text: "‹ " + L.games.common.exit });
    back.addEventListener("click", function () {
      U.confirmDialog({
        title: L.games.common.exitConfirmTitle, body: L.games.common.exitConfirmBody,
        yes: L.games.common.exitYes, no: L.games.common.exitNo
      }).then(function (ok) {
        if (!ok) return;
        app.routine.active = false; app.routine.current = null; saveRoutine();
        go("#/");
      });
    });
    top.appendChild(back);
    top.appendChild(U.el("span", { class: "pill play-badge", text: g.badge }));
    wrap.appendChild(top);

    wrap.appendChild(U.el("div", { class: "play-head" },
      U.el("h1", { class: "play-title" },
        U.el("span", { class: "g-no", text: String(g.no) }),
        U.el("span", { text: g.title })
      ),
      U.el("p", { class: "play-howto", text: g.howto })
    ));

    var root = U.el("div", { id: "gameRoot" });
    wrap.appendChild(root);
    app.view.appendChild(wrap);

    window.__brainTest = window.__brainTest || {};
    window.__brainTest.currentGame = id;
    window.__brainTest.routine = app.routine.active;

    app.currentGameId = id;
    app.currentGame = Brain.games.create(id, {
      root: root,
      onComplete: function (result) { onGameComplete(id, result); },
      debug: function (obj) { window.__brainTest = Object.assign(window.__brainTest || {}, obj); }
    });
  }

  function onGameComplete(id, result) {
    app.currentGame = null;
    app.currentGameId = null;
    S.recordGame(id, result);
    var sum = S.todaySummary();
    if (app.routine.active && sum.allDone) {
      app.routine.active = false;
      app.routine.current = null;
      saveRoutine();
      go("#/result/all");
      return;
    }
    go("#/result/" + id);
  }

  /* ---------------- 결과 화면 ---------------- */
  function resultHero(o) {
    var box = U.el("section", { class: "result-hero" });
    box.appendChild(U.el("img", { class: "result-mascot", src: "assets/img/mascot.webp", alt: L.site.mascotName }));
    box.appendChild(U.el("h1", { class: "result-title", text: o.title }));
    if (o.sub) box.appendChild(U.el("p", { class: "result-sub", text: o.sub }));
    var n = U.starsFor(o.starsScore);
    box.appendChild(U.starsEl(n, U.fmt(L.result.starsAria, { n: n }) + " — " + L.praise.stars[n === 3 ? "three" : n === 2 ? "two" : "one"]));
    box.appendChild(ringEl(o.score, o.caption));
    if (o.praise) box.appendChild(U.el("p", { class: "praise", text: o.praise }));
    return box;
  }

  function renderResult(idOrAll) {
    var sum = S.todaySummary();
    var isAll = idOrAll === "all";
    var wrap = U.el("div", { class: "result" });

    if (isAll && !sum.allDone) {
      wrap.appendChild(U.el("section", { class: "card", style: { textAlign: "center" } },
        U.el("img", { class: "result-mascot", src: "assets/img/mascot.webp", alt: "" }),
        U.el("h1", { class: "result-title", text: L.result.allDoneTitle }),
        U.el("p", { class: "result-sub", text: L.result.noGamesYet }),
        U.el("div", { class: "actions" }, homeBtn())
      ));
      app.view.appendChild(wrap);
      return;
    }

    var rec = null;
    if (!isAll) {
      rec = sum.day && sum.day.games ? sum.day.games[idOrAll] : null;
      if (!rec) {
        wrap.appendChild(U.el("section", { class: "card", style: { textAlign: "center" } },
          U.el("img", { class: "result-mascot", src: "assets/img/mascot.webp", alt: "" }),
          U.el("h1", { class: "result-title", text: L.games[idOrAll].title }),
          U.el("p", { class: "result-sub", text: L.result.noGamesYet }),
          U.el("div", { class: "actions" }, homeBtn())
        ));
        app.view.appendChild(wrap);
        return;
      }
    }

    var score = sum.score === null ? 0 : sum.score;
    var nextId = app.routine.active ? firstUndoneGame() : null;

    if (isAll) {
      wrap.appendChild(resultHero({
        title: L.result.allDoneTitle,
        sub: L.result.allDoneSub,
        starsScore: score,
        score: score,
        caption: L.result.todayTitle,
        praise: U.praiseOverall(score, sum.today + ":all")
      }));
      wrap.appendChild(U.el("div", { style: { textAlign: "center", margin: "0 0 12px" } }, streakPill(sum)));
      wrap.appendChild(U.el("section", { class: "card result-section" },
        U.el("h2", { class: "sec-title", text: L.result.allGames }),
        resultGamesList(sum)
      ));
      wrap.appendChild(U.adSlot("mid"));
      wrap.appendChild(calendarCard());
    } else {
      var g = L.games[idOrAll];
      var praise = U.praiseOverall(score, sum.today + ":all");
      wrap.appendChild(resultHero({
        title: U.fmt(L.result.gameDoneTitle, { title: g.title }),
        starsScore: rec.score,
        score: score,
        caption: L.result.todayTitle,
        praise: praise
      }));
      wrap.appendChild(U.el("div", { style: { textAlign: "center", margin: "0 0 10px" } },
        U.el("span", { class: "pill" + (sum.allDone ? " mint" : ""), text: U.fmt(L.result.pointsShort, { score: rec.score }) + " · " + L.result.gameScoreLabel }),
        " ",
        streakPill(sum)
      ));
      wrap.appendChild(U.el("section", { class: "card result-section" },
        U.el("h2", { class: "sec-title", text: U.fmt(L.result.todayPartial, { n: sum.count }) }),
        resultGamesList(sum)
      ));
      if (nextId) {
        wrap.appendChild(U.el("p", { class: "sec-sub", style: { textAlign: "center", margin: "12px 0 0" }, text: L.result.betweenNote }));
      }
      wrap.appendChild(U.adSlot("mid"));
      wrap.appendChild(calendarCard());
    }

    /* 버튼들 */
    var actions = U.el("div", { class: "actions" });
    if (!isAll) {
      if (nextId && app.routine.active) {
        var nextG = L.games[nextId];
        var nextBtn = U.el("button", { type: "button", class: "btn", id: "nextGameBtn", text: L.result.nextGame + " — " + nextG.emoji + " " + nextG.title + " ▶" });
        nextBtn.addEventListener("click", function () {
          A.tap();
          app.routine.current = nextId;
          saveRoutine();
          go("#/play/" + nextId);
        });
        actions.appendChild(nextBtn);
      }
      if (sum.allDone) {
        var seeCard = U.el("button", { type: "button", class: "btn mint", text: L.result.seeCard });
        seeCard.addEventListener("click", function () { A.tap(); go("#/result/all"); });
        actions.appendChild(seeCard);
      }
      var row2 = U.el("div", { class: "row2" });
      var again = U.el("button", { type: "button", class: "btn secondary", text: L.result.again });
      again.addEventListener("click", function () { A.tap(); go("#/play/" + idOrAll); });
      row2.appendChild(again);
      row2.appendChild(homeBtn(L.result.home, "secondary"));
      actions.appendChild(row2);
    } else {
      /* 완료 카드 저장 */
      var saveBtn = U.el("button", { type: "button", class: "btn", id: "saveCardBtn", text: L.result.saveCard });
      saveBtn.addEventListener("click", function () {
        if (saveBtn.disabled) return;
        A.stamp();
        var old = saveBtn.textContent;
        saveBtn.disabled = true;
        saveBtn.textContent = L.card.generating;
        Brain.card.saveToday().then(function () {
          saveBtn.disabled = false;
          saveBtn.textContent = old;
        }).catch(function () {
          saveBtn.disabled = false;
          saveBtn.textContent = old;
          U.toast(L.errors.storageWarn, 2600);
        });
      });
      actions.appendChild(saveBtn);

      var shareBtn = U.el("button", { type: "button", class: "btn mint", id: "shareBtn", text: "📤 " + L.result.share });
      shareBtn.addEventListener("click", function () { A.tap(); shareToday(shareBtn); });
      actions.appendChild(shareBtn);

      var row3 = U.el("div", { class: "row2" });
      var copyBtn = U.el("button", { type: "button", class: "btn secondary", id: "copyLinkBtn", text: "🔗 " + L.result.copyLink });
      copyBtn.addEventListener("click", function () { A.tap(); copyShareLink(); });
      row3.appendChild(copyBtn);
      row3.appendChild(homeBtn(L.result.home, "secondary"));
      actions.appendChild(row3);

      var replayAll = U.el("button", { type: "button", class: "btn ghost", id: "replayAllBtn", text: "🔄 " + L.home.replay });
      replayAll.addEventListener("click", function () { A.tap(); startRoutine(true); });
      actions.appendChild(replayAll);
    }
    wrap.appendChild(actions);
    wrap.appendChild(U.adSlot("bottom"));

    app.view.appendChild(wrap);
  }

  /* ---------------- 공유 ---------------- */
  function siteUrl() {
    var cfg = window.BRAIN_CONFIG || {};
    if (cfg.SITE_URL) return cfg.SITE_URL;
    return window.location.origin + window.location.pathname;
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyShareLink() {
    var url = siteUrl();
    copyText(url).then(function (ok) {
      if (ok) U.toast(L.result.copied);
      else U.toast(url, 4000);
    });
  }
  function shareToday(btn) {
    var sum = S.todaySummary();
    var score = sum.score === null ? 0 : sum.score;
    var text = U.fmt(L.result.shareText, { score: score });
    var title = U.fmt(L.result.shareTitle, { score: score });
    var url = siteUrl();
    return Brain.card.fileToday().then(function (built) {
      if (built.file && navigator.canShare && navigator.canShare({ files: [built.file] })) {
        return navigator.share({ files: [built.file], title: title, text: text });
      }
      if (navigator.share) return navigator.share({ title: title, text: text, url: url });
      copyShareLink();
    }).catch(function (err) {
      if (err && err.name === "AbortError") return;
      if (navigator.share) {
        return navigator.share({ title: title, text: text, url: url }).catch(function (e2) {
          if (!e2 || e2.name !== "AbortError") copyShareLink();
        });
      }
      copyShareLink();
    });
  }

  /* ---------------- 안내 문서 (팁·소개·개인정보·약관) ---------------- */
  function docTopBack() {
    var top = U.el("div", { class: "play-top" });
    var back = U.el("button", { type: "button", class: "back-btn", text: "‹ " + L.result.home });
    back.addEventListener("click", function () { A.tap(); go("#/"); });
    top.appendChild(back);
    return top;
  }
  function contactBlock() {
    return U.el("p", null, U.el("a", { href: L.site.contactUrl, target: "_blank", rel: "noopener", text: L.site.contactLabel + " ↗" }));
  }

  function renderDoc(kind) {
    var wrap = U.el("div", { class: "doc" });
    wrap.appendChild(docTopBack());

    if (kind === "tips") {
      var T = L.tips;
      wrap.appendChild(U.el("div", { class: "doc-head" },
        U.el("h1", { class: "doc-title", text: "🌱 " + T.title }),
        U.el("p", { class: "doc-sub", text: T.subtitle })
      ));
      var stack = U.el("div", { class: "stack" });
      T.articles.forEach(function (a) {
        var art = U.el("article", { class: "card tip-card" },
          U.el("div", { class: "tip-emoji", "aria-hidden": "true", text: a.emoji }),
          U.el("h2", { text: a.title }),
          U.el("p", { class: "tip-summary", text: a.summary })
        );
        a.body.forEach(function (p) { art.appendChild(U.el("p", { text: p })); });
        stack.appendChild(art);
      });
      wrap.appendChild(stack);
      wrap.appendChild(U.el("div", { class: "doc-note", text: T.disclaimer }));
      var b = U.el("button", { type: "button", class: "btn secondary doc-back", text: T.back });
      b.addEventListener("click", function () { A.tap(); go("#/"); });
      wrap.appendChild(b);
    } else if (kind === "about") {
      var A_ = L.about;
      wrap.appendChild(U.el("div", { class: "doc-head" },
        U.el("h1", { class: "doc-title", text: "🐰 " + A_.title }),
        U.el("p", { class: "doc-sub", text: A_.subtitle })
      ));
      var c = U.el("section", { class: "card" });
      c.appendChild(U.el("p", { class: "doc-intro", text: A_.intro }));
      A_.sections.forEach(function (s) {
        var sec = U.el("div", { class: "doc-section" }, U.el("h2", { text: s.heading }));
        var ul = U.el("ul", { class: "doc-list" });
        s.list.forEach(function (li) { ul.appendChild(U.el("li", { text: li })); });
        sec.appendChild(ul);
        c.appendChild(sec);
      });
      wrap.appendChild(c);
      wrap.appendChild(U.el("div", { class: "doc-note", text: A_.notice }));
      wrap.appendChild(U.el("section", { class: "card", style: { marginTop: "12px" } },
        U.el("h2", { class: "sec-title", text: L.site.contactLabel }),
        contactBlock()
      ));
      var b2 = U.el("button", { type: "button", class: "btn secondary doc-back", text: A_.back });
      b2.addEventListener("click", function () { A.tap(); go("#/"); });
      wrap.appendChild(b2);
    } else {
      var D = L[kind];
      wrap.appendChild(U.el("div", { class: "doc-head" },
        U.el("h1", { class: "doc-title", text: D.title }),
        U.el("p", { class: "doc-sub", text: D.subtitle })
      ));
      var c2 = U.el("section", { class: "card" });
      if (D.intro) c2.appendChild(U.el("p", { class: "doc-intro", text: D.intro }));
      D.sections.forEach(function (s) {
        var sec = U.el("div", { class: "doc-section" }, U.el("h2", { text: s.heading }));
        (s.paragraphs || []).forEach(function (p) { sec.appendChild(U.el("p", { text: p })); });
        if (s.list) {
          var ul = U.el("ul", { class: "doc-list" });
          s.list.forEach(function (li) { ul.appendChild(U.el("li", { text: li })); });
          sec.appendChild(ul);
        }
        c2.appendChild(sec);
      });
      if (D.updated) c2.appendChild(U.el("p", { class: "doc-updated", text: D.updated }));
      wrap.appendChild(c2);
      wrap.appendChild(U.el("section", { class: "card", style: { marginTop: "12px" } },
        U.el("h2", { class: "sec-title", text: D.contactHeading }),
        U.el("p", { class: "doc-intro", style: { margin: "0 0 6px" }, text: D.contactText }),
        contactBlock()
      ));
      var b3 = U.el("button", { type: "button", class: "btn secondary doc-back", text: D.back });
      b3.addEventListener("click", function () { A.tap(); go("#/"); });
      wrap.appendChild(b3);
    }
    app.view.appendChild(wrap);
  }

  function renderNotFound() {
    var wrap = U.el("div", { class: "doc" });
    wrap.appendChild(U.el("section", { class: "card", style: { textAlign: "center" } },
      U.el("img", { class: "result-mascot", src: "assets/img/mascot.webp", alt: "" }),
      U.el("h1", { class: "result-title", text: L.errors.notFoundTitle }),
      U.el("p", { class: "result-sub", text: L.errors.notFoundBody }),
      U.el("div", { class: "actions" }, homeBtn(L.errors.goHome))
    ));
    app.view.appendChild(wrap);
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    app.view = document.getElementById("view");
    document.documentElement.lang = L.code || "ko";
    A.setEnabled(S.getSettings().sound);

    document.addEventListener("pointerdown", function () { A.unlock(); }, { passive: true });
    window.addEventListener("hashchange", function () { render(); });
    window.addEventListener("brain-install-available", refreshInstallUI);
    window.addEventListener("brain-install-changed", refreshInstallUI);
    window.addEventListener("brain-installed", function () {
      U.toast(L.install.installedToast);
      refreshInstallUI();
    });
    try {
      var mq = window.matchMedia("(display-mode: standalone)");
      if (mq && mq.addEventListener) mq.addEventListener("change", refreshInstallUI);
    } catch (e) {}

    U.injectAdsenseScript();
    loadRoutine();

    if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }

    render();

    if (!S.isStorageOk()) U.toast(L.errors.storageWarn, 3200);
    window.__brainReady = true;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
