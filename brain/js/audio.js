/* =========================================================================
   콩콩 두뇌 체조 — 소리 (js/audio.js)
   Web Audio API 로 만든 경쾌한 효과음 (외부 오디오 파일 없음)
     · tap   : 가벼운 톡
     · flip  : 카드 뒤집기
     · correct / match : "딩동~" 정답 벨
     · wrong : 부드러운 오답 (귀 아프지 않게)
     · complete : 완료 팡파레
     · stamp : 도장 쾅 + 반짝
   ========================================================================= */
window.Brain = window.Brain || {};

Brain.audio = (function () {
  var ctx = null;
  var master = null;
  var enabled = true;

  function ensure() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.24;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, when, dur, type, vol, slideTo) {
    var c = ensure();
    if (!c) return;
    try {
      var t0 = c.currentTime + Math.max(0, when || 0);
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      var v = (typeof vol === "number" ? vol : 1) * 0.5;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(0.06, dur));
      o.connect(g);
      g.connect(master);
      o.start(t0);
      o.stop(t0 + dur + 0.06);
    } catch (e) { /* 소리는 실패해도 게임은 계속 */ }
  }

  /* 벨 느낌: 기본음 + 2배음(살짝) */
  function bell(freq, when, dur, vol) {
    tone(freq, when, dur, "sine", vol == null ? 1 : vol);
    tone(freq * 2, when, dur * 0.6, "sine", (vol == null ? 1 : vol) * 0.22);
  }

  return {
    unlock: function () { ensure(); },
    setEnabled: function (on) {
      enabled = !!on;
      if (!enabled && ctx && ctx.state === "running" && ctx.suspend) { try { ctx.suspend(); } catch (e) {} }
      if (enabled && ctx && ctx.state === "suspended" && ctx.resume) { try { ctx.resume(); } catch (e) {} }
    },
    isEnabled: function () { return enabled; },

    tap: function () { tone(620, 0, 0.055, "triangle", 0.7, 760); },
    flip: function () { tone(520, 0, 0.09, "sine", 0.6, 780); },
    match: function () { bell(1318.5, 0, 0.18, 0.95); bell(1760, 0.12, 0.32, 0.85); },
    correct: function () { bell(1318.5, 0, 0.18, 0.95); bell(1760, 0.12, 0.34, 0.85); },
    wrong: function () { tone(300, 0, 0.14, "triangle", 0.55, 250); tone(230, 0.15, 0.18, "triangle", 0.5, 190); },
    complete: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) { tone(f, i * 0.11, 0.22, "triangle", 0.8); });
      bell(1046.5, 0.46, 0.55, 0.85);
      bell(1318.5, 0.46, 0.55, 0.55);
      bell(1568.0, 0.58, 0.6, 0.5);
    },
    stamp: function () {
      tone(95, 0, 0.18, "sine", 0.9, 60);
      bell(1174.7, 0.05, 0.22, 0.5);
      bell(1568.0, 0.13, 0.3, 0.45);
    }
  };
})();
