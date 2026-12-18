/* =========================================================================
   콩콩 두뇌 체조 — 오늘의 두뇌 체조 완료 도장 카드 (js/card.js)
   HTML5 Canvas 로 1080×1350 PNG 카드를 만들어 저장합니다. (기기 안에서만 생성)
   ========================================================================= */
window.Brain = window.Brain || {};

Brain.card = (function () {
  var W = 1080, H = 1350;
  var imgCache = {};

  function L() { return window.BRAIN_LANG; }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      if (imgCache[src]) return resolve(imgCache[src]);
      var img = new Image();
      img.onload = function () { imgCache[src] = img; resolve(img); };
      img.onerror = function () { reject(new Error("image failed: " + src)); };
      img.src = src;
    });
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = String(text).split(/\s+/).filter(Boolean);
    var lines = [], cur = "";
    function pushToken(w) {
      if (ctx.measureText(w).width <= maxWidth) {
        if (!cur) cur = w;
        else if (ctx.measureText(cur + " " + w).width <= maxWidth) cur += " " + w;
        else { lines.push(cur); cur = w; }
      } else {
        if (cur) { lines.push(cur); cur = ""; }
        var part = "";
        for (var i = 0; i < w.length; i++) {
          var ch = w[i];
          if (part && ctx.measureText(part + ch).width > maxWidth) { lines.push(part); part = ch; }
          else part += ch;
        }
        cur = part;
      }
    }
    words.forEach(pushToken);
    if (cur) lines.push(cur);
    return lines;
  }

  function drawStamp(ctx, cx, cy, r, top, bottom) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.2);
    ctx.strokeStyle = "#E8604C";
    ctx.fillStyle = "#E8604C";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, r - 11, 0, Math.PI * 2); ctx.stroke();
    ctx.textAlign = "center";
    ctx.font = Math.round(r * 0.42) + "px Jua";
    ctx.fillText(top, 0, -r * 0.1);
    ctx.font = Math.round(r * 0.56) + "px Jua";
    ctx.fillText(bottom, 0, r * 0.54);
    ctx.restore();
  }

  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgba(hex, a) { var c = hexToRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

  /* 오늘의 완료 카드 캔버스를 만듭니다. */
  async function build() {
    var Lg = L(), C = Lg.card, U = Brain.ui, st = Brain.store;
    var sum = st.todaySummary();
    var day = sum.day || { games: {} };
    var games = day.games || {};
    var order = Lg.games.order;
    var d = new Date();
    var score = sum.score === null ? 0 : sum.score;
    var praise = U.praiseOverall(score, sum.today + ":card");

    var sampleText = [
      C.header, C.scoreLabel, C.scoreUnit, C.footer, C.footerUrl, C.notPlayed, C.stampTop, C.stampBottom,
      U.fmt(C.dateTemplate, { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), w: Lg.calendar.weekdays[d.getDay()] }),
      U.fmt(C.streak, { n: sum.streak.days }), C.streakZero, praise,
      "0123456789 점 원 초 개 번 쌍 일 월 화 수 목 금 토 년 요일 완료 콩콩"
    ].concat(order.map(function (id) { return Lg.games[id].title; })).join(" ");

    if (document.fonts && document.fonts.load) {
      try {
        await Promise.all([
          document.fonts.load("54px Jua", sampleText),
          document.fonts.load("30px \"Gowun Dodum\"", sampleText)
        ]);
      } catch (e) { /* 폰트 로딩 실패 시 기본 글꼴로 계속 */ }
    }
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }

    var mascot = await loadImage("assets/img/mascot.webp");
    var icons = {};
    await Promise.all(order.map(function (id) {
      return loadImage(Lg.games[id].icon).then(function (im) { icons[id] = im; }).catch(function () {});
    }));

    var canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");

    /* 배경 */
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#FFF3E0");
    g.addColorStop(0.55, "#FFF9EF");
    g.addColorStop(1, "#E3F7EF");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,212,186,.55)"; ctx.beginPath(); ctx.arc(1030, 70, 210, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(200,240,228,.70)"; ctx.beginPath(); ctx.arc(30, 1290, 240, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,236,170,.60)"; ctx.beginPath(); ctx.arc(990, 1280, 150, 0, Math.PI * 2); ctx.fill();

    /* 흰 패널 */
    ctx.save();
    ctx.shadowColor = "rgba(150,110,80,.20)";
    ctx.shadowBlur = 44; ctx.shadowOffsetY = 14;
    ctx.fillStyle = "#FFFDF8";
    rr(ctx, 56, 52, 968, 1246, 56); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = "#FFE3CF";
    rr(ctx, 78, 74, 924, 1202, 44); ctx.stroke();

    /* 헤더 */
    ctx.textAlign = "center";
    ctx.fillStyle = "#4A3B32";
    ctx.font = "54px Jua";
    ctx.fillText(C.header, 540, 134);
    ctx.fillStyle = "#8A7568";
    ctx.font = "30px \"Gowun Dodum\"";
    ctx.fillText(U.fmt(C.dateTemplate, { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), w: Lg.calendar.weekdays[d.getDay()] }), 540, 184);

    /* 마스코트 */
    ctx.fillStyle = "#FFF1DA";
    ctx.beginPath(); ctx.arc(540, 322, 116, 0, Math.PI * 2); ctx.fill();
    if (mascot) ctx.drawImage(mascot, 540 - 118, 322 - 118, 236, 236);

    /* 점수 링 */
    var pct = Math.max(0, Math.min(100, score)) / 100;
    ctx.save();
    ctx.lineWidth = 22; ctx.lineCap = "round";
    ctx.strokeStyle = "#F3E4D6";
    ctx.beginPath(); ctx.arc(540, 580, 122, 0, Math.PI * 2); ctx.stroke();
    if (pct > 0) {
      ctx.strokeStyle = "#FFAE80";
      ctx.beginPath(); ctx.arc(540, 580, 122, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#FFFDF8";
    ctx.beginPath(); ctx.arc(540, 580, 105, 0, Math.PI * 2); ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#8A7568";
    ctx.font = "26px \"Gowun Dodum\"";
    ctx.fillText(C.scoreLabel, 540, 540);
    ctx.fillStyle = "#D5683A";
    var numStr = String(score);
    var numSize = numStr.length >= 3 ? 82 : 108;
    ctx.textAlign = "left";
    ctx.font = numSize + "px Jua";
    var numW = ctx.measureText(numStr).width;
    ctx.font = "42px Jua";
    var unitW = ctx.measureText(C.scoreUnit).width;
    var gapW = 6;
    var startX = 540 - (numW + gapW + unitW) / 2;
    ctx.font = numSize + "px Jua";
    ctx.fillText(numStr, startX, 646);
    ctx.font = "42px Jua";
    ctx.fillText(C.scoreUnit, startX + numW + gapW, 642);
    ctx.textAlign = "center";

    /* 도장 */
    drawStamp(ctx, 866, 562, 72, C.stampTop, C.stampBottom);

    /* 칭찬 문구 */
    ctx.fillStyle = "#5A4638";
    ctx.font = "32px \"Gowun Dodum\"";
    var lines = wrapLines(ctx, praise, 820).slice(0, 2);
    lines.forEach(function (ln, i) { ctx.fillText(ln, 540, 744 + i * 42); });

    /* 놀이 4종 결과 */
    order.forEach(function (id, i) {
      var y = 812 + i * 66;
      var rec = games[id];
      ctx.fillStyle = rec ? "#F0FBF7" : "#FBF5EF";
      rr(ctx, 110, y, 860, 58, 20); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = rec ? "#B6E7D7" : "#F0E2D5";
      rr(ctx, 110, y, 860, 58, 20); ctx.stroke();
      if (icons[id]) ctx.drawImage(icons[id], 126, y + 8, 42, 42);
      ctx.textAlign = "left";
      ctx.font = "28px Jua";
      ctx.fillStyle = "#4A3B32";
      ctx.fillText(Lg.games[id].title, 182, y + 39);
      ctx.textAlign = "right";
      if (rec) {
        ctx.font = "28px Jua";
        ctx.fillStyle = "#C9781F";
        ctx.fillText(rec.score + Lg.common.scoreUnit, 952, y + 39);
      } else {
        ctx.font = "22px \"Gowun Dodum\"";
        ctx.fillStyle = "#B3A296";
        ctx.fillText(C.notPlayed, 952, y + 38);
      }
      ctx.textAlign = "center";
    });

    /* 연속 출석 배지 (이모지 없이 그림 문자만) */
    var streakText = sum.streak.days > 0 && (sum.streak.playedToday || sum.streak.days > 0)
      ? U.fmt(C.streak, { n: sum.streak.days }).replace("🔥", "").trim()
      : C.streakZero;
    if (sum.streak.days === 0) streakText = C.streakZero;
    ctx.font = "30px Jua";
    var tw = ctx.measureText(streakText).width;
    var pw = tw + 92, px = 540 - pw / 2, py = 1084;
    ctx.fillStyle = "#FFF2D4";
    rr(ctx, px, py, pw, 58, 29); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#FFD688";
    rr(ctx, px, py, pw, 58, 29); ctx.stroke();
    /* 작은 불꽃 그림 */
    ctx.save();
    ctx.fillStyle = "#FF8A3D";
    ctx.beginPath();
    var fx = px + 36, fy = py + 29;
    ctx.moveTo(fx, fy - 17);
    ctx.bezierCurveTo(fx + 14, fy - 6, fx + 14, fy + 10, fx, fy + 16);
    ctx.bezierCurveTo(fx - 14, fy + 10, fx - 14, fy - 6, fx, fy - 17);
    ctx.fill();
    ctx.fillStyle = "#FFD86B";
    ctx.beginPath();
    ctx.moveTo(fx, fy - 4);
    ctx.bezierCurveTo(fx + 6, fy + 2, fx + 6, fy + 10, fx, fy + 13);
    ctx.bezierCurveTo(fx - 6, fy + 10, fx - 6, fy + 2, fx, fy - 4);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#7A4A12";
    ctx.font = "30px Jua";
    ctx.textAlign = "center";
    ctx.fillText(streakText, 540 + 16, py + 40);

    /* 하단 */
    ctx.fillStyle = "#A5938A";
    ctx.font = "26px \"Gowun Dodum\"";
    ctx.fillText(C.footer, 540, 1206);
    ctx.fillStyle = "#C2B0A2";
    ctx.font = "24px \"Gowun Dodum\"";
    ctx.fillText(C.footerUrl, 540, 1246);

    return canvas;
  }

  function blobOf(canvas) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) canvas.toBlob(function (b) { resolve(b); }, "image/png");
      else resolve(null);
    });
  }

  function filenameToday() {
    return U_fmt(L().card.filename, { date: Brain.store.todayStr().replace(/-/g, "") });
  }
  function U_fmt(t, v) { return Brain.ui.fmt(t, v); }

  function downloadCanvas(canvas) {
    var name = filenameToday();
    return blobOf(canvas).then(function (blob) {
      try {
        var url, revoke = false;
        if (blob) { url = URL.createObjectURL(blob); revoke = true; }
        else url = canvas.toDataURL("image/png");
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.rel = "noopener";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          if (a.parentNode) a.parentNode.removeChild(a);
          if (revoke) URL.revokeObjectURL(url);
        }, 2500);
        return true;
      } catch (e) {
        return false;
      }
    });
  }

  function showCardModal(canvas) {
    var C = L().card, U = Brain.ui;
    var dataUrl;
    try { dataUrl = canvas.toDataURL("image/png"); } catch (e) { dataUrl = ""; }
    var body = [];
    if (dataUrl) body.push(U.el("img", { class: "modal-img", src: dataUrl, alt: C.modalTitle }));
    body.push(U.el("p", { class: "install-guide-note", text: C.modalHint }));
    return U.openModal({
      title: C.modalTitle,
      body: body,
      actions: [
        { label: C.saveAgain, class: "btn", onClick: function () { downloadCanvas(canvas); return false; } },
        { label: C.close, class: "btn secondary" }
      ]
    });
  }

  /* 카드 만들기 → 저장 → 미리보기 모달 */
  async function saveToday() {
    var canvas = await build();
    await downloadCanvas(canvas);
    showCardModal(canvas);
    return canvas;
  }

  async function fileToday() {
    var canvas = await build();
    var blob = await blobOf(canvas);
    var file = null;
    try { file = new File([blob], filenameToday(), { type: "image/png" }); } catch (e) {}
    return { canvas: canvas, file: file, blob: blob };
  }

  return { build: build, saveToday: saveToday, showCardModal: showCardModal, downloadCanvas: downloadCanvas, fileToday: fileToday, filenameToday: filenameToday };
})();
