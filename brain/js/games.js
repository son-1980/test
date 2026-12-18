/* =========================================================================
   콩콩 두뇌 체조 — 미니게임 4종 (js/games.js)
     ① 같은 그림 짝 맞추기  ② 숫자 톡톡 순서 누르기
     ③ 알록달록 색깔 맞히기  ④ 시장놀이 거스름돈 계산
   각 게임은 { destroy() } 를 돌려주고, 끝나면 opts.onComplete({score, meta}) 를 부릅니다.
   ========================================================================= */
window.Brain = window.Brain || {};

Brain.games = (function () {
  var U = Brain.ui;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function announce(t) { var l = document.getElementById("live"); if (l) { l.textContent = ""; l.textContent = t; } }
  function statChip(label, valueEl, unit) {
    return U.el("div", { class: "stat" },
      U.el("span", { text: label }),
      valueEl,
      unit ? U.el("span", { text: unit }) : null
    );
  }
  function feedbackNode(kind, text, ico) {
    return U.el("div", { class: "feedback " + kind, role: "status" },
      U.el("span", { class: "fb-ico", "aria-hidden": "true", text: ico || (kind === "ok" ? "✅" : "💡") }),
      U.el("span", { class: "fb-text", text: text })
    );
  }

  /* =====================================================================
     ① 같은 그림 짝 맞추기 (기억력) — 3×4, 6쌍
     ===================================================================== */
  function createMatch(root, opts) {
    var L = window.BRAIN_LANG.games.match;
    var A = Brain.audio;
    var timers = [], intervals = [], finished = false;
    function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }

    var deck = shuffle(L.cards.concat(L.cards));
    var flipped = [], matched = [], moves = 0, lock = false, startTime = null;
    var totalPairs = L.cards.length;

    var statMoves = U.el("strong", { text: "0" });
    var statPairs = U.el("strong", { text: "0 / " + totalPairs });
    var statTimer = U.el("strong", { text: "0" });
    var status = U.el("div", { class: "play-status" },
      statChip(L.labels.moves, statMoves, L.labels.movesUnit),
      statChip(L.labels.pairs, statPairs, L.labels.pairsUnit),
      statChip(L.labels.timer, statTimer, L.labels.timerUnit)
    );
    var board = U.el("div", { class: "mem-board", role: "group", "aria-label": L.title });
    var fbWrap = U.el("div", { "aria-live": "polite" });

    var cards = [];
    deck.forEach(function (card, idx) {
      var btn = U.el("button", { type: "button", class: "mem-card", "data-idx": idx, "data-pair": card.id, "aria-label": L.cardBackAria });
      var inner = U.el("div", { class: "mem-inner" },
        U.el("div", { class: "mem-face mem-back", "aria-hidden": "true", text: L.cardBack }),
        U.el("div", { class: "mem-face mem-front" },
          U.el("img", { src: card.img, alt: "", draggable: "false" }),
          U.el("span", { class: "mem-name", text: card.name })
        )
      );
      btn.appendChild(inner);
      btn.addEventListener("click", function () { onCard(idx); });
      cards.push(btn);
      board.appendChild(btn);
    });

    U.clear(root);
    root.appendChild(status);
    root.appendChild(board);
    root.appendChild(fbWrap);

    function tick() {
      if (startTime === null) return;
      statTimer.textContent = String(Math.max(0, Math.round((performance.now() - startTime) / 1000)));
    }

    function onCard(idx) {
      if (lock || finished) return;
      if (flipped.indexOf(idx) !== -1 || matched.indexOf(idx) !== -1) return;
      if (startTime === null) {
        startTime = performance.now();
        intervals.push(setInterval(tick, 500));
      }
      A.flip();
      flipped.push(idx);
      var btn = cards[idx];
      btn.classList.add("flipped");
      btn.setAttribute("aria-label", L.cardAria.replace("{name}", deck[idx].name));

      if (flipped.length === 2) {
        moves++;
        statMoves.textContent = String(moves);
        var a = flipped[0], b = flipped[1];
        if (deck[a].id === deck[b].id) {
          lock = true;
          later(function () {
            matched.push(a, b);
            [a, b].forEach(function (i) {
              cards[i].classList.remove("flipped");
              cards[i].classList.add("matched");
              cards[i].disabled = true;
            });
            flipped = [];
            lock = false;
            statPairs.textContent = (matched.length / 2) + " / " + totalPairs;
            A.match();
            U.clear(fbWrap);
            fbWrap.appendChild(feedbackNode("ok", L.feedback.match, "🎉"));
            announce(L.feedback.match);
            if (matched.length === deck.length) finish();
          }, 430);
        } else {
          lock = true;
          later(function () {
            [a, b].forEach(function (i) {
              cards[i].classList.remove("flipped");
              cards[i].classList.add("wrong");
              cards[i].setAttribute("aria-label", L.cardBackAria);
            });
            flipped = [];
            lock = false;
            A.wrong();
            U.clear(fbWrap);
            fbWrap.appendChild(feedbackNode("ng", L.feedback.miss, "💡"));
            announce(L.feedback.miss);
            later(function () {
              [a, b].forEach(function (i) { cards[i].classList.remove("wrong"); });
            }, 520);
          }, 950);
        }
      }
    }

    function finish() {
      finished = true;
      lock = true;
      intervals.forEach(clearInterval);
      intervals = [];
      var seconds = Math.max(1, Math.round((performance.now() - startTime) / 1000));
      var score = clamp(100 - Math.max(0, moves - 6) * 6, 40, 100);
      A.complete();
      U.clear(fbWrap);
      fbWrap.appendChild(feedbackNode("ok", L.feedback.complete, "🏆"));
      announce(L.feedback.complete);
      if (opts.debug) opts.debug({ game: "match", deck: deck.map(function (c) { return c.id; }), moves: moves, ready: true });
      later(function () { opts.onComplete({ score: score, meta: { moves: moves, seconds: seconds } }); }, 850);
    }

    if (opts.debug) opts.debug({ game: "match", deck: deck.map(function (c) { return c.id; }), moves: 0, ready: true });

    return {
      destroy: function () {
        finished = true;
        timers.forEach(clearTimeout);
        intervals.forEach(clearInterval);
      }
    };
  }

  /* =====================================================================
     ② 숫자 톡톡 순서 누르기 (집중력·순발력) — 1~12
     ===================================================================== */
  function createNumbers(root, opts) {
    var L = window.BRAIN_LANG.games.numbers;
    var A = Brain.audio;
    var timers = [], timerId = null, finished = false, answeredAll = false;
    function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }

    var order = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    var next = 1, mistakes = 0, startTime = null;

    var statProgress = U.el("strong", { text: "0 / 12" });
    var statTime = U.el("strong", { text: "0.0" });
    var statMistakes = U.el("strong", { text: "0" });
    var targetNum = U.el("div", { class: "target-num", text: "1", role: "img", "aria-label": L.labels.targetAria.replace("{n}", "1") });
    var banner = U.el("div", { class: "target-banner" },
      U.el("div", { class: "tb-stats" },
        U.el("div", { class: "tl" }, U.el("span", { text: L.labels.progress }), statProgress),
        U.el("div", { class: "tl" }, U.el("span", { text: L.labels.timer }), U.el("span", { class: "time-val" }, statTime, U.el("span", { text: L.labels.timerUnit }))),
        U.el("div", { class: "tl" }, U.el("span", { text: L.labels.mistakes }), U.el("span", { class: "time-val" }, statMistakes, U.el("span", { text: L.labels.mistakesUnit })))
      ),
      U.el("div", { class: "target-wrap" },
        U.el("span", { class: "target-cap", text: L.labels.target }),
        targetNum
      )
    );
    var board = U.el("div", { class: "num-board", role: "group", "aria-label": L.title });
    var fbWrap = U.el("div", { "aria-live": "polite" });
    var tiles = {};

    order.forEach(function (n) {
      var b = U.el("button", { type: "button", class: "num-tile", "data-num": n, "aria-label": L.labels.tileAria.replace("{n}", n), text: String(n) });
      b.addEventListener("click", function () { onTile(n, b); });
      tiles[n] = b;
      board.appendChild(b);
    });

    U.clear(root);
    root.appendChild(banner);
    root.appendChild(board);
    root.appendChild(fbWrap);

    function tick() {
      if (startTime === null) return;
      statTime.textContent = ((performance.now() - startTime) / 1000).toFixed(1);
    }

    function onTile(n, btn) {
      if (finished) return;
      if (startTime === null) { startTime = performance.now(); timerId = setInterval(tick, 100); }
      if (n === next) {
        A.tap();
        btn.classList.add("done");
        btn.disabled = true;
        statProgress.textContent = next + " / 12";
        next++;
        if (next > 12) { finish(); return; }
        targetNum.textContent = String(next);
        targetNum.setAttribute("aria-label", L.labels.targetAria.replace("{n}", String(next)));
        targetNum.classList.remove("beat");
        void targetNum.offsetWidth;
        if (opts.debug) opts.debug({ game: "numbers", answer: next });
      } else {
        mistakes++;
        statMistakes.textContent = String(mistakes);
        A.wrong();
        btn.classList.remove("wrong", "shake");
        void btn.offsetWidth;
        btn.classList.add("wrong", "shake");
        var msg = L.feedback.wrong.replace("{n}", String(next));
        U.clear(fbWrap);
        fbWrap.appendChild(feedbackNode("ng", msg, "💡"));
        announce(msg);
        later(function () { btn.classList.remove("wrong", "shake"); }, 420);
      }
    }

    function finish() {
      finished = true;
      if (timerId) clearInterval(timerId);
      var elapsed = Math.max(0.5, (performance.now() - startTime) / 1000);
      statTime.textContent = elapsed.toFixed(1);
      var score = clamp(Math.round(100 - Math.max(0, elapsed - 15) * 2 - mistakes * 3), 30, 100);
      A.complete();
      U.clear(fbWrap);
      fbWrap.appendChild(feedbackNode("ok", L.feedback.complete, "🏆"));
      announce(L.feedback.complete);
      if (opts.debug) opts.debug({ game: "numbers", answer: null, done: true });
      later(function () { opts.onComplete({ score: score, meta: { seconds: Math.round(elapsed * 10) / 10, mistakes: mistakes } }); }, 850);
    }

    if (opts.debug) opts.debug({ game: "numbers", answer: 1 });

    return {
      destroy: function () {
        finished = true;
        timers.forEach(clearTimeout);
        if (timerId) clearInterval(timerId);
      }
    };
  }

  /* =====================================================================
     ③ 알록달록 색깔 맞히기 (전두엽 스트룹 훈련) — 5문제
     ===================================================================== */
  function createColors(root, opts) {
    var L = window.BRAIN_LANG.games.colors;
    var A = Brain.audio;
    var col = L.colors;
    var keys = Object.keys(col);
    var TOTAL = 5;
    var timers = [], finished = false;

    function makeQuestions() {
      var qs = [], seen = {};
      var guard = 0;
      while (qs.length < TOTAL && guard++ < 300) {
        var ink = keys[rnd(keys.length)];
        var meaning = keys[rnd(keys.length)];
        while (meaning === ink) meaning = keys[rnd(keys.length)];
        if (seen[meaning + ">" + ink] && guard < 150) continue;
        seen[meaning + ">" + ink] = true;
        var others = shuffle(keys.filter(function (k) { return k !== ink && k !== meaning; })).slice(0, 2);
        qs.push({ ink: ink, meaning: meaning, options: shuffle([ink, meaning].concat(others)) });
      }
      return qs;
    }

    var questions = makeQuestions();
    var qi = 0, correct = 0, answered = false;

    var counter = U.el("span", { class: "pill sky" });
    var topRow = U.el("div", { class: "play-status" }, counter);
    var word = U.el("p", { class: "stroop-word", "aria-label": L.wordAria });
    var card = U.el("div", { class: "stroop-card" },
      U.el("p", { class: "stroop-q", text: L.question }),
      word
    );
    var hint = U.el("p", { class: "sec-sub", style: { textAlign: "center", margin: "10px 0 0" }, text: L.hint });
    var optionsWrap = U.el("div", { class: "color-options", role: "group" });
    var fbWrap = U.el("div", { "aria-live": "polite" });
    var optBtns = {};

    U.clear(root);
    root.appendChild(topRow);
    root.appendChild(card);
    root.appendChild(hint);
    root.appendChild(optionsWrap);
    root.appendChild(fbWrap);

    function renderQuestion() {
      answered = false;
      optBtns = {};
      U.clear(optionsWrap);
      U.clear(fbWrap);
      var q = questions[qi];
      counter.textContent = U.fmt(L.counter, { i: qi + 1, n: TOTAL });
      word.textContent = col[q.meaning].name;
      word.style.color = col[q.ink].hex;
      q.options.forEach(function (k) {
        var b = U.el("button", { type: "button", class: "color-opt", "data-color": k, "aria-label": U.fmt(L.optionAria, { name: col[k].name }) },
          U.el("span", { class: "swatch", "aria-hidden": "true", style: { backgroundColor: col[k].hex } }),
          U.el("span", { text: col[k].name })
        );
        b.addEventListener("click", function () { choose(k, b); });
        optBtns[k] = b;
        optionsWrap.appendChild(b);
      });
      if (opts.debug) opts.debug({ game: "colors", answer: q.ink, word: q.meaning, qIndex: qi, done: false });
    }

    function choose(k, btn) {
      if (answered || finished) return;
      answered = true;
      var q = questions[qi];
      var ok = k === q.ink;
      if (ok) { correct++; A.correct(); } else { A.wrong(); }
      Object.keys(optBtns).forEach(function (key) {
        var b = optBtns[key];
        b.classList.add("dim");
        if (key === q.ink) { b.classList.remove("dim"); b.classList.add("correct"); }
      });
      if (!ok) { btn.classList.remove("dim"); btn.classList.add("wrong", "shake"); }
      var msg = U.fmt(ok ? L.feedback.correct : L.feedback.wrong, { word: col[q.meaning].name, ink: col[q.ink].name });
      U.clear(fbWrap);
      fbWrap.appendChild(feedbackNode(ok ? "ok" : "ng", msg, ok ? "🎉" : "💡"));
      var nb = U.el("button", { type: "button", class: "btn mint feedback-btn", text: qi === TOTAL - 1 ? L.feedback.result : L.feedback.next });
      nb.addEventListener("click", function () {
        if (finished) return;
        A.tap();
        if (qi === TOTAL - 1) { finish(); return; }
        qi++;
        renderQuestion();
      });
      fbWrap.appendChild(nb);
      announce(msg);
    }

    function finish() {
      finished = true;
      var score = correct * 20;
      A.complete();
      if (opts.debug) opts.debug({ game: "colors", answer: null, done: true });
      timers.push(setTimeout(function () {
        opts.onComplete({ score: score, meta: { correct: correct, total: TOTAL } });
      }, 500));
    }

    renderQuestion();

    return {
      destroy: function () {
        finished = true;
        timers.forEach(clearTimeout);
      }
    };
  }

  /* =====================================================================
     ④ 시장놀이 거스름돈 계산 (실생활 암산) — 5문제
     ===================================================================== */
  function createChange(root, opts) {
    var L = window.BRAIN_LANG.games.change;
    var A = Brain.audio;
    var TOTAL = 5;
    var timers = [], finished = false;

    function makeQuestions() {
      var items = L.items;
      var qs = [], seenPair = {}, guard = 0;
      while (qs.length < TOTAL && guard++ < 800) {
        var idx = shuffle(items.map(function (_, i) { return i; })).slice(0, 2);
        var a = items[idx[0]], b = items[idx[1]];
        var total = a.price + b.price;
        var paid = total < 4500 ? 5000 : 10000;
        var change = paid - total;
        if (change < 500) continue;
        var pk = [a.name, b.name].sort().join("+");
        if (seenPair[pk] && guard < 400) continue;
        var cands = [change + 500, change - 500, change + 1000, change - 1000, change + 2000, change - 2000, change + 1500, change - 1500, total];
        var uniq = [];
        shuffle(cands).forEach(function (v) {
          if (v > 0 && v < paid && v !== change && uniq.indexOf(v) === -1) uniq.push(v);
        });
        if (uniq.length < 3) continue;
        seenPair[pk] = true;
        qs.push({ a: a, b: b, total: total, paid: paid, change: change, options: shuffle([change].concat(uniq.slice(0, 3))) });
      }
      return qs;
    }

    var questions = makeQuestions();
    var qi = 0, correct = 0, answered = false;

    var counter = U.el("span", { class: "pill yellow" });
    var topRow = U.el("div", { class: "play-status" }, counter);
    var receipt = U.el("div", { class: "receipt" });
    var questionEl = U.el("div", { class: "change-q" });
    var optionsWrap = U.el("div", { class: "money-options", role: "group" });
    var fbWrap = U.el("div", { "aria-live": "polite" });
    var optBtns = [];

    U.clear(root);
    root.appendChild(topRow);
    root.appendChild(receipt);
    root.appendChild(questionEl);
    root.appendChild(optionsWrap);
    root.appendChild(fbWrap);

    function renderQuestion() {
      answered = false;
      optBtns = [];
      U.clear(optionsWrap);
      U.clear(fbWrap);
      U.clear(receipt);
      U.clear(questionEl);
      var q = questions[qi];
      counter.textContent = U.fmt(L.counter, { i: qi + 1, n: TOTAL });
      receipt.appendChild(U.el("p", { class: "rc-title" },
        U.el("span", { "aria-hidden": "true", text: "🧾" }),
        U.el("span", { text: L.receiptTitle })
      ));
      [q.a, q.b].forEach(function (it) {
        receipt.appendChild(U.el("div", { class: "rc-row" },
          U.el("span", { class: "nm" },
            U.el("span", { class: "em", "aria-hidden": "true", text: it.emoji }),
            U.el("span", { text: it.name })
          ),
          U.el("span", { class: "pr", text: U.fmtWon(it.price) })
        ));
      });
      receipt.appendChild(U.el("hr", { class: "rc-divider" }));
      receipt.appendChild(U.el("div", { class: "rc-row paid" },
        U.el("span", { class: "nm" },
          U.el("span", { class: "em", "aria-hidden": "true", text: "💵" }),
          U.el("span", { text: L.paidLabel })
        ),
        U.el("span", { class: "pr", text: U.fmtWon(q.paid) })
      ));
      questionEl.appendChild(U.el("span", { text: L.question + " " }));
      questionEl.appendChild(U.el("span", { class: "qmark", "aria-hidden": "true", text: L.questionMark }));
      q.options.forEach(function (amt) {
        var b = U.el("button", { type: "button", class: "money-opt", "data-amount": amt, "aria-label": U.fmt(L.optionAria, { amount: U.fmtNum(amt) }), text: U.fmtWon(amt) });
        b.addEventListener("click", function () { choose(amt, b); });
        optBtns.push({ amt: amt, el: b });
        optionsWrap.appendChild(b);
      });
      if (opts.debug) opts.debug({ game: "change", answer: q.change, paid: q.paid, total: q.total, qIndex: qi, done: false });
    }

    function choose(amt, btn) {
      if (answered || finished) return;
      answered = true;
      var q = questions[qi];
      var ok = amt === q.change;
      if (ok) { correct++; A.correct(); } else { A.wrong(); }
      optBtns.forEach(function (o) {
        o.el.classList.add("dim");
        if (o.amt === q.change) { o.el.classList.remove("dim"); o.el.classList.add("correct"); }
      });
      if (!ok) { btn.classList.remove("dim"); btn.classList.add("wrong", "shake"); }
      var vars = { paid: U.fmtNum(q.paid), total: U.fmtNum(q.total), change: U.fmtNum(q.change) };
      var msg = U.fmt(ok ? L.feedback.correct : L.feedback.wrong, vars);
      U.clear(fbWrap);
      fbWrap.appendChild(feedbackNode(ok ? "ok" : "ng", msg, ok ? "🎉" : "💡"));
      var nb = U.el("button", { type: "button", class: "btn mint feedback-btn", text: qi === TOTAL - 1 ? L.feedback.result : L.feedback.next });
      nb.addEventListener("click", function () {
        if (finished) return;
        A.tap();
        if (qi === TOTAL - 1) { finish(); return; }
        qi++;
        renderQuestion();
      });
      fbWrap.appendChild(nb);
      announce(msg);
    }

    function finish() {
      finished = true;
      var score = correct * 20;
      A.complete();
      if (opts.debug) opts.debug({ game: "change", answer: null, done: true });
      timers.push(setTimeout(function () {
        opts.onComplete({ score: score, meta: { correct: correct, total: TOTAL } });
      }, 500));
    }

    renderQuestion();

    return {
      destroy: function () {
        finished = true;
        timers.forEach(clearTimeout);
      }
    };
  }

  var creators = { match: createMatch, numbers: createNumbers, colors: createColors, change: createChange };

  function create(id, opts) {
    var c = creators[id];
    if (!c) return null;
    return c(opts.root, opts);
  }

  return { create: create, shuffle: shuffle };
})();
