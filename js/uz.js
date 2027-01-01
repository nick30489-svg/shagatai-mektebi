/* Өзбек тілі (латын жазуы): аударма іздеу, оқылуын латынға көшіру, генератор мен формалардың өзбекше сөйлемдері.
   Аудармалар content/uz.js ішінде. Екі файл да тек «Oʻz» таңдалғанда жүктеледі. */
(() => {
  const D = window.SITE_UZ;
  const key = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const has = (m, s) => { const k = key(s); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : undefined; };
  const FB = "\u2060"; // әлі аударылмаған жол: қазақшасы сол күйінде көрсетіледі
  // Саны бар жолдар: {0}, {1} – орысша жолдағы сандар ретімен
  const num = s => { const N = []; const k = s.replace(/\d+/g, x => "{" + (N.push(x) - 1) + "}"); if (!N.length) return; const r = has(D.s, k); return r && r.replace(/\{(\d+)\}/g, (m, i) => N[i]); };
  function t(kk, ru) {
    if (typeof ru !== "string") return ru ?? kk ?? ""; const s = ru.trim(); if (!/[а-яё]/i.test(s)) return ru;
    const own = has(D.k, kk + "|" + s) ?? has(D.s, s) ?? has(D.g, s) ?? num(s); if (own !== undefined) return own;
    const p = s.split(/(\s*[;,]\s+)/); if (p.length > 1) { const q = p.map((x, i) => i % 2 ? x : has(D.g, x.trim())); if (q.every(x => x !== undefined)) return q.join(""); }
    window.UZ_MISS?.set(s, kk); return FB + (kk || ru);
  }
  /* ---------- Кирилл → латын ---------- */
  const M = { а: "a", ә: "ä", б: "b", в: "v", г: "g", ғ: "gʻ", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", і: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", ң: "ng", о: "o", ө: "ö", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "ü", ф: "f", х: "x", һ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "ı", ь: "", э: "e", ю: "yu", я: "ya", ҙ: "dh", ў: "oʻ", ҳ: "h" };
  const lat = s => s.replace(/(^|[^а-яёәіңғүұқөһҙ])([ХІVI]*[ХІ][ХІVI]*)(?![а-яёәіңғүұқөһҙ])/g, (m, a, b) => b.length < 2 ? m : a + b.replace(/Х/g, "X").replace(/І/g, "I")).replace(/([аәеоөыіэ])у/gi, (m, a) => a + (m[1] === "У" ? "V" : "v")).replace(/[а-яёәіңғүұқөһҙўҳ]/gi, (c, i, z) => { const l = c.toLowerCase(), r = M[l] ?? c; return c === l ? r : r.length > 1 && /[А-ЯЁӘІҢҒҮҰҚӨҺ]/.test(z[i + 1] || "") ? r.toUpperCase() : r.charAt(0).toUpperCase() + r.slice(1); });
  const fold = s => lat(String(s)).toLowerCase().replace(/ı/g, "i").replace(/[ʻʼ'‘’`]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const CY = /[а-яёәіңғүұқөһҙ]/i, SKIP = "textarea,script,style,[data-nt]", AT = ["placeholder", "aria-label", "title", "alt"];
  const fix = n => { if (n.data.includes(FB)) { const p = n.parentElement; p.dataset.nt = ""; p.lang = "kk"; p.classList.add("kkfb"); note(p); n.data = n.data.split(FB).join(""); return; } if (CY.test(n.data) && !n.parentElement?.closest(SKIP)) n.data = lat(n.data); };
  // Қазақшасы қалған бөлімнің басында бір рет ескертеміз
  function note(el) {
    const app = document.getElementById("app"); if (!app?.contains(el) || app.querySelector(".kknote") || el.closest("#tip,#wcard")) return;
    const at = el.closest(".leaf") || el.closest(".w")?.firstElementChild; if (!at) return;
    const d = document.createElement("p"); d.className = "kknote"; d.textContent = "Bu qismning oʻzbekcha tarjimasi hali toʻliq emas. Tayyor boʻlmagan joylarda qozoqcha tarjimasi koʻrsatildi."; at.before(d);
  }
  function latin(root) {
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(fix);
    [root, ...root.querySelectorAll(AT.map(a => `[${a}]`).join())].forEach(e => AT.forEach(a => { const v = e.getAttribute(a); if (!v) return; if (v.includes(FB)) e.setAttribute(a, v.split(FB).join("")); else if (CY.test(v)) e.setAttribute(a, lat(v)); }));
  }
  let ob = null;
  function watch(on, app) {
    if (!on) { ob?.disconnect(); ob = null; return; } if (ob) return;
    ob = new MutationObserver(R => R.forEach(r => r.type === "childList" ? r.addedNodes.forEach(latin) : latin(r.target))); ob.observe(app, { childList: true, subtree: true, characterData: true });
  }
  /* ---------- Етістік ---------- */
  const first = s => s.split(FB).join("").replace(/\s*\([^)]*\)/g, "").split(/[;,]/)[0].trim();
  const base = v => D.v?.[v.id] || first(t(v.kz, v.ru)).replace(/moq$/, "");
  const VO = /[aeiou]$|oʻ$/, MN = ["man", "san", "", "miz", "siz", "lar"], PS = ["m", "ng", "", "k", "ngiz", "lar"];
  const kg = b => /(k|g)$/.test(b) ? b.slice(0, -1) + "kk" : /q$/.test(b) ? b + "q" : /gʻ$/.test(b) ? b.slice(0, -2) + "qq" : b + "g"; // -ган, -гай, -ги
  function vf(b, tn, i) {
    const a = VO.test(b) ? "y" : "a";
    switch (tn) {
      case "past": return b + "di" + PS[i]; case "npast": return b + "madi" + PS[i];
      case "pres": return b + (VO.test(b) ? "yap" : "yap") + ["man", "san", "ti", "miz", "siz", "tilar"][i];
      case "late": return b + a + ["man", "san", "di", "miz", "siz", "dilar"][i]; case "nlate": return b + "may" + ["man", "san", "di", "miz", "siz", "dilar"][i];
      case "aor": return b + (VO.test(b) ? "r" : "ar") + MN[i]; case "naor": return b + "mas" + MN[i];
      case "cond": return b + "sa" + PS[i]; case "gay": return kg(b) + "ay" + MN[i];
      case "gu": return kg(b) + ["im", "ing", "isi", "imiz", "ingiz", "ilari"][i]; case "ib": return b + (VO.test(b) ? "b" : "ib"); case "gan": return kg(b) + "an";
    }
  }
  const P = ["men", "sen", "u", "biz", "siz", "ular"], OW = ["", "mening", "sening", "uning", "sizning"];
  const conj = (v, tn, i) => (i === 5 ? "ular " : "") + vf(base(v), tn, i);
  /* ---------- Зат есім ---------- */
  const noun = n => first(t(n.kz, n.ru));
  const DROP = { oʻgʻil: "oʻgʻl", singil: "singl", shahar: "shahr", ogʻiz: "ogʻz", koʻngil: "koʻngl", boʻyin: "boʻyn", qorin: "qorn", burun: "burn", bagʻir: "bagʻr", qoʻyin: "qoʻyn", ukin: "ukn", oʻrin: "oʻrn", aql: "aql", nasl: "nasl", fikr: "fikr", ism: "ism", umr: "umr", qabr: "qabr" };
  const lastW = (w, f) => w.replace(/\S+$/, f);
  function nf(w, pl, ps, cs) {
    if (pl) w += "lar";
    if (ps) { const vo = /[aeiou]$|oʻ$/.test(w); if (!vo) w = lastW(w, x => DROP[x] || (/[aeiou].*[aeiou]ʻ?.*k$/.test(x) ? x.slice(0, -1) + "g" : /[aeiou].*[aeiou]ʻ?.*q$/.test(x) ? x.slice(0, -1) + "gʻ" : x)); w += [, vo ? "m" : "im", vo ? "ng" : "ing", vo ? "si" : "i", vo ? "ngiz" : "ingiz"][ps]; }
    return cs === 2 ? (/k$/.test(w) ? w + "ka" : /q$/.test(w) ? w + "qa" : /[^n]g$/.test(w) ? w.slice(0, -1) + "kka" : /gʻ$/.test(w) ? w.slice(0, -2) + "qqa" : w + "ga") : w + ["", "ning", "", "ni", "da", "dan"][cs];
  }
  const decl = (n, pl, ps, cs) => (ps ? OW[ps] + " " : "") + nf(noun(n), pl, ps, cs);
  /* ---------- Генератор: сөз тәртібі шағатайшадағыдай, сондықтан бөліктеп құралады ---------- */
  const TK = { мен: "men", сен: "sen", ол: "u", біз: "biz", сіз: "siz", олар: "ular", менің: "mening", сенің: "sening", оның: "uning", сіздің: "sizning", бар: "bor", жоқ: "yoʻq", емес: "emas", бұл: "bu", бірге: "bilan", кеше: "kecha", енді: "endi", келеді: "keladi" };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), rule = (x, k) => x.p.some(y => y[2] === k);
  const part = x => {
    if (x.w && x.m && x.m.cs !== undefined) return nf(noun(x.w), x.m.pl, x.m.ps, x.m.cs);
    if (x.role === "adj") return first(t(x.w.kz, x.w.ru)) + (rule(x, "mu") ? "mi" : "");
    if (x.role === "verb") { const b = base(x.w), i = x.m?.i ?? 2; if (rule(x, "ib")) return vf(b, "ib"); if (rule(x, "gan")) return vf(b, "gan"); if (rule(x, "gu")) { const o = x.kk.endsWith("м") ? 0 : /з$/.test(x.kk) ? 4 : 1; return vf(b, "gu", o); } return vf(b, x.m.t, i) + (x.m.mu ? "mi" : ""); }
    return TK[x.kk] ?? "";
  };
  const sent = s => { const L = s.T.map(x => part(x) + (x.m?.t === "cond" ? "," : "")).filter(Boolean); return cap(L.join(" ")) + (/\?$/.test(s.kk) ? "?" : "."); };
  const tok = x => x.w ? first(t(x.w.kz, x.w.ru)) : TK[x.kk] || x.kk;
  const legend = () => `<details class="latk"><summary>Oʻqilishidagi harflar</summary><p>Oʻqilishi oʻzbek lotin yozuviga yaqin berildi. Bugungi oʻzbek tilida alohida harfi yoʻq tovushlar:</p><dl>${[["ä", "oldingi, yumshoq «a»: «kel»dagi «e»dan ochiqroq"], ["ö", "yumshoq «oʻ», turkcha ö"], ["ü", "yumshoq «u», turkcha ü"], ["ı", "qattiq «i», «qiz»dagi kabi"], ["ng", "bitta tovush, «ming»dagi kabi"], ["dh", "tishlar orasida aytiladigan «z», juda qadimgi soʻzlarda"]].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></details>`;
  Object.assign(D, { t, lat, fold, watch, latin, conj, decl, sent, tok, legend, noun, base });
})();
