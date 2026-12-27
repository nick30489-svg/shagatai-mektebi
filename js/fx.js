/* Басқанда: домбыра үні, парақ сыбдыры және алтын жиек. Аудиофайл жоқ, дыбыс браузерде жасалады.
   Нажатия: щипок домбры, шелест страницы и золотая рамка. Аудиофайлов нет, звук синтезируется в браузере. */
(() => {
  const KEY = "shagatai-sound", $ = document.getElementById("snd"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  let on = true; try { on = localStorage.getItem(KEY) !== "0"; } catch (e) { /* жад жабық */ }
  let ctx = null, out = null, step = 0, last = 0; const buf = new Map();
  // Күй ырғағымен жүретін ноталар (D төменгі ішек, G жоғарғы ішек)
  const TUNE = [0, 5, 7, 5, 10, 7, 5, 3, 0, 5, 3, 0, 7, 10, 12, 10], HZ = n => 196 * 2 ** (n / 12);
  const audio = () => {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = .32; const c = ctx.createDynamicsCompressor(); out.connect(c); c.connect(ctx.destination); }
    if (ctx.state !== "running") ctx.resume(); return ctx;
  };
  const make = (k, sec, fn) => { if (!buf.has(k)) { const r = ctx.sampleRate, b = ctx.createBuffer(1, Math.round(r * sec), r); fn(b.getChannelData(0), r); buf.set(k, b); } return buf.get(k); };
  // Ішекті шерту: Карплус – Стронг әдісі
  const string = n => make("s" + n, 1.1, (d, r) => {
    const N = Math.round(r / HZ(n)), a = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { p = p * .45 + (Math.random() * 2 - 1) * .55; a[i] = p; }
    const m = a.reduce((x, y) => x + y, 0) / N; for (let i = 0; i < N; i++) a[i] -= m;
    for (let i = 0, j = 0; i < d.length; i++) { const k = (j + 1) % N, v = a[j]; a[j] = (v + a[k]) * .4975; d[i] = v * Math.min(1, (d.length - i) / 2000); j = k; }
    // ағаш шанақтың тықылы
    for (let i = 0; i < r * .02; i++) d[i] += Math.sin(i / r * 2 * Math.PI * 150) * .5 * (1 - i / (r * .02));
  });
  const paper = () => make("p", .3, (d, r) => { let l = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, e = Math.sin(Math.PI * t ** .55) ** 2 * (.55 + .45 * Math.sin(t * 38)), w = Math.random() * 2 - 1; d[i] = (w - l) * .3 * e; l = l * .6 + w * .4; } });
  const play = (b, at = 0, g = 1) => { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; v.gain.value = g; s.connect(v); v.connect(out); s.start(ctx.currentTime + at); };
  const note = () => TUNE[step++ % TUNE.length];
  const SND = {
    key: () => play(string(note() + 12), 0, .6),
    panel: () => { const n = note(); play(string(n)); play(string(n + 5), .035, .85); play(string(n + 12), .15, .5); },
    page: () => { play(paper(), 0, .9); play(string(0), .1, .3); },
    good: () => [0, 5, 12].forEach((n, i) => play(string(n + 7), i * .09, .8)),
    bad: () => { play(string(-5), 0, .8); play(string(-7), .13, .8); }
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
