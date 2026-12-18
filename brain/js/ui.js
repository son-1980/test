/* =========================================================================
   콩콩 두뇌 체조 — 공통 UI 도우미 (js/ui.js)
   DOM 만들기 · 토스트 · 모달 · 광고 자리 · 출석 달력 · PWA 설치 안내
   ========================================================================= */
window.Brain = window.Brain || {};

Brain.ui = (function () {
  function L() { return window.BRAIN_LANG; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- DOM ---------- */
  function append(node, children) {
    children.forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) { append(node, c); return; }
      if (c instanceof Node) node.appendChild(c);
      else node.appendChild(document.createTextNode(String(c)));
    });
  }
  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k === "dataset") Object.assign(node.dataset, v);
        else if (k === "style" && typeof v === "object") {
          Object.keys(v).forEach(function (sk) {
            if (sk.indexOf("--") === 0) node.style.setProperty(sk, v[sk]);
            else node.style[sk] = v[sk];
          });
        }
        else if (k.indexOf("on") === 0 && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      });
    }
    append(node, Array.prototype.slice.call(arguments, 2));
    return node;
  }
  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }

  /* ---------- 문자열 ---------- */
  function fmt(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] !== undefined && vars[k] !== null ? vars[k] : m;
    });
  }
  function hash(str) {
    var h = 0;
    String(str);
    for (var i = 0; i < String(str).length; i++) { h = ((h << 5) - h) + String(str).charCodeAt(i); h |= 0; }
    return h;
  }
  function pick(arr, seed) {
    if (!arr || !arr.length) return "";
    if (seed === undefined || seed === null) return arr[Math.floor(Math.random() * arr.length)];
    return arr[Math.abs(hash(seed)) % arr.length];
  }
  function fmtNum(n) { return Number(n).toLocaleString(L().numberLocale || "ko-KR"); }
  function fmtWon(n) { return fmtNum(n) + L().common.won; }

  function starsFor(score) { return score >= 90 ? 3 : score >= 70 ? 2 : 1; }
  function praiseOverall(score, seed) {
    var bands = L().praise.overall;
    for (var i = 0; i < bands.length; i++) { if (score >= bands[i].min) return pick(bands[i].messages, seed); }
    return pick(bands[bands.length - 1].messages, seed);
  }
  function praiseGame(score, seed) {
    var bands = L().praise.perGame;
    for (var i = 0; i < bands.length; i++) { if (score >= bands[i].min) return pick(bands[i].messages, seed); }
    return pick(bands[bands.length - 1].messages, seed);
  }
  function starsEl(n, ariaText) {
    var wrap = el("div", { class: "stars", role: "img", "aria-label": ariaText || (n + " / 3") });
    for (var i = 1; i <= 3; i++) wrap.appendChild(el("span", { class: i <= n ? "" : "off", text: "★" }));
    return wrap;
  }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg, ms) {
    var t = document.getElementById("toast");
    if (!t) {
      t = el("div", { id: "toast", class: "toast", role: "status", "aria-live": "polite" });
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, ms || 2400);
  }

  /* ---------- 모달 ---------- */
  var modalStack = [];
  function openModal(opts) {
    opts = opts || {};
    var root = document.getElementById("modalRoot") || document.body;
    var lastFocus = document.activeElement;
    var backdrop = el("div", { class: "modal-backdrop" });
    var titleId = "modalTitle_" + Date.now();
    var modal = el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, tabindex: "-1" });
    if (opts.dismissible !== false) {
      var x = el("button", { class: "modal-x", type: "button", "aria-label": L().common.close, text: "✕" });
      x.addEventListener("click", function () { api.close(); });
      modal.appendChild(x);
    }
    if (opts.title) modal.appendChild(el("h2", { id: titleId, text: opts.title }));
    if (opts.sub) modal.appendChild(el("p", { class: "modal-sub", text: opts.sub }));
    if (opts.body) append(modal, [].concat(opts.body));
    if (opts.actions && opts.actions.length) {
      var acts = el("div", { class: "modal-actions" });
      opts.actions.forEach(function (a) {
        var b = el("button", { type: "button", class: a.class || "btn secondary", text: a.label });
        b.addEventListener("click", function () {
          var keep = false;
          if (typeof a.onClick === "function") keep = a.onClick(api) === false;
          if (a.close !== false && !keep) api.close();
        });
        acts.appendChild(b);
      });
      modal.appendChild(acts);
    }
    backdrop.appendChild(modal);
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop && opts.dismissible !== false) api.close(); });

    function onKey(ev) {
      if (ev.key === "Escape" && opts.dismissible !== false) { api.close(); }
    }

    var api = {
      el: modal,
      backdrop: backdrop,
      close: function () {
        if (api._closed) return;
        api._closed = true;
        document.removeEventListener("keydown", onKey);
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        modalStack = modalStack.filter(function (m) { return m !== api; });
        if (!modalStack.length) document.body.style.overflow = "";
        if (typeof opts.onClose === "function") opts.onClose();
        try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    };
    document.addEventListener("keydown", onKey);
    root.appendChild(backdrop);
    document.body.style.overflow = "hidden";
    modalStack.push(api);
    setTimeout(function () {
      var f = modal.querySelector("button, a, [tabindex]");
      (f || modal).focus({ preventScroll: true });
    }, 30);
    return api;
  }

  function confirmDialog(o) {
    return new Promise(function (resolve) {
      var done = false;
      var m = openModal({
        title: o.title,
        body: [el("p", { class: "modal-sub", text: o.body })],
        actions: [
          { label: o.yes, class: "btn", onClick: function () { done = true; resolve(true); } },
          { label: o.no, class: "btn secondary", onClick: function () { done = true; resolve(false); } }
        ],
        onClose: function () { if (!done) resolve(false); }
      });
      return m;
    });
  }

  function closeAllModals() {
    modalStack.slice().forEach(function (m) { m.close(); });
  }

  /* ---------- 광고 자리 (정책 준수: 라벨 표시, ID 없으면 숨김) ---------- */
  function adSlot(kind) {
    var cfg = window.BRAIN_CONFIG || {};
    var preview = /[?&]adpreview=1(&|$)/.test(window.location.search);
    var clientId = String(cfg.ADSENSE_CLIENT_ID || "").trim();
    var keyMap = { top: "ADSENSE_SLOT_TOP", mid: "ADSENSE_SLOT_MID", bottom: "ADSENSE_SLOT_BOTTOM" };
    var slotId = String(cfg[keyMap[kind]] || "").trim();
    var wrap = el("div", { class: "ad-slot", "data-ad-kind": kind });
    if (clientId && slotId) {
      wrap.appendChild(el("div", { class: "ad-label", text: L().ads.label }));
      var box = el("div", { class: "ad-box" });
      box.appendChild(el("ins", {
        class: "adsbygoogle",
        style: "display:block",
        "data-ad-client": clientId,
        "data-ad-slot": slotId,
        "data-ad-format": "auto",
        "data-full-width-responsive": "true"
      }));
      wrap.appendChild(box);
      setTimeout(function () {
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
      }, 0);
      return wrap;
    }
    if (preview) {
      wrap.appendChild(el("div", { class: "ad-label", text: L().ads.label }));
      wrap.appendChild(el("div", { class: "ad-placeholder", text: L().ads.placeholder }));
      return wrap;
    }
    wrap.hidden = true;
    return wrap;
  }

  function injectAdsenseScript() {
    var cfg = window.BRAIN_CONFIG || {};
    var clientId = String(cfg.ADSENSE_CLIENT_ID || "").trim();
    if (!clientId || document.getElementById("adsense-js")) return;
    var s = document.createElement("script");
    s.id = "adsense-js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(clientId);
    document.head.appendChild(s);
  }

  /* ---------- 출석 달력 ---------- */
  function renderCalendar(container, year, monthIndex, opts) {
    opts = opts || {};
    var Lg = L();
    var cal = Lg.calendar;
    var st = Brain.store;
    var today = new Date();
    var isThisMonth = year === today.getFullYear() && monthIndex === today.getMonth();
    var stats = st.monthStats(year, monthIndex);
    var firstDow = new Date(year, monthIndex, 1).getDay();
    var daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    var todayStr = st.todayStr();

    var head = el("div", { class: "cal-head" });
    head.appendChild(el("h3", { class: "cal-title", text: fmt(cal.monthLabel, { y: year, m: monthIndex + 1 }) }));
    if (opts.nav) {
      var nav = el("div", { class: "cal-nav" });
      var prev = el("button", { type: "button", "aria-label": Lg.home.calendarPrev, text: "◀" });
      var next = el("button", { type: "button", "aria-label": Lg.home.calendarNext, text: "▶" });
      next.disabled = isThisMonth;
      prev.addEventListener("click", function () { opts.onMonth(-1); });
      next.addEventListener("click", function () { if (!next.disabled) opts.onMonth(1); });
      nav.appendChild(prev); nav.appendChild(next);
      head.appendChild(nav);
    }
    container.appendChild(head);
    container.appendChild(el("p", {
      class: "cal-count",
      text: stats.count ? fmt(Lg.home.calendarCount, { n: stats.count, m: monthIndex + 1 }) : Lg.home.calendarEmpty
    }));

    var grid = el("div", { class: "cal-grid", role: "grid", "aria-label": fmt(cal.yearMonthTitle, { y: year, m: monthIndex + 1 }) });
    cal.weekdays.forEach(function (w) { grid.appendChild(el("div", { class: "cal-wd", role: "columnheader", text: w })); });
    for (var i = 0; i < firstDow; i++) grid.appendChild(el("div", { class: "cal-cell blank", "aria-hidden": "true" }));
    for (var d = 1; d <= daysInMonth; d++) {
      var ds = year + "-" + pad(monthIndex + 1) + "-" + pad(d);
      var isToday = ds === todayStr;
      var stamped = !!stats.stamped[d];
      var cell = el("div", { class: "cal-cell" + (stamped ? " stamped" : "") + (isToday ? " today" : ""), "data-date": ds });
      cell.appendChild(el("span", { class: "dnum", text: String(d) }));
      if (stamped) {
        cell.appendChild(el("span", { class: "stamp", "aria-hidden": "true", text: "💮" }));
        cell.setAttribute("aria-label", fmt(Lg.home.calendarStampLabel, { d: d }) + (isToday ? " · " + cal.todaySuffix : ""));
      } else if (isToday) {
        cell.setAttribute("aria-label", fmt(cal.dayTodayAria, { d: d }));
      } else {
        cell.setAttribute("aria-label", fmt(cal.dayAria, { d: d }));
      }
      grid.appendChild(cell);
    }
    container.appendChild(grid);
  }

  /* ---------- PWA 설치 (beforeinstallprompt 자동 설치 + 안내 폴백) ---------- */
  function isStandalone() {
    try {
      return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    } catch (e) { return false; }
  }
  function canPrompt() { return !!window.__brainInstallPrompt; }
  function isIOS() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function isInApp() {
    var ua = navigator.userAgent || "";
    return /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(ua);
  }
  function promptInstall() {
    var ev = window.__brainInstallPrompt;
    if (!ev) return Promise.resolve({ outcome: "unavailable" });
    return new Promise(function (resolve) {
      var settled = false;
      function finish(outcome) {
        if (settled) return; settled = true;
        window.__brainInstallPrompt = null;
        resolve({ outcome: outcome });
      }
      try {
        ev.prompt();
        if (ev.userChoice && ev.userChoice.then) {
          ev.userChoice.then(function (choice) {
            finish((choice && choice.outcome) || "dismissed");
          }, function () { finish("error"); });
        } else {
          finish("accepted");
        }
        setTimeout(function () { finish("dismissed"); }, 20000);
      } catch (e) { finish("error"); }
    });
  }

  function showInstallGuide() {
    var Lg = L();
    var I = Lg.install;
    var platform = isIOS() ? "iphone" : "android";
    var body = el("div");

    if (canPrompt()) {
      var ready = el("div", { class: "install-ready" });
      ready.appendChild(el("p", { text: I.installNowSub }));
      var ib = el("button", { class: "btn mint", type: "button", text: I.installNow });
      ib.addEventListener("click", function () {
        promptInstall().then(function (res) {
          if (res.outcome === "accepted") {
            api.close();
            toast(I.installedToast);
            window.dispatchEvent(new Event("brain-install-changed"));
          } else if (res.outcome === "dismissed") {
            toast(I.dismissedToast);
            window.dispatchEvent(new Event("brain-install-changed"));
          } else {
            api.close();
          }
        });
      });
      ready.appendChild(ib);
      body.appendChild(ready);
    }

    if (isInApp()) body.appendChild(el("p", { class: "install-inapp", text: I.inapp }));

    var tabs = el("div", { class: "install-tabs", role: "tablist" });
    var stepsList = el("ol", { class: "install-steps" });
    var tabA = el("button", { class: "install-tab", type: "button", role: "tab", text: I.tabs.android });
    var tabI = el("button", { class: "install-tab", type: "button", role: "tab", text: I.tabs.iphone });
    function paint(p) {
      tabA.classList.toggle("active", p === "android"); tabA.setAttribute("aria-selected", p === "android" ? "true" : "false");
      tabI.classList.toggle("active", p === "iphone"); tabI.setAttribute("aria-selected", p === "iphone" ? "true" : "false");
      clear(stepsList);
      I[p].forEach(function (t, i) {
        stepsList.appendChild(el("li", null,
          el("span", { class: "step-no", text: String(i + 1) }),
          el("span", { text: t })
        ));
      });
    }
    tabA.addEventListener("click", function () { paint("android"); });
    tabI.addEventListener("click", function () { paint("iphone"); });
    tabs.appendChild(tabA); tabs.appendChild(tabI);
    body.appendChild(tabs);
    body.appendChild(stepsList);
    paint(platform);
    if (!canPrompt()) body.appendChild(el("p", { class: "install-guide-note", text: I.guideOnlyNote }));

    var api = openModal({
      title: I.modalTitle,
      sub: I.modalIntro,
      body: [body],
      actions: [{ label: I.close, class: "btn secondary", close: true }]
    });
    return api;
  }

  return {
    el: el,
    append: append,
    clear: clear,
    fmt: fmt,
    pick: pick,
    hash: hash,
    fmtNum: fmtNum,
    fmtWon: fmtWon,
    starsFor: starsFor,
    starsEl: starsEl,
    praiseOverall: praiseOverall,
    praiseGame: praiseGame,
    toast: toast,
    openModal: openModal,
    confirmDialog: confirmDialog,
    closeAllModals: closeAllModals,
    adSlot: adSlot,
    injectAdsenseScript: injectAdsenseScript,
    renderCalendar: renderCalendar,
    isStandalone: isStandalone,
    canPrompt: canPrompt,
    isIOS: isIOS,
    isInApp: isInApp,
    promptInstall: promptInstall,
    showInstallGuide: showInstallGuide
  };
})();
