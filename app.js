/* =========================================================================
   냥도사의 오늘의 행운 부적 — app.js
   -------------------------------------------------------------------------
   · UI 문구와 운세 데이터는 data/lang-{LANG}.js (window.NYANG_I18N) 에서 읽습니다.
   · 설정(언어, 애드센스 ID)은 config.js (window.NYANG_CONFIG) 에 있습니다.
   · 이름·생년월일은 서버로 전송되지 않습니다. 모든 계산은 이 브라우저 안에서만
     이뤄지고, 입력값은 편의를 위해 localStorage 에만 살짝 저장됩니다.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- config & language pack ---------- */
  var CFG = window.NYANG_CONFIG || {};
  var LANG = CFG.LANG || "ko";
  var I18N = window.NYANG_I18N || {};
  var T = I18N[LANG] || I18N.ko;
  var LUNAR = window.NYANG_LUNAR || null;
  if (!T) {
    if (window.console) console.error("[nyang] language pack not found for:", LANG);
    return;
  }

  /* ---------- tiny helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmt(pattern, map) {
    return String(pattern || "").replace(/\{(\w+)\}/g, function (_, k) {
      return map[k] != null ? map[k] : "";
    });
  }
  function getPath(obj, path) {
    return String(path).split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ---------- KST date ---------- */
  function kstNow() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay() };
  }
  function dateISO(o) { return o.y + "-" + pad2(o.m) + "-" + pad2(o.d); }
  function dateLong(o) {
    return fmt(T.ui.dateLong, { y: o.y, m: o.m, d: o.d, wd: T.weekdays[o.wd] });
  }

  /* ---------- seeded RNG (deterministic per day + birth + wish) ---------- */
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }

  /* ---------- Korean lunar calendar (KARI data in data/lunar.js) ---------- */
  function dayNum(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }

  function lunarYearInfo(y) {
    if (!LUNAR) return null;
    var v = LUNAR.years[y - LUNAR.baseYear];
    if (v === undefined) return null;
    var leap = v >> 13, mask = v & 0x1fff;
    var count = leap ? 13 : 12, months = [];
    for (var i = 0; i < count; i++) {
      var month, isLeap = false;
      if (!leap) month = i + 1;
      else if (i < leap) month = i + 1;
      else if (i === leap) { month = leap; isLeap = true; }
      else month = i;
      months.push({ month: month, leap: isLeap, days: ((mask >> i) & 1) ? 30 : 29 });
    }
    return { leap: leap, months: months };
  }

  /* returns {y,m,d} | {error:"day"} | null (no such month/leap) */
  function lunarToSolar(y, m, d, leap) {
    if (!LUNAR) return null;
    if (y < LUNAR.baseYear || y > LUNAR.endYear) return null;
    var off = 0, yy, info, i;
    for (yy = LUNAR.baseYear; yy < y; yy++) {
      info = lunarYearInfo(yy);
      for (i = 0; i < info.months.length; i++) off += info.months[i].days;
    }
    info = lunarYearInfo(y);
    var found = false;
    for (i = 0; i < info.months.length; i++) {
      var mm = info.months[i];
      if (mm.month === m && mm.leap === !!leap) {
        if (d < 1 || d > mm.days) return { error: "day" };
        off += d - 1; found = true; break;
      }
      off += mm.days;
    }
    if (!found) return null;
    var base = dayNum(LUNAR.baseSolar[0], LUNAR.baseSolar[1], LUNAR.baseSolar[2]);
    var dt = new Date((base + off) * 86400000);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }

  var seollalCache = {};
  function seollalDay(y) {
    if (seollalCache[y] == null) {
      var s = lunarToSolar(y, 1, 1, false);
      seollalCache[y] = (s && s.y) ? dayNum(s.y, s.m, s.d) : dayNum(y, 2, 4);
    }
    return seollalCache[y];
  }
  /* 0=쥐 … 11=돼지. 양력 생일은 설날 경계로 해를 정한다. */
  function zodiacFromSolar(y, m, d) {
    var zy = (dayNum(y, m, d) < seollalDay(y)) ? y - 1 : y;
    return ((zy - 4) % 12 + 12) % 12;
  }

  /* ---------- app state ---------- */
  var STORE_KEY = "nyang-bujok-profile-v1";
  var state = {
    mode: "solar",          // solar | lunar | zodiac
    zodiacIdx: null,        // 0..11 (my zodiac, chosen or from birth date)
    catId: "all",           // wish category id
    current: null,          // fortune currently shown
    drawing: false,
    saving: false,
    lastObjectUrl: null,
    lastFileName: "nyang-bujok.png",
    adsClient: null
  };
  var overlayTimers = [];
  var toastTimer = null;

  /* =======================================================================
     FORM: inputs, modes, validation
     ======================================================================= */
  function getInputName() {
    var el = $("#nameInput");
    return el ? String(el.value || "").trim().replace(/\s+/g, " ").slice(0, 12) : "";
  }

  function setMode(mode) {
    if (mode !== "solar" && mode !== "lunar" && mode !== "zodiac") mode = "solar";
    state.mode = mode;
    $$(".mode-tab").forEach(function (b) {
      var on = b.getAttribute("data-mode") === mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    var paneDate = $("#paneDate"), paneZodiac = $("#paneZodiac"), leapRow = $("#leapRow");
    if (paneDate) paneDate.hidden = (mode === "zodiac");
    if (paneZodiac) paneZodiac.hidden = (mode !== "zodiac");
    if (leapRow) leapRow.hidden = (mode !== "lunar");
    if (mode !== "lunar") { var cb = $("#leapCheck"); if (cb) cb.checked = false; }
    updateDayOptions();
    hideFormError();
  }

  function updateLeapHint() {
    var cb = $("#leapCheck"), hint = $("#leapHintText");
    if (!cb || !hint) return;
    if (state.mode !== "lunar") { cb.disabled = false; hint.textContent = T.ui.leapHint; return; }
    var y = parseInt(($("#selYear") || {}).value, 10) || 0;
    var info = y ? lunarYearInfo(y) : null;
    var leap = info ? info.leap : 0;
    if (!y) { cb.disabled = false; cb.checked = false; hint.textContent = T.ui.leapHint; return; }
    if (!leap) {
      cb.checked = false; cb.disabled = true;
      hint.textContent = T.ui.leapYearNone || T.ui.leapHint;
      cb.closest && cb.closest(".check") && cb.closest(".check").classList.add("is-disabled");
    } else {
      cb.disabled = false;
      hint.textContent = fmt(T.ui.leapYearHas || T.ui.leapHint, { m: leap });
      cb.closest && cb.closest(".check") && cb.closest(".check").classList.remove("is-disabled");
    }
  }

  function updateDayOptions() {
    var dSel = $("#selDay");
    if (!dSel) return;
    updateLeapHint();
    var prev = dSel.value;
    var y = parseInt(($("#selYear") || {}).value, 10) || 0;
    var m = parseInt(($("#selMonth") || {}).value, 10) || 0;
    var max = 31;
    if (y && m) {
      if (state.mode === "lunar" && LUNAR && y >= LUNAR.baseYear && y <= LUNAR.endYear) {
        var info = lunarYearInfo(y), leap = !!($("#leapCheck") && $("#leapCheck").checked);
        var found = null, i, mm;
        for (i = 0; i < info.months.length; i++) { mm = info.months[i]; if (mm.month === m && mm.leap === leap) found = mm; }
        if (!found && leap) { for (i = 0; i < info.months.length; i++) { mm = info.months[i]; if (mm.month === m && !mm.leap) found = mm; } }
        max = found ? found.days : 30;
      } else {
        max = new Date(y, m, 0).getDate();
      }
    }
    var html = '<option value="">' + esc(T.ui.dayPlaceholder) + "</option>";
    for (var d = 1; d <= max; d++) html += '<option value="' + d + '">' + d + T.ui.day + "</option>";
    dSel.innerHTML = html;
    if (prev && parseInt(prev, 10) <= max) dSel.value = prev;
  }

  function populateSelects() {
    var ySel = $("#selYear"), mSel = $("#selMonth");
    var curY = kstNow().y;
    var optsY = '<option value="">' + esc(T.ui.yearPlaceholder) + "</option>";
    for (var y = curY; y >= 1930; y--) optsY += '<option value="' + y + '">' + y + T.ui.year + "</option>";
    ySel.innerHTML = optsY;
    var optsM = '<option value="">' + esc(T.ui.monthPlaceholder) + "</option>";
    for (var m = 1; m <= 12; m++) optsM += '<option value="' + m + '">' + m + T.ui.month + "</option>";
    mSel.innerHTML = optsM;
    updateDayOptions();
  }

  /* returns { ok, error?, birthKey, zodiacIdx, birthLabel } */
  function getBirthInfo(validate) {
    var today = kstNow();
    if (state.mode === "zodiac") {
      if (state.zodiacIdx == null) return { ok: false, error: T.ui.errZodiac };
      var z = T.zodiacs[state.zodiacIdx];
      return { ok: true, birthKey: "z:" + state.zodiacIdx, zodiacIdx: state.zodiacIdx, birthLabel: fmt(T.ui.birthZodiacOnly, { zodiac: z.name }) };
    }
    var y = parseInt(($("#selYear") || {}).value, 10) || 0;
    var m = parseInt(($("#selMonth") || {}).value, 10) || 0;
    var d = parseInt(($("#selDay") || {}).value, 10) || 0;
    if (!y || !m || !d) {
      if (validate && (y || m || d)) return { ok: false, error: T.ui.errIncompleteDate };
      return { ok: true, birthKey: "none", zodiacIdx: null, birthLabel: T.ui.birthNone };
    }
    var todayDn = dayNum(today.y, today.m, today.d);
    if (state.mode === "solar") {
      var dd = new Date(Date.UTC(y, m - 1, d));
      if (dd.getUTCFullYear() !== y || dd.getUTCMonth() !== m - 1 || dd.getUTCDate() !== d) {
        return { ok: false, error: fmt(T.ui.errSolarInvalid || T.ui.errGeneric, { y: y, m: m, d: d }) };
      }
      if (dayNum(y, m, d) > todayDn) return { ok: false, error: T.ui.errFutureDate };
      return {
        ok: true,
        birthKey: "s:" + y + "-" + pad2(m) + "-" + pad2(d),
        zodiacIdx: zodiacFromSolar(y, m, d),
        birthLabel: fmt(T.ui.birthSolar, { y: y, m: m, d: d })
      };
    }
    /* lunar */
    if (!LUNAR || y < LUNAR.baseYear) return { ok: false, error: T.ui.errLunarRange };
    var leap = !!($("#leapCheck") && $("#leapCheck").checked);
    var sol = lunarToSolar(y, m, d, leap);
    if (sol === null || sol.error) return { ok: false, error: fmt(T.ui.errLunarInvalid, { y: y, m: m, d: d }) };
    if (dayNum(sol.y, sol.m, sol.d) > todayDn) return { ok: false, error: T.ui.errFutureDate };
    return {
      ok: true,
      birthKey: "s:" + sol.y + "-" + pad2(sol.m) + "-" + pad2(sol.d),
      zodiacIdx: zodiacFromSolar(sol.y, sol.m, sol.d),
      birthLabel: fmt(leap ? T.ui.birthLunarLeap : T.ui.birthLunar, { y: y, m: m, d: d })
    };
  }

  function showFormError(msg) {
    var el = $("#formError");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
    var panel = $("#draw");
    if (panel) { panel.classList.remove("shake"); void panel.offsetWidth; panel.classList.add("shake"); }
  }
  function hideFormError() {
    var el = $("#formError");
    if (el) { el.hidden = true; el.textContent = ""; }
  }

  /* =======================================================================
     FORTUNE
     ======================================================================= */
  function getZodiacDaily(idx, iso) {
    var rng = mulberry32(hashStr(iso + "|zodiac|" + idx));
    var score = 60 + Math.floor(rng() * 40);
    var line = pick(T.zodiacToday, rng);
    return { score: score, line: line };
  }

  function buildFortune(catId, birthKey, zodiacIdx, name, date) {
    var iso = dateISO(date);
    var rng = mulberry32(hashStr(iso + "|" + birthKey + "|" + catId));
    var cat = T.categories[0];
    for (var i = 0; i < T.categories.length; i++) if (T.categories[i].id === catId) cat = T.categories[i];
    var score = 62 + Math.floor(rng() * 39);         // 62 ~ 100
    var gradeIdx = score >= 90 ? 0 : score >= 78 ? 1 : score >= 68 ? 2 : 3;
    var fPool = T.fortunes[cat.id] || T.fortunes.all;
    var money = pick(T.details.money, rng);
    var people = pick(T.details.people, rng);
    var caution = pick(T.details.caution, rng);
    var action = pick(T.details.action, rng);
    var food = pick(T.details.foods, rng);
    var color = pick(T.details.colors, rng);
    var number = 1 + Math.floor(rng() * 99);
    var main = pick(fPool, rng);
    return {
      iso: iso, date: date, cat: cat, score: score, gradeIdx: gradeIdx, grade: T.grades[gradeIdx],
      name: name || "", zodiacIdx: zodiacIdx, main: main, money: money, people: people,
      caution: caution, action: action, food: food, color: color, number: number,
      zodiacMsg: zodiacIdx == null ? null : getZodiacDaily(zodiacIdx, iso)
    };
  }

  /* =======================================================================
     RENDER: result card (HTML)
     ======================================================================= */
  function detailRow(kind, emoji, label, text) {
    return '<div class="detail' + (kind === "caution" ? " detail-caution" : "") + '">' +
      '<span class="d-emoji" aria-hidden="true">' + emoji + "</span>" +
      '<div class="d-body"><span class="d-label">' + esc(label) + "</span><p>" + esc(text) + "</p></div></div>";
  }

  function renderResult(f) {
    var card = $("#bujeokCard");
    if (!card) return;
    var L = T.ui.labels, E = T.ui.emojis;
    var z = f.zodiacIdx != null ? T.zodiacs[f.zodiacIdx] : null;
    var heading = f.name ? fmt(T.ui.nameOf, { name: f.name }) : T.ui.guestName;
    var dLong = dateLong(f.date);
    var birthPart;
    if (f.birthMode === "zodiac" && z) birthPart = '<span class="nw">' + z.emoji + " " + esc(f.birthLabel) + "</span>";
    else birthPart = '<span class="nw">' + esc(f.birthLabel) + (z ? " · " + z.emoji + " " + esc(z.name) : "") + "</span>";

    var html = "";
    html += '<div class="bujeok-paper" style="--theme:' + esc(f.cat.accent) + ";--theme-soft:" + esc(f.cat.soft) + '">';
    html += '<span class="seal" aria-hidden="true">냥도사</span>';
    html += '<p class="bujeok-tag">' + esc(T.ui.cardTag) + "</p>";
    html += '<div class="bujeok-art"><img src="' + esc(f.cat.image) + '" alt="' + esc(f.cat.imageAlt || f.cat.label) + '" width="220" height="220" decoding="async"></div>';
    html += '<p class="bujeok-cat">' + f.cat.emoji + " " + esc(f.cat.label) + "</p>";
    html += '<h3 class="bujeok-name">' + esc(heading) + "</h3>";
    html += '<p class="bujeok-date"><span class="nw">' + esc(dLong) + "</span> · " + birthPart + "</p>";
    html += '<div class="grade-row"><span class="grade-pill">' + f.grade.emoji + " " + esc(f.grade.name) + "</span>";
    html += '<span class="grade-desc">' + esc(f.grade.desc) + "</span></div>";
    html += '<div class="luck-meter"><div class="luck-meter-head"><span>' + esc(T.ui.luckIndex) + "</span><strong>" + f.score + '%</strong></div><div class="luck-bar"><span style="--w:' + f.score + '%"></span></div></div>';
    html += '<blockquote class="bujeok-quote">' + esc(f.main) + "</blockquote>";
    html += '<div class="detail-list">';
    html += detailRow("money", E.money, L.money, f.money);
    html += detailRow("people", E.people, L.people, f.people);
    html += detailRow("caution", E.caution, L.caution, f.caution);
    html += detailRow("action", E.action, L.action, f.action);
    html += "</div>";
    html += '<div class="lucky-row">';
    html += '<div class="lucky lucky-color"><span class="l-label">' + esc(L.color) + '</span><span class="l-val"><span class="swatch" style="background:' + esc(f.color.hex) + '"></span>' + esc(f.color.name) + "</span></div>";
    html += '<div class="lucky"><span class="l-label">' + esc(L.number) + '</span><span class="l-val l-num">' + f.number + "</span></div>";
    html += '<div class="lucky"><span class="l-label">' + esc(L.food) + '</span><span class="l-val">' + esc(f.food.emoji) + " " + esc(f.food.name) + "</span></div>";
    html += "</div>";
    if (z && f.zodiacMsg) {
      html += '<div class="zodiac-note"><span class="zn-badge">' + z.emoji + " " + esc(z.name) + "</span>" +
        '<span class="zn-text">' + esc(f.zodiacMsg.line) + '</span><span class="zn-luck">' + f.zodiacMsg.score + "%</span></div>";
    }
    html += "</div>";
    card.innerHTML = html;
    card.classList.remove("is-in");
    void card.offsetWidth;
    card.classList.add("is-in");
  }

  function showResult(f) {
    var res = $("#result");
    if (!res) return;
    res.hidden = false;
    renderResult(f);
    renderZodiacToday(f.zodiacIdx);
    activateAds();
    window.setTimeout(function () {
      try { res.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }); } catch (e) { res.scrollIntoView(); }
    }, 70);
  }

  /* =======================================================================
     ZODIAC PICKER + CATEGORY PICKER (built from language pack)
     ======================================================================= */
  function buildZodiacPicker() {
    var box = $("#zodiacPicker");
    if (!box) return;
    var html = "";
    T.zodiacs.forEach(function (z, i) {
      html += '<button type="button" class="z-pick" data-zidx="' + i + '" aria-pressed="false">' +
        '<span class="z-pick-emoji" aria-hidden="true">' + z.emoji + "</span>" +
        '<span class="z-pick-name">' + esc(z.name) + "</span></button>";
    });
    box.innerHTML = html;
    box.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest(".z-pick") : null;
      if (!btn) return;
      selectZodiac(parseInt(btn.getAttribute("data-zidx"), 10));
      saveProfile();
    });
  }
  function selectZodiac(idx) {
    if (isNaN(idx) || idx < 0 || idx > 11) return;
    state.zodiacIdx = idx;
    syncZodiacPicker();
    hideFormError();
    renderZodiacToday(idx);
  }
  function syncZodiacPicker() {
    $$("#zodiacPicker .z-pick").forEach(function (b) {
      var on = parseInt(b.getAttribute("data-zidx"), 10) === state.zodiacIdx;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function buildCategoryPicker() {
    var box = $("#categoryPicker");
    if (!box) return;
    var html = "";
    T.categories.forEach(function (c) {
      html += '<button type="button" class="cat" data-cat="' + esc(c.id) + '" aria-pressed="false">' +
        '<span class="cat-emoji" aria-hidden="true">' + c.emoji + "</span>" +
        '<span class="cat-label">' + esc(c.label) + "</span></button>";
    });
    box.innerHTML = html;
    box.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest(".cat") : null;
      if (!btn) return;
      setCategory(btn.getAttribute("data-cat"));
      saveProfile();
    });
    setCategory(state.catId);
  }
  function setCategory(id) {
    var ok = false;
    T.categories.forEach(function (c) { if (c.id === id) ok = true; });
    state.catId = ok ? id : T.categories[0].id;
    $$("#categoryPicker .cat").forEach(function (b) {
      var on = b.getAttribute("data-cat") === state.catId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    hideFormError();
  }

  /* =======================================================================
     12띠 SECTION (static HTML for crawlers, hydrated from the language pack)
     ======================================================================= */
  function hydrateZodiacCards() {
    $$(".zodiac-card").forEach(function (card) {
      var idx = parseInt(card.getAttribute("data-zidx"), 10);
      var z = T.zodiacs[idx];
      if (!z) return;
      var e = $(".z-emoji", card), n = $(".z-name", card), t = $(".z-trait", card);
      if (e) e.textContent = z.emoji;
      if (n) n.textContent = z.name;
      if (t) t.textContent = z.trait;
    });
  }

  function renderZodiacToday(highlightIdx) {
    var today = kstNow();
    var iso = dateISO(today);
    var hl = highlightIdx;
    if (hl === undefined || hl === null) {
      hl = state.zodiacIdx;
      try { var b = getBirthInfo(false); if (b.ok && b.zodiacIdx != null) hl = b.zodiacIdx; } catch (e) { /* ignore */ }
    }
    $$(".zodiac-card").forEach(function (card) {
      var idx = parseInt(card.getAttribute("data-zidx"), 10);
      var daily = getZodiacDaily(idx, iso);
      var txt = $(".z-today-text", card), luck = $(".z-luck", card), badge = $(".z-mine-badge", card);
      if (txt) txt.textContent = daily.line;
      if (luck) luck.textContent = daily.score + "%";
      card.classList.toggle("is-mine", hl === idx);
      if (badge) badge.hidden = (hl !== idx);
    });
    var zd = $("#zodiacDate");
    if (zd) zd.textContent = dateLong(today);
  }

  /* =======================================================================
     HERO
     ======================================================================= */
  function initHero() {
    var today = kstNow();
    var iso = dateISO(today);
    var rng = mulberry32(hashStr(iso + "|hello"));
    var bubble = $("#heroBubble");
    if (bubble && T.greetings && T.greetings.length) bubble.textContent = pick(T.greetings, rng);
    var chip = $("#todayChip");
    if (chip) {
      var shortDate = fmt(T.ui.dateMonthDay, { m: today.m, d: today.d }) + " " + T.weekdays[today.wd] + "요일";
      chip.textContent = fmt(T.ui.todayChip, { date: shortDate });
    }
  }

  /* =======================================================================
     DRAW OVERLAY ANIMATION: pouch shake → glow → stamp!
     ======================================================================= */
  function clearOverlayTimers() {
    overlayTimers.forEach(function (t) { window.clearTimeout(t); });
    overlayTimers = [];
  }
  function playDrawAnimation(done) {
    var ov = $("#drawOverlay");
    var txt = $("#overlayText");
    if (!ov || !txt) { done(); return; }
    var reduce = reduceMotion();
    var phases = reduce ? [["glow", 140], ["stamp", 240], ["done", 280]] : [["glow", 1250], ["stamp", 900], ["done", 760]];
    var finished = false;
    state.drawing = true;
    clearOverlayTimers();
    ov.hidden = false;
    ov.setAttribute("aria-hidden", "false");
    ov.setAttribute("data-phase", "shake");
    txt.textContent = T.ui.drawPhases.shake;
    document.body.classList.add("is-drawing");

    function finish() {
      if (finished) return;
      finished = true;
      clearOverlayTimers();
      document.body.classList.remove("is-drawing");
      ov.hidden = true;
      ov.setAttribute("aria-hidden", "true");
      ov.removeAttribute("data-phase");
      state.drawing = false;
      done();
    }
    ov._nyangFinish = finish;
    var acc = 0;
    phases.forEach(function (p) {
      acc += p[1];
      overlayTimers.push(window.setTimeout(function () {
        if (finished) return;
        ov.setAttribute("data-phase", p[0]);
        if (p[0] === "glow") txt.textContent = T.ui.drawPhases.glow;
        if (p[0] === "stamp") txt.textContent = T.ui.drawPhases.stamp;
        if (p[0] === "done") finish();
      }, acc));
    });
  }

  /* =======================================================================
     MAIN DRAW ACTION
     ======================================================================= */
  function onDrawClick(ev) {
    if (ev) ev.preventDefault();
    if (state.drawing) return;
    hideFormError();
    var birth = getBirthInfo(true);
    if (!birth.ok) { showFormError(birth.error || T.ui.errGeneric); return; }
    var date = kstNow();
    var name = getInputName();
    var f = buildFortune(state.catId, birth.birthKey, birth.zodiacIdx, name, date);
    f.birthLabel = birth.birthLabel;
    f.birthMode = state.mode;
    state.current = f;
    saveProfile();
    playDrawAnimation(function () { showResult(f); });
  }

  /* =======================================================================
     STORAGE (device only)
     ======================================================================= */
  function saveProfile() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        name: getInputName(),
        mode: state.mode,
        zodiacIdx: state.zodiacIdx,
        catId: state.catId,
        y: ($("#selYear") || {}).value || "",
        m: ($("#selMonth") || {}).value || "",
        d: ($("#selDay") || {}).value || "",
        leap: !!($("#leapCheck") && $("#leapCheck").checked)
      }));
    } catch (e) { /* storage may be blocked in some in-app browsers — that's fine */ }
  }

  function restoreProfile() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return;
      if (p.name && $("#nameInput")) $("#nameInput").value = String(p.name).slice(0, 12);
      setMode(p.mode || "solar");
      if (typeof p.zodiacIdx === "number" && p.zodiacIdx >= 0 && p.zodiacIdx < 12) {
        state.zodiacIdx = p.zodiacIdx;
        syncZodiacPicker();
      }
      if (p.y) $("#selYear").value = String(p.y);
      if (p.m) $("#selMonth").value = String(p.m);
      if (p.leap) $("#leapCheck").checked = true;
      updateDayOptions();
      if (p.d) {
        var okDay = false;
        $$("#selDay option").forEach(function (o) { if (o.value === String(p.d)) okDay = true; });
        if (okDay) $("#selDay").value = String(p.d);
      }
      if (p.catId) setCategory(p.catId);
    } catch (e) { /* ignore broken storage */ }
  }

  function clearSaved() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    if ($("#nameInput")) $("#nameInput").value = "";
    state.zodiacIdx = null;
    state.catId = "all";
    var cb = $("#leapCheck"); if (cb) cb.checked = false;
    ["#selYear", "#selMonth", "#selDay"].forEach(function (s) { var el = $(s); if (el) el.value = ""; });
    setMode("solar");
    syncZodiacPicker();
    setCategory("all");
    state.current = null;
    var res = $("#result"); if (res) res.hidden = true;
    renderZodiacToday(null);
    toast(T.ui.clearedSaved);
  }

  /* =======================================================================
     SHARE / COPY / SAVE
     ======================================================================= */
  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  function shareUrl() {
    var cfgUrl = String(CFG.SITE_URL || "").trim();
    if (cfgUrl) return cfgUrl;
    var path = String(location.pathname || "/").replace(/index\.html?$/i, "");
    return location.origin + path;
  }
  /* 카드 하단에 예쁘게 보여 줄 주소 (프로토콜·끝 슬래시 제거) */
  function displayUrl() {
    var cfgUrl = String(CFG.SITE_URL || "").trim();
    if (!cfgUrl && location.protocol === "file:" && T.ui.cardFooterUrl) return T.ui.cardFooterUrl;
    return shareUrl().replace(/^https?:\/\//i, "").replace(/\/+$/, "") + "/";
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function shareTextOf(f) {
    return fmt(T.ui.shareTextLine, {
      quote: f.main, score: f.score, category: f.cat.label, url: shareUrl()
    });
  }

  function handleCopy() {
    if (!state.current) return;
    copyText(shareTextOf(state.current)).then(function (ok) {
      toast(ok ? T.ui.copiedLink : T.ui.shareError);
    });
  }

  function handleShare() {
    var f = state.current;
    if (!f) return;
    var text = shareTextOf(f);
    if (navigator.share) {
      navigator.share({ title: T.meta.shareTitle, text: text, url: shareUrl() }).then(function () {
        /* shared */
      }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        /* fall back to copying when share is unavailable in this browser */
        copyText(text).then(function (ok) { toast(ok ? T.ui.copiedShare : T.ui.shareError); });
      });
      return;
    }
    copyText(text).then(function (ok) { toast(ok ? T.ui.copiedShare : T.ui.shareError); });
  }

  /* ---------- Canvas: high-res bujeok card PNG ---------- */
  function loadImage(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }
  function ensureFonts(text) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var jobs = [];
    try {
      jobs.push(document.fonts.load('400 44px "Jua"', text));
      jobs.push(document.fonts.load('400 26px "Gowun Dodum"', text));
    } catch (e) { /* older browsers */ }
    return Promise.all(jobs).catch(function () { /* ignore */ }).then(function () {
      return document.fonts.ready ? document.fonts.ready.catch(function () {}) : null;
    });
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function radialBlob(ctx, x, y, r, color) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function drawSparkle(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
    ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
    ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
    ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function hexToRgba(hex, a) {
    var h = String(hex || "#F4B942").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  /* wrap by character (Korean friendly); keeps closing punctuation on the line */
  function wrapText(ctx, text, firstW, restW) {
    var closing = "!?~.,…)]}%”’,。、！？";
    var lines = [], line = "", maxW = firstW;
    var s = String(text || "");
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === "\n") { lines.push(line); line = ""; maxW = restW; continue; }
      var test = line + ch;
      if (ctx.measureText(test).width > maxW && line.length) {
        if (closing.indexOf(ch) >= 0 && line.length > 2) { line = test; continue; }
        lines.push(line.replace(/\s+$/, ""));
        line = (ch === " " ? "" : ch);
        maxW = restW;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  async function renderBujeokCard(f) {
    var W = 1080, H = 1350, cx = W / 2;
    var canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");
    var JUA = '"Jua", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
    var GOWUN = '"Gowun Dodum", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
    var L = T.ui.labels;
    var z = f.zodiacIdx != null ? T.zodiacs[f.zodiacIdx] : null;
    var dLong = dateLong(f.date);
    var heading = f.name ? fmt(T.ui.nameOf, { name: f.name }) : T.ui.guestName;
    var birthText = (f.birthMode === "zodiac") ? f.birthLabel : (f.birthLabel + (z ? " · " + z.name : ""));
    var footerText = fmt(T.ui.cardFooter, { url: displayUrl() });

    var img = await loadImage(f.cat.image);
    await ensureFonts([T.ui.cardTag, f.main, f.money, f.people, f.caution, f.color.name, f.food.name,
      f.grade.name, f.cat.label, dLong, birthText, heading, heading, T.ui.luckIndex, footerText, "냥도사 0123456789%·"].join(" "));

    /* ----- background ----- */
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#FFF9EF"); bg.addColorStop(0.55, "#FFEFDB"); bg.addColorStop(1, "#FFE2C8");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    radialBlob(ctx, 70, 40, 420, "rgba(255,201,146,0.55)");
    radialBlob(ctx, 1030, 1300, 460, "rgba(255,184,164,0.45)");
    radialBlob(ctx, 990, 90, 320, "rgba(255,233,175,0.65)");

    /* ----- paper card ----- */
    ctx.save();
    ctx.shadowColor = "rgba(190,120,62,0.30)"; ctx.shadowBlur = 44; ctx.shadowOffsetY = 16;
    roundRectPath(ctx, 40, 40, W - 80, H - 80, 64); ctx.fillStyle = "#FFFCF6"; ctx.fill();
    ctx.restore();
    roundRectPath(ctx, 40, 40, W - 80, H - 80, 64); ctx.lineWidth = 4; ctx.strokeStyle = "#FFD7B4"; ctx.stroke();
    ctx.save(); ctx.setLineDash([10, 12]);
    roundRectPath(ctx, 62, 62, W - 124, H - 124, 48); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(244,185,66,0.72)"; ctx.stroke();
    ctx.restore();
    radialBlob(ctx, 120, 1290, 330, hexToRgba(f.cat.accent, 0.13));
    radialBlob(ctx, 1000, 110, 260, hexToRgba(f.cat.accent, 0.10));
    drawSparkle(ctx, 116, 134, 15, "rgba(244,185,66,0.8)");
    drawSparkle(ctx, 964, 146, 13, "rgba(244,185,66,0.6)");
    drawSparkle(ctx, 104, 1262, 12, "rgba(244,185,66,0.55)");

    /* ----- top tag pill ----- */
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "400 30px " + JUA;
    var tagW = ctx.measureText(T.ui.cardTag).width + 72;
    roundRectPath(ctx, cx - tagW / 2, 86, tagW, 52, 26); ctx.fillStyle = "#FFEBD6"; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#F4C77A"; ctx.stroke();
    ctx.fillStyle = "#A66B3E"; ctx.fillText(T.ui.cardTag, cx, 113);

    /* ----- illustration ----- */
    var cy = 302, R = 150;
    radialBlob(ctx, cx, cy, R * 1.72, hexToRgba(f.cat.accent, 0.34));
    drawSparkle(ctx, cx - 208, cy - 96, 20, hexToRgba(f.cat.accent, 0.9));
    drawSparkle(ctx, cx + 214, cy - 52, 16, "rgba(244,185,66,0.9)");
    drawSparkle(ctx, cx + 190, cy + 108, 13, hexToRgba(f.cat.accent, 0.8));
    drawSparkle(ctx, cx - 196, cy + 96, 12, "rgba(244,185,66,0.8)");
    ctx.beginPath(); ctx.arc(cx, cy, R + 10, 0, Math.PI * 2); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = f.cat.accent;
    ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = f.cat.soft; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (img) { var s = R * 2 * 1.16; ctx.drawImage(img, cx - s / 2, cy - s / 2 - 4, s, s); }
    ctx.restore();

    /* ----- category pill ----- */
    ctx.font = "400 30px " + JUA;
    var catW = ctx.measureText(f.cat.label).width + 64;
    roundRectPath(ctx, cx - catW / 2, 470, catW, 48, 24); ctx.fillStyle = f.cat.soft; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = f.cat.accent; ctx.stroke();
    ctx.fillStyle = "#6B4632"; ctx.fillText(f.cat.label, cx, 495);

    /* ----- name / date / birth ----- */
    ctx.font = "400 46px " + JUA; ctx.fillStyle = "#4B3123"; ctx.fillText(heading, cx, 562);
    ctx.font = "400 26px " + GOWUN; ctx.fillStyle = "#A17E66"; ctx.fillText(dLong, cx, 606);
    ctx.font = "400 24px " + GOWUN; ctx.fillStyle = "#B2907A"; ctx.fillText(birthText, cx, 642);

    /* ----- grade pill ----- */
    ctx.font = "400 34px " + JUA;
    var gradeTxt = f.grade.name + " · " + f.score + "%";
    var gW = ctx.measureText(gradeTxt).width + 76;
    var grad = ctx.createLinearGradient(cx - gW / 2, 0, cx + gW / 2, 0);
    grad.addColorStop(0, "#FFD873"); grad.addColorStop(1, "#FFAC7C");
    ctx.save(); ctx.shadowColor = "rgba(240,150,70,0.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    roundRectPath(ctx, cx - gW / 2, 672, gW, 56, 28); ctx.fillStyle = grad; ctx.fill(); ctx.restore();
    ctx.fillStyle = "#7A4110"; ctx.fillText(gradeTxt, cx, 701);

    /* ----- luck meter ----- */
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left"; ctx.font = "400 22px " + GOWUN; ctx.fillStyle = "#A17E66";
    ctx.fillText(T.ui.luckIndex, 290, 772);
    ctx.textAlign = "right"; ctx.font = "400 28px " + JUA; ctx.fillStyle = "#E07F3C";
    ctx.fillText(f.score + "%", 790, 772);
    roundRectPath(ctx, 290, 784, 500, 14, 7); ctx.fillStyle = "#FFE8CF"; ctx.fill();
    var barW = Math.max(24, 500 * f.score / 100);
    var bgrad = ctx.createLinearGradient(290, 0, 790, 0); bgrad.addColorStop(0, "#FFD16B"); bgrad.addColorStop(1, "#FF8F6B");
    roundRectPath(ctx, 290, 784, barW, 14, 7); ctx.fillStyle = bgrad; ctx.fill();

    /* ----- dotted divider ----- */
    ctx.save(); ctx.setLineDash([3, 10]); ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(244,185,66,0.65)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(112, 822); ctx.lineTo(968, 822); ctx.stroke();
    ctx.restore();

    /* ----- quote + details, auto-fit inside available height ----- */
    var detailSrc = [
      { label: L.money, text: f.money },
      { label: L.people, text: f.people },
      { label: L.caution, text: f.caution }
    ];
    function computeLayout(k) {
      var qFont = Math.round(44 * k), qLH = Math.round(58 * k);
      ctx.font = "400 " + qFont + "px " + JUA;
      var qLines = wrapText(ctx, f.main, 820, 820);
      var qTop = 836;
      var dTop = qTop + qLines.length * qLH + Math.round(22 * k);
      var dFont = Math.round(25 * k), dLH = Math.round(36 * k), lFont = Math.round(27 * k), gap = Math.round(9 * k);
      var rows = detailSrc.map(function (r) {
        ctx.font = "400 " + lFont + "px " + JUA;
        var lw = ctx.measureText(r.label).width;
        var indent = lw + Math.round(14 * k);
        ctx.font = "400 " + dFont + "px " + GOWUN;
        var lines = wrapText(ctx, r.text, 856 - indent, 856);
        return { label: r.label, lw: lw, indent: indent, lines: lines, top: 0 };
      });
      var y = dTop;
      rows.forEach(function (r) { r.top = y; y += r.lines.length * dLH + gap; });
      return { k: k, qFont: qFont, qLH: qLH, qLines: qLines, qTop: qTop, dFont: dFont, lFont: lFont, dLH: dLH, gap: gap, rows: rows, bottom: y - gap };
    }
    var lay = null, k, t;
    for (k = 1; k >= 0.7 - 0.001; k -= 0.04) { t = computeLayout(k); if (t.bottom <= 1128) { lay = t; break; } }
    if (!lay) lay = computeLayout(0.7);

    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.font = "400 " + lay.qFont + "px " + JUA; ctx.fillStyle = "#4B3123";
    lay.qLines.forEach(function (ln, i) { ctx.fillText(ln, cx, lay.qTop + i * lay.qLH); });

    lay.rows.forEach(function (r) {
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.font = "400 " + lay.lFont + "px " + JUA; ctx.fillStyle = "#C9822F";
      ctx.fillText(r.label, 112, r.top + 2);
      ctx.font = "400 " + lay.dFont + "px " + GOWUN; ctx.fillStyle = "#5E4334";
      r.lines.forEach(function (ln, i) {
        ctx.fillText(ln, i === 0 ? 112 + r.indent : 112, r.top + i * lay.dLH + 3);
      });
    });

    /* ----- lucky chips: color / number / food ----- */
    var chips = [
      { label: L.color, value: f.color.name, swatch: f.color.hex },
      { label: L.number, value: String(f.number) },
      { label: L.food, value: f.food.name }
    ];
    var chipPad = 22, chipGap = 12, chipH = 72, chipY = 1150;
    var cfLabel = "400 20px " + JUA, cfValue = "400 26px " + GOWUN;
    var widths = chips.map(function (c) {
      ctx.font = cfValue; var w = ctx.measureText(c.value).width + (c.swatch ? 30 : 0);
      ctx.font = cfLabel; w = Math.max(w, ctx.measureText(c.label).width);
      return Math.max(118, Math.ceil(w + chipPad * 2));
    });
    var totalW = widths.reduce(function (a, b) { return a + b; }, 0) + chipGap * (chips.length - 1);
    var startX = 112 + Math.max(0, (714 - totalW) / 2);
    var accX = startX;
    chips.forEach(function (c, i) {
      var w = widths[i], x = accX; accX += w + chipGap;
      ctx.save(); ctx.setLineDash([6, 5]);
      roundRectPath(ctx, x, chipY, w, chipH, 20); ctx.fillStyle = "#FFF7EA"; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#F2C88F"; ctx.stroke();
      ctx.restore();
      ctx.textBaseline = "top";
      ctx.textAlign = "center"; ctx.font = cfLabel; ctx.fillStyle = "#C9822F";
      ctx.fillText(c.label, x + w / 2, chipY + 9);
      ctx.font = cfValue; ctx.fillStyle = "#5B3D2E";
      if (c.swatch) {
        var tw = ctx.measureText(c.value).width;
        var sx = x + w / 2 - (tw + 30) / 2;
        ctx.beginPath(); ctx.arc(sx + 9, chipY + 46, 10, 0, Math.PI * 2); ctx.fillStyle = c.swatch; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = "rgba(180,140,100,0.55)"; ctx.stroke();
        ctx.fillStyle = "#5B3D2E";
        ctx.textAlign = "left";
        ctx.fillText(c.value, sx + 26, chipY + 33);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(c.value, x + w / 2, chipY + (c.label === L.number ? 33 : 33));
      }
    });

    /* ----- seal stamp ----- */
    (function drawSeal(sx, sy, sr, text) {
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.17); ctx.globalAlpha = 0.92;
      ctx.strokeStyle = "#E4584A"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, sr, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, sr - 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#E4584A"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "400 " + Math.round(sr * 0.5) + "px " + JUA;
      ctx.fillText(text, 0, 1);
      ctx.restore();
    })(906, 1192, 64, "냥도사");

    /* ----- footer ----- */
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = "400 22px " + GOWUN; ctx.fillStyle = "#B79B86";
    ctx.fillText(footerText, cx, 1274);

    return canvas;
  }

  function triggerDownload(url, filename) {
    var a = document.createElement("a");
    a.href = url; a.download = filename; a.rel = "noopener";
    a.style.position = "fixed"; a.style.top = "-1000px";
    document.body.appendChild(a);
    a.click();
    window.setTimeout(function () { try { a.remove(); } catch (e) { /* ignore */ } }, 400);
  }

  function openSaveModal(url) {
    var m = $("#saveModal");
    if (!m) return;
    var img = $("#saveModalImg");
    if (img) img.src = url;
    var ti = $("#saveModalTitle"); if (ti) ti.textContent = T.ui.saveModalTitle;
    var de = $("#saveModalDesc"); if (de) de.textContent = T.ui.saveModalDesc;
    var dl = $("#saveModalDownload"); if (dl) dl.textContent = T.ui.saveModalDownload;
    var cl = $("#saveModalClose"); if (cl) cl.textContent = T.ui.close;
    m.hidden = false;
    window.requestAnimationFrame(function () { m.classList.add("is-open"); });
  }
  function closeSaveModal() {
    var m = $("#saveModal");
    if (!m) return;
    m.classList.remove("is-open");
    m.hidden = true;
  }

  async function handleSave() {
    var f = state.current;
    if (!f || state.saving) return;
    var btn = $("#saveBtn"), lbl = btn ? $(".btn-label", btn) : null;
    state.saving = true;
    if (btn) btn.classList.add("is-busy");
    if (lbl) { btn.dataset.prevLabel = lbl.textContent; lbl.textContent = T.ui.saving; }
    try {
      var canvas = await renderBujeokCard(f);
      var blob = await new Promise(function (res) { canvas.toBlob(res, "image/png"); });
      if (!blob) throw new Error("canvas.toBlob returned null");
      if (state.lastObjectUrl) { try { URL.revokeObjectURL(state.lastObjectUrl); } catch (e) { /* ignore */ } }
      var url = URL.createObjectURL(blob);
      state.lastObjectUrl = url;
      state.lastFileName = "nyang-bujok_" + f.iso.replace(/-/g, "") + "_" + f.cat.id + ".png";
      triggerDownload(url, state.lastFileName);
      openSaveModal(url);
    } catch (e) {
      if (window.console) console.error("[nyang] card save failed:", e);
      toast(T.ui.saveError);
    } finally {
      state.saving = false;
      if (btn) btn.classList.remove("is-busy");
      if (lbl && btn && btn.dataset.prevLabel) lbl.textContent = btn.dataset.prevLabel;
    }
  }

  /* =======================================================================
     ADSENSE
     ======================================================================= */
  function initAds() {
    var client = String(CFG.ADSENSE_CLIENT_ID || "").trim();
    var preview = /[?&]adpreview=1/.test(location.search || "");
    if (preview) {
      $$(".ad-wrap").forEach(function (w) {
        w.hidden = false;
        w.classList.add("is-preview");
        var lab = $(".ad-label", w);
        if (lab) lab.textContent = T.ui.adPreviewLabel;
      });
      return;
    }
    if (!/^ca-pub-\d+$/.test(client)) return;   // no publisher ID yet → ads stay quietly off
    var s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(client);
    document.head.appendChild(s);
    window.adsbygoogle = window.adsbygoogle || [];
    state.adsClient = client;
    $$(".ad-wrap").forEach(function (w) {
      var key = w.getAttribute("data-ad-pos");
      var slot = String((key === "top" ? CFG.ADSENSE_SLOT_TOP : key === "bottom" ? CFG.ADSENSE_SLOT_BOTTOM : "") || "").trim();
      if (!/^\d+$/.test(slot)) return;
      var ins = $("ins.adsbygoogle", w);
      if (!ins) return;
      ins.setAttribute("data-ad-client", client);
      ins.setAttribute("data-ad-slot", slot);
      w.hidden = false;
      w.setAttribute("data-ad-ready", "1");
    });
  }
  function activateAds() {
    if (!state.adsClient) return;
    $$('.ad-wrap[data-ad-ready="1"]').forEach(function (w) {
      if (w.getAttribute("data-pushed")) return;
      if (w.hidden || !w.offsetParent) return;
      w.setAttribute("data-pushed", "1");
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ignore */ }
    });
  }

  /* =======================================================================
     DAEWOON LINK CARD (결과 화면 아래 대운철학관 연결 카드)
     · 문구는 언어팩(T.daewoon), 링크는 config.js(CFG.DAEWOON_URL)에서 읽어요.
     · 둘 중 하나라도 비어 있으면 카드를 조용히 숨겨요.
     ======================================================================= */
  function initDaewoonCard() {
    var card = $("#daewoonCard");
    if (!card) return;
    var url = String(CFG.DAEWOON_URL || "").trim();
    if (!T.daewoon || !/^https?:\/\//i.test(url)) { card.hidden = true; return; }
    var cta = $("#daewoonCta");
    if (cta) cta.setAttribute("href", url);
    card.hidden = false;
  }

  /* =======================================================================
     I18N STATIC TEXT
     ======================================================================= */
  function applyI18n() {
    if (T.meta && T.meta.htmlLang) document.documentElement.setAttribute("lang", T.meta.htmlLang);
    $$("[data-i18n]").forEach(function (el) {
      var v = getPath(T, el.getAttribute("data-i18n"));
      if (typeof v === "string") el.textContent = v;
    });
    $$("[data-i18n-placeholder]").forEach(function (el) {
      var v = getPath(T, el.getAttribute("data-i18n-placeholder"));
      if (typeof v === "string") el.setAttribute("placeholder", v);
    });
  }

  /* =======================================================================
     INIT
     ======================================================================= */
  function preloadImages() {
    ["assets/mascot.webp", "assets/bujeok-wealth.webp", "assets/bujeok-love.webp",
      "assets/bujeok-health.webp", "assets/bujeok-success.webp", "assets/bokjumeoni.webp"].forEach(function (src) {
      var i = new Image(); i.src = src;
    });
  }

  function bindEvents() {
    var form = $("#fortuneForm");
    if (form) form.addEventListener("submit", onDrawClick);

    $$(".mode-tab").forEach(function (b) {
      b.addEventListener("click", function () {
        setMode(b.getAttribute("data-mode"));
        syncZodiacPicker();
        saveProfile();
      });
    });
    ["#selYear", "#selMonth"].forEach(function (sel) {
      var el = $(sel);
      if (el) el.addEventListener("change", function () { updateDayOptions(); renderZodiacToday(); saveProfile(); });
    });
    var dSel = $("#selDay");
    if (dSel) dSel.addEventListener("change", function () { renderZodiacToday(); saveProfile(); });
    var leap = $("#leapCheck");
    if (leap) leap.addEventListener("change", function () {
      if (state.mode === "lunar" && leap.checked) {
        var y = parseInt(($("#selYear") || {}).value, 10) || 0;
        var info = y ? lunarYearInfo(y) : null;
        var mSel = $("#selMonth");
        if (info && info.leap && mSel && parseInt(mSel.value, 10) !== info.leap) mSel.value = String(info.leap);
      }
      updateDayOptions(); renderZodiacToday(); saveProfile();
    });
    var nameInput = $("#nameInput");
    if (nameInput) nameInput.addEventListener("change", saveProfile);

    var ov = $("#drawOverlay");
    if (ov) ov.addEventListener("click", function () { if (state.drawing && ov._nyangFinish) ov._nyangFinish(); });

    var saveBtn = $("#saveBtn"); if (saveBtn) saveBtn.addEventListener("click", handleSave);
    var shareBtn = $("#shareBtn"); if (shareBtn) shareBtn.addEventListener("click", handleShare);
    var copyBtn = $("#copyBtn"); if (copyBtn) copyBtn.addEventListener("click", handleCopy);
    var againBtn = $("#againBtn"); if (againBtn) againBtn.addEventListener("click", function () {
      var draw = $("#draw");
      if (!draw) return;
      try { draw.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }); } catch (e) { draw.scrollIntoView(); }
      draw.classList.remove("pulse"); void draw.offsetWidth; draw.classList.add("pulse");
    });
    var clearBtn = $("#clearSaved"); if (clearBtn) clearBtn.addEventListener("click", function (ev) { ev.preventDefault(); clearSaved(); });

    var modal = $("#saveModal");
    if (modal) {
      modal.addEventListener("click", function (ev) { if (ev.target === modal) closeSaveModal(); });
      var mc = $("#saveModalClose"); if (mc) mc.addEventListener("click", closeSaveModal);
      var md = $("#saveModalDownload"); if (md) md.addEventListener("click", function (ev) {
        ev.preventDefault();
        if (state.lastObjectUrl) triggerDownload(state.lastObjectUrl, state.lastFileName);
      });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { closeSaveModal(); if (state.drawing) { if (ov && ov._nyangFinish) ov._nyangFinish(); } }
    });
  }

  function init() {
    applyI18n();
    initHero();
    populateSelects();
    buildZodiacPicker();
    buildCategoryPicker();
    hydrateZodiacCards();
    restoreProfile();
    bindEvents();
    renderZodiacToday();
    initAds();
    initDaewoonCard();
    preloadImages();
    document.documentElement.classList.add("nyang-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
