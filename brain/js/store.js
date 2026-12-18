/* =========================================================================
   콩콩 두뇌 체조 — 저장소 & 날짜 도우미 (js/store.js)
   모든 기록은 이 기기의 브라우저 localStorage 에만 저장됩니다. (서버 전송 없음)
   ========================================================================= */
window.Brain = window.Brain || {};

Brain.store = (function () {
  var KEY = "konkong_brain_v1";
  var storageOk = true;
  var state = { v: 1, settings: { sound: true }, days: {}, bestStreak: 0, lastPlayed: null };

  function normalize(p) {
    p = p && typeof p === "object" ? p : {};
    if (!p.settings || typeof p.settings !== "object") p.settings = {};
    if (typeof p.settings.sound !== "boolean") p.settings.sound = true;
    if (!p.days || typeof p.days !== "object") p.days = {};
    if (typeof p.bestStreak !== "number" || !isFinite(p.bestStreak)) p.bestStreak = 0;
    if (typeof p.v !== "number") p.v = 1;
    return p;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) state = normalize(JSON.parse(raw));
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dateStr(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayStr() { return dateStr(new Date()); }
  function parseDate(s) {
    var a = String(s).split("-").map(Number);
    return new Date(a[0], (a[1] || 1) - 1, a[2] || 1);
  }
  function addDays(d, n) {
    var c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    c.setDate(c.getDate() + n);
    return c;
  }

  function getSettings() { return state.settings; }
  function setSound(on) { state.settings.sound = !!on; persist(); }

  function getDay(ds) {
    var day = state.days[ds];
    if (!day || typeof day !== "object") return null;
    if (!day.games || typeof day.games !== "object") day.games = {};
    return day;
  }

  function scoreOfDay(day) {
    if (!day || !day.games) return null;
    var ids = Object.keys(day.games);
    if (!ids.length) return null;
    var sum = 0, n = 0;
    ids.forEach(function (id) {
      var g = day.games[id];
      if (g && typeof g.score === "number") { sum += g.score; n++; }
    });
    if (!n) return null;
    return Math.round(sum / n);
  }

  /* 오늘의 놀이 하나를 기록. 같은 날 같은 놀이를 다시 하면 높은 점수를 남깁니다. */
  function recordGame(gameId, result) {
    var t = todayStr();
    var day = state.days[t];
    if (!day) day = state.days[t] = { stamp: true, games: {} };
    if (!day.games) day.games = {};
    day.stamp = true;

    var prev = day.games[gameId] || null;
    var prevBest = prev ? Math.max(prev.score || 0, prev.lastScore || 0) : -1;
    var best = Math.max(result.score || 0, prevBest);
    var stars = best >= 90 ? 3 : best >= 70 ? 2 : 1;
    var now = Date.now();

    day.games[gameId] = {
      score: best,
      stars: stars,
      lastScore: result.score || 0,
      meta: result.meta || {},
      played: (prev && prev.played ? prev.played : 0) + 1,
      ts: now
    };
    day.score = scoreOfDay(day);
    state.lastPlayed = now;

    var st = computeStreak();
    if (st.days > state.bestStreak) state.bestStreak = st.days;
    persist();
    return day.games[gameId];
  }

  /* 오늘(또는 기준일)까지 연속 출석 일수.
     오늘 아직 안 했으면 어제까지의 연속 일수를 셉니다. */
  function computeStreak(baseDate) {
    var base = baseDate || new Date();
    var cursor = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    function has(d) { return !!(state.days[dateStr(d)] && state.days[dateStr(d)].stamp); }
    var playedToday = has(cursor);
    if (!playedToday) cursor = addDays(cursor, -1);
    var days = 0, guard = 0;
    while (has(cursor) && guard < 4000) { days++; cursor = addDays(cursor, -1); guard++; }
    return { days: days, playedToday: playedToday };
  }

  function todaySummary() {
    var t = todayStr();
    var day = getDay(t);
    var order = (window.BRAIN_LANG && window.BRAIN_LANG.games && window.BRAIN_LANG.games.order) || ["match", "numbers", "colors", "change"];
    var done = [];
    if (day) order.forEach(function (id) { if (day.games[id]) done.push(id); });
    var score = scoreOfDay(day);
    var streak = computeStreak();
    return {
      today: t,
      day: day,
      done: done,
      count: done.length,
      score: score,
      allDone: done.length >= order.length,
      streak: streak,
      bestStreak: state.bestStreak
    };
  }

  function monthStats(year, monthIndex) {
    var prefix = year + "-" + pad(monthIndex + 1) + "-";
    var set = {};
    var n = 0;
    Object.keys(state.days).forEach(function (k) {
      if (k.indexOf(prefix) === 0 && state.days[k] && state.days[k].stamp) { set[parseInt(k.slice(8, 10), 10)] = true; n++; }
    });
    return { stamped: set, count: n };
  }

  function resetAll() {
    var keepSound = state.settings.sound;
    state = { v: 1, settings: { sound: keepSound }, days: {}, bestStreak: 0, lastPlayed: null };
    persist();
  }

  load();

  return {
    dateStr: dateStr,
    todayStr: todayStr,
    parseDate: parseDate,
    addDays: addDays,
    getSettings: getSettings,
    setSound: setSound,
    getDay: getDay,
    recordGame: recordGame,
    computeStreak: computeStreak,
    todaySummary: todaySummary,
    monthStats: monthStats,
    resetAll: resetAll,
    scoreOfDay: scoreOfDay,
    isStorageOk: function () { return storageOk; }
  };
})();
