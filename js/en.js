/* Ағылшын тілі: аударма іздеу, оқылуын латынға көшіру, генератор мен формалардың ағылшынша сөйлемдері.
   Аудармалар content/en.js ішінде. Екі файл да тек «Eng» таңдалғанда жүктеледі. */
(() => {
  const D = window.SITE_EN;
  /* ---------- Іздеу: кілт – орысша жолдың қысқа таңбасы ---------- */
  const key = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const has = (m, s) => { const k = key(s); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : undefined; };
  function t(kk, ru) {
    if (typeof ru !== "string") return ru ?? kk ?? ""; const s = ru.trim(); if (!/[а-яё]/i.test(s)) return ru;
    const own = has(D.k, kk + "|" + s) ?? has(D.s, s) ?? has(D.g, s); if (own !== undefined) return own;
    const p = s.split(/(\s*[;,]\s+)/); if (p.length > 1) { const q = p.map((x, i) => i % 2 ? x : has(D.g, x.trim())); if (q.every(x => x !== undefined)) return q.join(""); }
    (window.EN_MISS ||= new Set()).add(s); return ru;
  }
  /* ---------- Кирилл → латын ---------- */
  const M = { а: "a", ә: "ä", б: "b", в: "v", г: "g", ғ: "gh", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", і: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", ң: "ñ", о: "o", ө: "ö", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "ü", ф: "f", х: "kh", һ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "ı", ь: "", э: "e", ю: "yu", я: "ya", ҙ: "dh" };
  const lat = s => s.replace(/(^|[^а-яёәіңғүұқөһҙ])([ХІVI]*[ХІ][ХІVI]*)(?![а-яёәіңғүұқөһҙ])/g, (m, a, b) => b.length < 2 ? m : a + b.replace(/Х/g, "X").replace(/І/g, "I")).replace(/([аәеоөыіэ])у/gi, (m, a) => a + (m[1] === "У" ? "W" : "w")).replace(/[а-яёәіңғүұқөһҙ]/gi, (c, i, z) => { const l = c.toLowerCase(), r = M[l] ?? c; return c === l ? r : r.length > 1 && /[А-ЯЁӘІҢҒҮҰҚӨҺ]/.test(z[i + 1] || "") ? r.toUpperCase() : r.charAt(0).toUpperCase() + r.slice(1); });
  // Ағылшынша іздеу үшін: диакритикасыз кіші әріп
  const fold = s => lat(String(s)).toLowerCase().replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const CY = /[а-яёәіңғүұқөһҙ]/i, SKIP = "textarea,script,style,[data-nt]", AT = ["placeholder", "aria-label", "title", "alt"];
  function latin(root) {
    if (root.nodeType === 3) { if (CY.test(root.data) && !root.parentElement?.closest(SKIP)) root.data = lat(root.data); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) if (CY.test(w.currentNode.data) && !w.currentNode.parentElement.closest(SKIP)) L.push(w.currentNode); L.forEach(n => { window.EN_LAT?.add(n.parentElement.tagName + "." + n.parentElement.className + "|" + n.data); n.data = lat(n.data); });
    [root, ...root.querySelectorAll(AT.map(a => `[${a}]`).join())].forEach(e => AT.forEach(a => { const v = e.getAttribute(a); if (v && CY.test(v)) e.setAttribute(a, lat(v)); }));
  }
  let ob = null;
  function watch(on, app) {
    if (!on) { ob?.disconnect(); ob = null; return; } if (ob) return;
    ob = new MutationObserver(R => R.forEach(r => r.type === "childList" ? r.addedNodes.forEach(latin) : latin(r.target))); ob.observe(app, { childList: true, subtree: true, characterData: true });
  }
  /* ---------- Етістік ---------- */
  const IRR = { be: "was been", begin: "began begun", bring: "brought brought", build: "built built", burst: "burst burst", catch: "caught caught", choose: "chose chosen", come: "came come", cut: "cut cut", dig: "dug dug", do: "did done", drink: "drank drunk", drive: "drove driven", eat: "ate eaten", fall: "fell fallen", feel: "felt felt", fight: "fought fought", find: "found found", fly: "flew flown", freeze: "froze frozen", get: "got got", give: "gave given", go: "went gone", grow: "grew grown", hang: "hung hung", have: "had had", hear: "heard heard", hide: "hid hidden", hit: "hit hit", hold: "held held", keep: "kept kept", know: "knew known", lead: "led led", leave: "left left", let: "let let", lie: "lay lain", make: "made made", meet: "met met", put: "put put", read: "read read", ride: "rode ridden", run: "ran run", say: "said said", see: "saw seen", seek: "sought sought", sell: "sold sold", send: "sent sent", set: "set set", shake: "shook shaken", shoot: "shot shot", sing: "sang sung", sink: "sank sunk", sit: "sat sat", sow: "sowed sown", spread: "spread spread", stand: "stood stood", stick: "stuck stuck", strike: "struck struck", swim: "swam swum", take: "took taken", tear: "tore torn", tell: "told told", think: "thought thought", throw: "threw thrown", understand: "understood understood", weep: "wept wept", win: "won won", write: "wrote written", stop: "stopped stopped", rub: "rubbed rubbed", rip: "ripped ripped", drip: "dripped dripped", wrap: "wrapped wrapped", pour: "poured poured", bend: "bent bent", overtake: "overtook overtaken", thrust: "thrust thrust", draw: "drew drawn", wind: "wound wound", blow: "blew blown", stab: "stabbed stabbed", skin: "skinned skinned" };
  const VERB = { al: "take", bar: "go", kel: "come", ket: "leave", qayt: "return", kir: "enter", chyq: "go out of", uch: "fly", yat: "lie", yur: "walk", oltur: "sit", ishle: "work", yuz: "swim", kor: "see", bir: "give", sat: "sell", tap: "find", ich: "drink", oqu: "read", yaz: "write", eshit: "hear", sor: "ask", sev: "love", saqla: "keep", bagla: "tie", tut: "catch", yiber: "send", ach: "open", izle: "look for", bin: "mount", indet: "call", kizle: "hide", sayla: "choose", kul: "laugh", qara: "look at" };
  const STAT = ["see", "hear", "love", "know", "be"], DBL = /^(stop|rub|rip|drip|wrap|cut|dig|get|hit|let|put|run|set|sit|swim|win|begin|chop|grab|plan|scrub|stir|stab|skin)$/;
  const base = v => VERB[v.id] || t(v.kz, v.ru).replace(/\s*\([^)]*\)/g, "").split(/[;,]/)[0].trim().replace(/^to /, "") || "do";
  const sp = b => { const i = b.indexOf(" "); return i < 0 ? [b, ""] : [b.slice(0, i), b.slice(i)]; };
  const ed = w => /e$/.test(w) ? w + "d" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied" : w + "ed";
  const past = b => { const [w, r] = sp(b); return (IRR[w] ? IRR[w].split(" ")[0] : ed(w)) + r; }, pp = b => { const [w, r] = sp(b); return (IRR[w] ? IRR[w].split(" ")[1] : ed(w)) + r; };
  const ing = b => { const [w, r] = sp(b); return (w === "be" ? "being" : w === "lie" ? "lying" : w === "tie" ? "tying" : w === "die" ? "dying" : DBL.test(w) ? w + w.slice(-1) + "ing" : /[^eo]e$/.test(w) ? w.slice(0, -1) + "ing" : w + "ing") + r; };
  const s3 = b => { const [w, r] = sp(b); return (w === "be" ? "is" : w === "have" ? "has" : /(s|sh|ch|x|z|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s") + r; };
  const AM = ["am", "are", "is", "are", "are", "are"], P = ["I", "you", "he", "we", "you", "they"], POS = ["", "my", "your", "his", "your"];
  const simple = (b, i) => { const [w, r] = sp(b); return w === "be" ? AM[i] + r : i === 2 ? s3(b) : b; };
  // j: жақ (0–5)
  function vf(b, tn, j) {
    const [w, r] = sp(b), be = w === "be", was = j === 0 || j === 2 ? "was" : "were";
    switch (tn) {
      case "past": return be ? was + r : past(b); case "npast": return be ? was + " not" + r : "did not " + b;
      case "pres": case "late": return STAT.includes(w) ? simple(b, j) : AM[j] + " " + ing(b); case "nlate": return be ? AM[j] + " not" + r : (j === 2 ? "does not " : "do not ") + b;
      case "aor": return "will " + b; case "naor": return "will not " + b; case "cond": return simple(b, j); case "gay": return b; default: return b;
    }
  }
  function conj(v, tn, i) { const b = base(v), p = P[i]; return tn === "cond" ? `if ${p} ${simple(b, i)}` : tn === "gay" ? `may ${p} ${b}` : tn === "gu" ? `${p} ${i === 2 ? "intends" : "intend"} to ${b}` : `${p} ${vf(b, tn, i)}`; }
  /* ---------- Зат есім ---------- */
  const PLU = { child: "children", person: "people", man: "men", "young man": "young men", wife: "wives", "age-mate": "age-mates", sheep: "sheep", fish: "fish", foot: "feet", tooth: "teeth", goose: "geese", ox: "oxen", leaf: "leaves", loaf: "loaves", wolf: "wolves", knife: "knives", thief: "thieves", hoof: "hoofs", deer: "deer", "red deer": "red deer", "roe deer": "roe deer", mouse: "mice", "wild ass": "wild asses", "daughter-in-law": "daughters-in-law", "son-in-law": "sons-in-law", "beast of prey": "beasts of prey", "herd of horses": "herds of horses", "pen for cattle": "pens for cattle", nobleman: "noblemen", shipman: "shipmen", herdsman: "herdsmen", "fellow traveller": "fellow travellers", people: "peoples", interest: "interest", calf: "calves", "loud laughter": "loud laughter" };
  const MASS = /^(bread|meat|honey|water|milk|kumis|ayran|tea|gold|snow|ice|chain mail|jam|preserve|laughter|smallpox|grass|frost|silk|felt|broth|labour|discord|humiliation|evidence|embroidery|advice|fur|brocade|coral|theft|striving|science|copper|butter|dust|flour|fog|straw|hair|speech|cotton|sorrow|soup|blood|smell|coal|struggle|skill|lightning|clothes|grapes|reeds|shackles)$/, MANY = /^(clothes|grapes|reeds|shackles)$/;
  const NOUN = { t_ханлық: "khanate", b_мұрабба: "jam", b_чұһра: "page", t_лақ: "kid", b_шату: "ladder", n_тон: "clothes", a_b_саба: "leather bag" };
  const noun = n => NOUN[n.id] || t(n.kz, n.ru).replace(/\s*\([^)]*\)/g, "").split(/[;,]/)[0].trim().replace(/^(a|an|the) /, "");
  const plu = w => PLU[w] || (MASS.test(w) ? w : /(s|sh|ch|x|z)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s");
  const an = w => (/^([aeio]|um|un(?!i)|ul|hour|honou?r)/i.test(w) ? "an " : "a ") + w;
  const ON = /^(road|path|mountain|mountain pass|hill|plain|steppe|meadow|clearing|burial mound|border|raft|grass)$/, AT2 = /^(lake|bazaar)$/, LIVE = /brother|prince|slave|twin|stallion|camel|frog|leopard|calf|foal|deer|falcon|fox|hedgehog|beaver|raven|owl|butterfly|^crane|grasshopper|^ant$|marmot|fish/, BY = /^(river|well)$/;
  const at = (w, n) => BY.test(w) ? "by" : ON.test(w) ? "on" : AT2.test(w) ? "at" : "pab".includes(n.c || "-") || LIVE.test(w) ? "with" : "in";
  function decl(n, pl, ps, cs) { const w = noun(n), x = pl ? plu(w) : w, d = (POS[ps] || "the") + " " + x; return cs === 0 ? ps ? d : x : cs === 1 ? "of " + d : cs === 2 ? "to " + d : cs === 3 ? d + " (object)" : cs === 4 ? at(w, n) + " " + d : "from " + d; }
  /* ---------- Генератор: сөйлемді бөліктерінен ағылшынша құрау ---------- */
  const PK = ["мен", "сен", "ол", "біз", "сіз", "олар"], OK = ["", "менің", "сенің", "оның", "сіздің"], cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const rule = (x, k) => x.p.some(y => y[2] === k);
  function sent(s) {
    // Бөліктерді топтау: есімдік, зат есім тіркесі, етістік, көмекші сөздер
    const G = []; let ad = null;
    s.T.forEach(x => {
      if (x.role === "adj") { ad = t(x.w.kz, x.w.ru); if (s.tpl === "is" || s.tpl === "which") { G.push({ k: "adj", w: ad, q: rule(x, "mu") }); ad = null; } return; }
      if (x.role === "own") return;
      if (x.w && x.m && x.m.cs !== undefined) { G.push({ k: "np", n: x.w, m: x.m, a: ad, r: x.role }); ad = null; return; }
      if (x.role === "verb") { G.push({ k: rule(x, "ib") ? "ib" : rule(x, "gan") ? "gan" : rule(x, "gu") ? "gu" : "v", v: x.w, m: x.m || {} }); return; }
      const i = PK.indexOf(x.kk); if (rule(x, "pron") && i >= 0) G.push({ k: "pr", i }); else if (rule(x, "pron") && OK.includes(x.kk)) G.push({ k: "pr", i: [0, 0, 1, 2, 4][OK.indexOf(x.kk)] }); else G.push({ k: "x", w: x.kk });
    });
    const np = (g, art) => { const w = noun(g.n), d = (g.a ? g.a + " " : "") + w; return art === "a" ? MASS.test(w) ? d : an(d) : (POS[g.m.ps] || "the") + " " + d; };
    // Етістікке қажет көмекші сөзі бар толықтауыш
    const obj = (v, L) => {
      if (!L.length) return ""; const f = v.fr, g = L[L.length - 1], w = noun(g.n);
      if (f === "D") return " " + np(g) + " to " + np(L[0]); if (f === "L") return " " + (v.id === "yuz" ? "in" : at(w, g.n)) + " " + np(g);
      if (f === "G" && v.id !== "kir") return " to " + np(g); if (f === "GA") return (g.m.cs === 5 ? " from " : " to ") + np(g); return " " + np(g);
    };
    const has = w => G.some(g => g.k === "x" && g.w === w), N = G.filter(g => g.k === "np"), no = has("жоқ") || has("емес"), q = !!s.T.find(x => rule(x, "mu"));
    const subj = G.find(g => g.k === "pr") || N.find(g => g.r === "subj"), sn = subj && (subj.k === "pr" ? P[subj.i] : np(subj)), si = subj && subj.k === "pr" ? subj.i : 2, O = N.filter(g => g !== subj && g.r !== "with"), V = G.filter(g => ["v", "ib", "gan", "gu"].includes(g.k)); let r = "";
    if (s.tpl === "have") { const g = N[0], p = [, 0, 1, 2, 4][g.m.ps]; g.m = { ...g.m, ps: 0 }; r = `${P[p]} ${p === 2 ? "has" : "have"} ${no ? "no " + np(g).slice(4) : np(g, "a")}`; }
    else if (s.tpl === "is") { const w = noun(N[0].n), a = G.find(g => g.k === "adj").w, m = MANY.test(w), th = m ? "these " : "this ", be = m ? "are" : "is"; r = q ? `${be} ${th}${w} ${a}` : `${th}${w} ${be} ${no ? "not " : ""}${a}`; }
    else if (s.tpl === "which") { const w = noun(N[0].n); r = `the ${w} that ${sn} ${past(base(V[0].v))} ${MANY.test(w) ? "are" : "is"} ${no ? "not " : ""}${G.find(g => g.k === "adj").w}`; }
    else if (s.tpl === "want") r = `${sn} want to ${base(V[0].v)}${obj(V[0].v, O)}`;
    else if (s.tpl === "chain") { const c = G.findIndex(g => g.k === "ib"), a = O.filter(g => G.indexOf(g) < c), b = O.filter(g => G.indexOf(g) > c); r = `${sn} ${past(base(V[0].v))}${obj(V[0].v, a)} and ${past(base(V[1].v))}${obj(V[1].v, b)}`; }
    else if (s.tpl === "if") { const p = G.filter(g => g.k === "pr"), c = G.indexOf(V[0]), a = N.filter(g => G.indexOf(g) < c), b = N.filter(g => G.indexOf(g) > c); r = `if ${P[p[0].i]} ${vf(base(V[0].v), "cond", p[0].i)}${obj(V[0].v, a)}, ${P[p[1].i]} ${vf(base(V[1].v), V[1].m.t, p[1].i)}${obj(V[1].v, b)}`; }
    else {
      const v = V[0].v, b = base(v), tn = V[0].m.t, w = N.find(g => g.r === "with"), o = obj(v, O), e = (w ? " with " + np(w) : "") + (has("кеше") ? " yesterday" : has("енді") ? " now" : "");
      r = V[0].m.mu ? `${tn === "past" ? "did" : "will"} ${sn} ${b}${o}${e}` : tn === "gay" ? `may ${sn} ${b}${o}${e}` : `${sn} ${vf(b, tn, si)}${o}${e}`;
    }
    return cap(r) + (q ? "?" : ".");
  }
  // Сөйлемдегі бір бөліктің мағынасы
  const TK = { мен: "I", сен: "you", ол: "he, she, it", біз: "we", сіз: "you (polite)", олар: "they", менің: "my", сенің: "your", оның: "his, her", сіздің: "your (polite)", бар: "there is", жоқ: "there is not", емес: "not", бұл: "this", бірге: "with, together", кеше: "yesterday", енді: "now", келеді: "comes (here: feels like)" };
  const tok = x => x.w ? t(x.w.kz, x.w.ru) : TK[x.kk] || x.kk;
  /* ---------- Латынша оқылуының кілті ---------- */
  const legend = () => `<details class="latk"><summary>How to say the Latin letters</summary><p>The readings use Latin letters. Most sound as in English. These are the special ones:</p><dl>${[["ä", "a in “cat”"], ["ö", "German ö, ur in “burn” with round lips"], ["ü", "German ü, “ee” with round lips"], ["ı", "the second vowel in “roses”"], ["q", "a k said deep in the throat"], ["gh", "a soft g deep in the throat, like a French r"], ["kh", "ch in Scottish “loch”"], ["ñ", "ng in “sing”"], ["zh", "s in “measure”"], ["dh", "th in “this”, in very old words"]].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></details>`;
  Object.assign(D, { t, lat, fold, watch, latin, conj, decl, sent, tok, legend, noun, base, pp });
})();
