/* Түрік тілі: аударма іздеу, оқылуын ортақ түркі әліпбиіне көшіру, генератор мен формалардың түрікше сөйлемдері.
   Аудармалар content/tr.js ішінде. Екі файл да тек «Tür» таңдалғанда жүктеледі. */
(() => {
  const D = window.SITE_TR;
  const key = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const has = (m, s) => { const k = key(s); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : undefined; };
  const FB = "\u2060"; // әлі аударылмаған жол: қазақшасы сол күйінде көрсетіледі
  // Саны бар жолдар: {0}, {1} – орысша жолдағы сандар ретімен
  const num = s => { const N = []; const k = s.replace(/\d+/g, x => "{" + (N.push(x) - 1) + "}"); if (!N.length) return; const r = has(D.s, k); return r && r.replace(/\{(\d+)\}/g, (m, i) => N[i]); };
  function t(kk, ru) {
    if (typeof ru !== "string") return ru ?? kk ?? ""; const s = ru.trim(); if (!/[а-яё]/i.test(s)) return ru;
    const own = has(D.k, kk + "|" + s) ?? has(D.s, s) ?? has(D.g, s) ?? num(s); if (own !== undefined) return own;
    const p = s.split(/(\s*[;,]\s+)/); if (p.length > 1) { const q = p.map((x, i) => i % 2 ? x : has(D.g, x.trim())); if (q.every(x => x !== undefined)) return q.join(""); }
    window.TR_MISS?.set(s, kk); return FB + (kk || ru);
  }
  /* ---------- Кирилл → латын ---------- */
  const M = { а: "a", ә: "ä", б: "b", в: "v", г: "g", ғ: "ğ", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", і: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", ң: "ñ", о: "o", ө: "ö", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "ü", ф: "f", х: "x", һ: "h", ц: "ts", ч: "ç", ш: "ş", щ: "ş", ъ: "", ы: "ı", ь: "", э: "e", ю: "yu", я: "ya", ҙ: "dh", ў: "o", ҳ: "h" };
  const lat = s => s.replace(/(^|[^а-яёәіңғүұқөһҙ])([ХІVI]*[ХІ][ХІVI]*)(?![а-яёәіңғүұқөһҙ])/g, (m, a, b) => b.length < 2 ? m : a + b.replace(/Х/g, "X").replace(/І/g, "I")).replace(/([аәеоөыіэ])у/gi, (m, a) => a + (m[1] === "У" ? "V" : "v")).replace(/[а-яёәіңғүұқөһҙўҳ]/gi, (c, i, z) => { const l = c.toLowerCase(), r = M[l] ?? c; return c === l ? r : r.length > 1 && /[А-ЯЁӘІҢҒҮҰҚӨҺ]/.test(z[i + 1] || "") ? r.toLocaleUpperCase("tr") : r.charAt(0).toLocaleUpperCase("tr") + r.slice(1); });
  const fold = s => lat(String(s)).toLowerCase().replace(/ı/g, "i").replace(/[ʻʼ'‘’`]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const CY = /[а-яёәіңғүұқөһҙ]/i, SKIP = "textarea,script,style,[data-nt]", AT = ["placeholder", "aria-label", "title", "alt"];
  const fix = n => { if (n.data.includes(FB)) { const p = n.parentElement; p.dataset.nt = ""; p.lang = "kk"; p.classList.add("kkfb"); note(p); n.data = n.data.split(FB).join(""); return; } if (CY.test(n.data) && !n.parentElement?.closest(SKIP)) n.data = lat(n.data); };
  // Қазақшасы қалған бөлімнің басында бір рет ескертеміз
  function note(el) {
    const app = document.getElementById("app"); if (!app?.contains(el) || app.querySelector(".kknote") || el.closest("#tip,#wcard")) return;
    const at = el.closest(".leaf") || el.closest(".w")?.firstElementChild; if (!at) return;
    const d = document.createElement("p"); d.className = "kknote"; d.textContent = "Bu bölümün Türkçe çevirisi henüz tam değil. Hazır olmayan yerlerde Kazakça çevirisi gösterildi."; at.before(d);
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
  /* ---------- Дыбыс үндестігі ---------- */
  const first = s => s.split(FB).join("").replace(/\s*\([^)]*\)/g, "").split(/[;,]/)[0].trim();
  const lv = w => /general$/.test(w) ? "e" : (w.toLocaleLowerCase("tr").match(/[aeıioöuüâîû]/g) || ["e"]).pop();
  const H4 = w => ({ a: "ı", ı: "ı", â: "ı", e: "i", i: "i", î: "i", o: "u", u: "u", û: "u", ö: "ü", ü: "ü" })[lv(w)], H2 = w => "aıouâû".includes(lv(w)) ? "a" : "e";
  const VE = w => /[aeıioöuüâîû]$/i.test(w), HARD = w => /[çfhkpsşt]$/.test(w), T_ = w => HARD(w) ? "t" : "d", syl = w => (w.match(/[aeıioöuüâîû]/g) || []).length;
  const lastW = (w, f) => w.replace(/\S+$/, f), lw = w => w.match(/\S+$/)?.[0] || w;
  /* ---------- Етістік ---------- */
  const base = v => first(t(v.kz, v.ru)).replace(/m[ae]k$/, "");
  const soft = b => lastW(b, x => ({ et: "ed", git: "gid", güt: "güd" })[x] || x);
  const IR = new Set("al bil bul dur gel gör kal ol öl san var ver vur".split(" "));
  const P4 = b => { const h = H4(b); return [h + "m", "s" + h + "n", "", h + "z", "s" + h + "n" + h + "z", "l" + H2(b) + "r"]; };
  const PS = (b, i) => { const h = H4(b); return ["m", "n", "", "k", "n" + h + "z", "l" + H2(b) + "r"][i]; };
  function vf(b, tn, i) {
    const a = H2(b), h = H4(b), y = VE(b) ? "y" : "", sb = y ? b : soft(b), add = x => x + PS(x, i);
    switch (tn) {
      case "past": return add(b + T_(b) + h); case "npast": return add(b + "m" + a + "d" + (a === "a" ? "ı" : "i"));
      case "pres": case "late": { const s = y ? b.slice(0, -1) : sb, x = s + H4(s) + "yor"; return x + P4(x)[i]; }
      case "nlate": { const x = b + "m" + h + "yor"; return x + P4(x)[i]; }
      case "aor": { const w = lw(b), x = y ? b + "r" : sb + (syl(w) === 1 && !IR.has(w) ? a : h) + "r"; return x + P4(x)[i]; }
      case "naor": { const m = b + "m" + a; return [m + "m", m + "zs" + H4(m) + "n", m + "z", m + "y" + H4(m) + "z", m + "zs" + H4(m) + "n" + H4(m) + "z", m + "zl" + a + "r"][i]; }
      case "cond": return add(b + "s" + a);
      case "gay": { const q = sb + y + a, e = H4(q); return [q + "y" + e + "m", q + "s" + e + "n", b + "s" + h + "n", q + "l" + e + "m", q + "s" + e + "n" + e + "z", b + "s" + h + "nl" + a + "r"][i]; }
      case "gu": { const q = sb + y + a + "s", e = H4(q); return [q + e + "m", q + e + "n", q + e, q + e + "m" + e + "z", q + e + "n" + e + "z", sb + y + a + "s" + e][i]; }
      case "ib": return sb + y + h + "p";
      case "gan": { const q = b + T_(b) + h + "ğ"; return [q + h + "m", q + h + "n", q + h, q + h + "m" + h + "z", q + h + "n" + h + "z", b + T_(b) + h + "kl" + a + "r" + (a === "a" ? "ı" : "i")][i]; }
    }
  }
  // Сұраулы шылау бөлек жазылады: «sakladın mı», «gider misin»
  const ask = (b, tn, i) => { if (/past|cond/.test(tn)) { const x = vf(b, tn, i); return x + " m" + H4(x); } const x = vf(b, tn, i === 5 ? 5 : 2), h = H4(x); return x + " m" + h + ["y" + h + "m", "s" + h + "n", "", "y" + h + "z", "s" + h + "n" + h + "z", ""][i]; };
  const conj = (v, tn, i) => tn === "gu" ? vf(base(v), tn, i) + (i === 5 ? " (onların)" : "") + " var" : vf(base(v), tn, i);
  /* ---------- Зат есім ---------- */
  const noun = n => first(t(n.kz, n.ru));
  const OW = ["", "benim", "senin", "onun", "sizin"], OWP = ["benim", "senin", "onun", "bizim", "sizin", "onların"];
  const DROP = { oğul: "oğl", burun: "burn", karın: "karn", gönül: "gönl", boyun: "boyn", ağız: "ağz", omuz: "omz", alın: "aln", göğüs: "göğs", şehir: "şehr", akıl: "akl", beyin: "beyn", nehir: "nehr" };
  const SOFT = { renk: "reng", taç: "tac", güç: "güc", genç: "genc", kap: "kab", cep: "ceb", dip: "dib", kanat: "kanad", armut: "armud", yurt: "yurd", söğüt: "söğüd", haydut: "haydud", yoğurt: "yoğurd", nohut: "nohud", yiğit: "yiğid", geçit: "geçid", umut: "umud", kalıp: "kalıb" };
  // «yol arkadaşı» сияқты тіркестердің соңында тәуелдік жалғауы тұр
  const IZ = { "çiçek hastalığı": "çiçek hastalık", "azı dişi": "azı diş", "toprak ağası": "toprak ağa", "il ağası": "il ağa", "yol arkadaşı": "yol arkadaş", "karınca yuvası": "karınca yuva", "dağ sıçanı": "dağ sıçan", "ders kitabı": "ders kitap", "et suyu": "et su", basımevi: "basımev" };
  const vow = w => lastW(w, x => DROP[x] || SOFT[x] || (syl(x) < 2 ? x : /k$/.test(x) ? x.slice(0, -1) + "ğ" : /p$/.test(x) ? x.slice(0, -1) + "b" : /ç$/.test(x) ? x.slice(0, -1) + "c" : x)); // дауысты алдындағы түбір
  function nf(w, pl, ps, cs) {
    if (IZ[w]) { w = IZ[w]; ps = ps || 3; }
    const su = /(^|\s)su$/.test(w);
    if (pl) w += "l" + H2(w) + "r";
    if (ps) {
      const h = H4(w);
      if (su && !pl) w += ["", "yum", "yun", "yu", "yunuz"][ps];
      else if (VE(w)) w += ["", "m", "n", "s" + h, "n" + h + "z"][ps];
      else w = vow(w) + ["", h + "m", h + "n", h, h + "n" + h + "z"][ps];
    }
    const h = H4(w), a = H2(w), n = ps === 3 ? "n" : "", v = VE(w);
    switch (cs) {
      case 1: return su && !pl && !ps ? w + "yun" : v ? w + "n" + h + "n" : vow(w) + h + "n";
      case 2: return v ? w + (n || "y") + a : vow(w) + a;
      case 3: return v ? w + (n || "y") + h : vow(w) + h;
      case 4: return w + n + (n ? "d" : T_(w)) + a; case 5: return w + n + (n ? "d" : T_(w)) + a + "n"; default: return w;
    }
  }
  const decl = (n, pl, ps, cs) => (ps ? OW[ps] + " " : "") + nf(noun(n), pl, ps, cs);
  /* ---------- Генератор: сөз тәртібі шағатайшадағыдай, сондықтан бөліктеп құралады ---------- */
  const PR = { мен: 0, сен: 1, ол: 2, біз: 3, сіз: 4, олар: 5 };
  const TK = { мен: "ben", сен: "sen", ол: "o", біз: "biz", сіз: "siz", олар: "onlar", менің: "benim", сенің: "senin", оның: "onun", сіздің: "sizin", бар: "var", жоқ: "yok", емес: "değil", бұл: "bu", бірге: "ile birlikte", кеше: "dün", енді: "şimdi", келеді: "geliyor" };
  const cap = s => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1), rule = (x, k) => x.p.some(y => y[2] === k);
  const part = (x, k, L) => {
    const g = L.findIndex(y => y.role === "verb" && rule(y, "gan")), who = g < 0 ? -1 : L.slice(0, g).findIndex(y => PR[y.kk?.toLowerCase()] !== undefined); // «aldığım kitap»: иесі ілік септігінде
    if (x.w && x.m && x.m.cs !== undefined) return nf(noun(x.w), x.m.pl, x.m.ps, x.m.cs);
    if (x.role === "adj") { const a = first(t(x.w.kz, x.w.ru)); return a + (rule(x, "mu") ? " m" + H4(a) : ""); }
    if (x.role === "verb") {
      const b = base(x.w), i = x.m?.i ?? 2;
      if (rule(x, "ib")) return vf(b, "ib"); if (rule(x, "gan")) return vf(b, "gan", who < 0 ? 2 : PR[L[who].kk.toLowerCase()]);
      if (rule(x, "gu")) return vf(b, "gu", x.kk.endsWith("м") ? 0 : /з$/.test(x.kk) ? 4 : 1);
      return x.m.mu ? ask(b, x.m.t, i) : vf(b, x.m.t, i);
    }
    if (k === who) return OWP[PR[x.kk.toLowerCase()]];
    return TK[x.kk] ?? "";
  };
  const sent = s => { const L = s.T.map((x, k) => part(x, k, s.T) + (x.m?.t === "cond" ? "," : "")).filter(Boolean); return cap(L.join(" ")) + (/\?$/.test(s.kk) ? "?" : "."); };
  const tok = x => x.w ? first(t(x.w.kz, x.w.ru)) : TK[x.kk] || x.kk;
  const legend = () => `<details class="latk"><summary>Okunuştaki harfler</summary><p>Okunuş, ortak Türk alfabesiyle verildi. Bugünkü Türk alfabesinde olmayan harfler:</p><dl>${[["ä", "açık «e», «a» ile «e» arası"], ["ñ", "geniz n’si, «nğ» gibi tek ses"], ["q", "kalın, gırtlaktan «k»"], ["x", "hırıltılı «h»"], ["j", "Kazakça sözlerde «j», «jandarma»daki gibi"], ["dh", "dişler arasında söylenen «z», çok eski sözlerde"]].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></details>`;
  Object.assign(D, { t, lat, fold, watch, latin, conj, decl, sent, tok, legend, noun, base });
})();
