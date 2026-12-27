/* Басқанда: жұмсақ үн, парақ сыбдыры және алтын жиек. Аудиофайл жоқ, дыбыс браузерде жасалады.
   Нажатия: мягкий тон, шелест страницы и золотая рамка. Аудиофайлов нет, звук синтезируется в браузере. */
(() => {
  const KEY = "shagatai-sound", $ = document.getElementById("snd"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  let on = true; try { on = localStorage.getItem(KEY) !== "0"; } catch (e) { /* жад жабық */ }
  let ctx = null, out = null, step = 0, last = 0, noise = null;
  // Жұмсақ үн: таза тербеліс, баяу кіру, төмен сүзгі. Кенет соққы жоқ.
  const TUNE = [0, 4, 7, 9, 7, 4, 2, 4], HZ = n => 293.66 * 2 ** (n / 12);
  const audio = () => {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    if (!ctx) { ctx = new A(); const f = ctx.createBiquadFilter(); out = ctx.createGain(); out.gain.value = .8; f.type = "lowpass"; f.frequency.value = 1300; f.Q.value = .3; out.connect(f); f.connect(ctx.destination); }
    if (ctx.state !== "running") ctx.resume(); return ctx;
  };
  const tone = (n, vol = .1, at = 0, len = .5) => {
    const t = ctx.currentTime + at + .005;
    [[1, 1], [2, .12]].forEach(([k, a]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = HZ(n) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .03); g.gain.setTargetAtTime(0, t + .03, len / 4.5); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .25); });
  };
  const breath = () => {
    if (!noise) { noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * .4), ctx.sampleRate); const d = noise.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .92 + (Math.random() * 2 - 1) * .08; d[i] = l * 2.2 * Math.sin(Math.PI * i / d.length) ** 2; } }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = noise; g.gain.value = .22; s.connect(g); g.connect(out); s.start();
  };
  const note = () => TUNE[step++ % TUNE.length];
  const SND = {
    key: () => tone(note() + 5, .07, 0, .28),
    panel: () => { const n = note(); tone(n, .1, 0, .6); tone(n + 7, .04, .05, .6); },
    page: () => breath(),
    good: () => { tone(4, .09, 0, .5); tone(9, .08, .12, .6); },
    bad: () => tone(-5, .08, 0, .45)
  };
  const sound = k => { if (on && audio()) try { SND[k](); } catch (e) { /* дыбыссыз жалғаса береді */ } };
  const show = () => { $.setAttribute("aria-pressed", on); $.classList.toggle("off", !on); };
  // Беттен тәуелсіз қабат: сілтеме басқа бетке апарса да, қимыл соңына дейін көрінеді
  const star = '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-18 5-7 13-13 7-5 18 0 7 5 13 13 5 7 0 18-5 7-13 13-7 5-18 0-7-5-13-13-5-7Z"/></svg>';
  const burst = (x, y, r, big) => {
    if (calm.matches) return; const f = document.createElement("div"); f.className = "fx"; f.setAttribute("aria-hidden", "true");
    f.innerHTML = `<i class="st${big ? " big" : ""}" style="left:${x}px;top:${y}px">${star}</i>` + (big && r ? `<i class="fr" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></i>` : "") +
      Array.from({ length: big ? 10 : 6 }, (_, i) => { const n = big ? 10 : 6, a = (i + .5) / n * 2 * Math.PI, d = big ? 74 : 38; return `<i class="sp" style="left:${x}px;top:${y}px;--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px"></i>`; }).join("");
    document.body.append(f); setTimeout(() => f.remove(), 760);
  };
  const SEL = 'a[href],button,summary,[data-a],.mk,select,input[type=checkbox]';
  document.addEventListener("click", e => {
    if (!e.isTrusted || !e.target.closest) return; let t = e.target.closest(SEL), go = null;
    if (!t && e.target.closest("#app .band") && !String(getSelection())) { t = e.target.closest(".band"); go = t.querySelector(".btn.gold,a[href]"); }
    if (!t || t.disabled) return; const now = performance.now(); if (now - last < 60) return; last = now;
    const r = t.getBoundingClientRect(), key = !e.clientX && !e.clientY, x = key ? r.left + r.width / 2 : e.clientX, y = key ? r.top + r.height / 2 : e.clientY;
    if (t === $) { on = !on; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (z) { /* сақталмаса да жұмыс істейді */ } show(); sound("panel"); burst(x, y, r, 0); return; }
    const big = r.width * r.height > 9000 && !t.closest("svg"), h = t.getAttribute("href") || "", a = t.dataset ? t.dataset.a : "";
    burst(x, y, r, big);
    if (a === "ans" || a === "check") setTimeout(() => { const b = document.querySelector("#app .fb"); sound(b ? /^(Дұрысы|Правильно)/.test(b.textContent.trim()) ? "bad" : "good" : "key"); }, 40);
    else sound(/^#[a-z]?page-/.test(h) ? "page" : big || t.closest(".mk") || t.matches(".btn.gold,.btn.main,button.main") ? "panel" : "key");
    if (go) go.click();
  }, true);
  if ($) show();
})();
