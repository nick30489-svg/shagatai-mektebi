/* Шағатай грамматикасының қозғалтқышы: жіктеу, септеу, сөйлем құрастыру, мәтін талдау. Тәуелділігі жоқ. */
window.Chagatai = (() => {
  const hasAr = s => /[\u0600-\u06FF]/.test(s);
  // Орта тұрғанда ي, сөз соңында ى жазылады
  const join = p => p.join("").replace(/ى(?=[\u0621-\u064A\u066E-\u06D3])/g, "ي").replace(/ي(?![\u0621-\u064A\u066E-\u06D3])/g, "ى");
  // Жазуды тексергенде көзге бірдей әріптерді теңестіреміз
  const norm = s => s.replace(/[\u200c\u200f\s]/g, "").replace(/[آأ]/g, "ا").replace(/[یي]/g, "ى").replace(/[کگ]/g, "ك");
  /* ---------- Етістік қозғалтқышы ---------- */
  const PERS = ["мен", "сен", "ол", "біз", "сіз", "олар"];
  const TENSES = [
    { id: "past", n: "Өткен шақ", p: 16 }, { id: "npast", n: "Өткен шақ, болымсыз", p: 18 }, { id: "pres", n: "Осы шақ (ادور)", p: 16 },
    { id: "late", n: "Осы шақ, қысқа түрі (امن)", p: "s27" }, { id: "nlate", n: "Осы шақ, болымсыз (مايمن)", p: "s28" },
    { id: "aor", n: "Келер шақ (ور / ار)", p: 16 }, { id: "naor", n: "Келер шақ, болымсыз (ماس)", p: 18 }, { id: "cond", n: "Шартты рай (سا)", p: 19 },
    { id: "gay", n: "Тілек (غاى)", p: 17 }, { id: "gu", n: "Ниет (غو)", p: 18 }];
  // Тек кітапта бар жақ түрлері; қалғаны сол үлгімен толықтырылды
  const BOOK = { past: [0, 1, 2, 3, 4, 5], npast: [0, 1, 2, 3, 4, 5], late: [0, 1, 2, 3, 4, 5], nlate: [0, 1, 2, 3, 4, 5], pres: [2, 4], aor: [0, 2], naor: [0, 2], cond: [0, 1, 2, 3, 4, 5], gay: [2], gu: [0, 1, 2, 3, 4, 5] };
  /* Қазақша форма: үндестік пен дыбыс үндесуі ережемен шығады */
  const back = w => { for (const c of [...w].reverse()) { if ("әеіөү".includes(c)) return false; if ("аоұыяю".includes(c)) return true; } return !/и/.test(w); };
  const VL = /[пкқтсшщчфхцбвгд]$/, VO = /[аәеиоөұүыіяюэ]$/;
  const soft = w => w.replace(/п$/, "б").replace(/қ$/, "ғ").replace(/к$/, "г");
  function kzVerb(w, t, i) {
    const b = back(w), Y = b ? "ы" : "і", A = b ? "а" : "е", K = b ? "қ" : "к", vl = VL.test(w), vo = VO.test(w);
    const pres = [`м${Y}н`, `с${Y}ң`, `д${Y}`, `м${Y}з`, `с${Y}з`, `д${Y}`][i], own = ["м", "ң", "", K, `ң${Y}з`, ""][i];
    const neg = w + (vl ? "п" : /[жзмнң]$/.test(w) ? "б" : "м") + A;
    const open = vo ? (/[ыі]$/.test(w) ? w.slice(0, -1) + "и" : w + "й") : /й$/.test(w) && b ? w.slice(0, -1) + "я" : soft(w) + A;
    const G = vl ? K : b ? "ғ" : "г", ay = [`м${Y}н`, `с${Y}ң`, "", `м${Y}з`, `с${Y}з`, ""][i];
    return {
      past: w + (vl ? "т" : "д") + Y + own, npast: neg + "д" + Y + own, pres: open + pres, late: open + pres, nlate: neg + "й" + pres,
      aor: (vo ? w : open) + "р" + ay, naor: neg + "с" + [`п${Y}н`, `с${Y}ң`, "", `п${Y}з`, `с${Y}з`, ""][i],
      cond: w + "с" + A + own, gay: w + G + A + "й" + ay, gu: w + G + Y + ["м", "ң", "с" + Y, `м${Y}з`, `ң${Y}з`, "с" + Y][i]
    }[t];
  }
  function kzNoun(w, pl, ps, cs) {
    const b = back(w), Y = b ? "ы" : "і", A = b ? "а" : "е", E = b ? "" : "";
    if (pl) w += (VO.test(w) || /[рйу]$/.test(w) ? "л" : /[лмнңзж]$/.test(w) ? "д" : "т") + A + "р";
    if (ps) { const vo = VO.test(w); if (!vo) w = soft(w); w += [, vo ? "м" : Y + "м", vo ? "ң" : Y + "ң", vo ? "с" + Y : Y, (vo ? "" : Y) + "ң" + Y + "з"][ps]; }
    const vl = VL.test(w), vo = VO.test(w), nas = /[мнң]$/.test(w), p3 = ps === 3, p12 = ps === 1 || ps === 2;
    return w + [E, (vl ? "т" : vo || nas ? "н" : "д") + Y + "ң", p3 ? "н" + A : p12 ? A : (vl ? b ? "қ" : "к" : b ? "ғ" : "г") + A,
      p3 ? "н" : (vl ? "т" : vo ? "н" : "д") + Y, (p3 ? "нд" : vl ? "т" : "д") + A, (p3 || nas ? "н" : vl ? "т" : "д") + A + "н"][cs];
  }
  function conj(v, t, i) {
    const b = v.h === "b", r = v.r, V = (x, y) => b ? x : y, vow = /[аәеиоөұүы]$/.test(v.tr), kK = V("қ", "к");
    const d = v.v ? "ت" : "د", dc = v.v ? "т" : "д", y = r ? V("ұ", "ү") : V("ы", "и"), w = V("ы", "и");
    const pr = ["مين", "سين", "", "بيز", "سيز", "لار"], prT = ["мен", "сен", "", "биз", "сиз", "лар"];
    const lt = ["من", "سن", "دور", "ميز", "سيز", "دورلار"], ltT = ["мән", "сән", "дур", "миз", "сиз", "дурлар"];
    const P = (a, tr) => ({ parts: [[v.ar, v.tr], ...a.map((x, k) => [x, tr[k]])].filter(x => x[0]), kz: (i === 5 ? "олар " : "") + kzVerb(v.kz, t, i) });
    const link = vow ? "ى" : "ا", linkT = vow ? "й" : V("а", "ә");
    switch (t) {
      case "past": return P([d + [(b || r ? "وم" : "يم"), r ? "ونك" : "ينك", "ى", b ? "وق" : "وك", r ? "ونكيز" : "ينكيز", "يلار"][i]],
        [dc + [(b || r ? V("ұ", "ү") : "и") + "м", y + "ң", w, V("ұқ", "үк"), y + "ң" + y + "з", w + "лар"][i]]);
      case "npast": return P(["ما", ["ديم", "دينك", "دى", b ? "دوق" : "دوك", "دينكيز", "ديلار"][i]], [V("ма", "мә"), [`д${w}м`, `д${w}ң`, `д${w}`, V("дұқ", "дүк"), `д${w}ң${w}з`, `д${w}лар`][i]]);
      case "pres": return P([link, "دور", pr[i]], [linkT, "дур", prT[i]]);
      case "late": return P([link, lt[i]], [linkT, ltT[i]]);
      case "nlate": return P(["ماى", lt[i]], [V("май", "мәй"), ltT[i]]);
      case "aor": return P([vow ? "ر" : v.a, pr[i]], [(vow ? "" : v.a === "ور" ? V("ұ", "ү") : V("а", "ә")) + "р", prT[i]]);
      case "naor": return P(["ماس", pr[i]], [V("мас", "мәс"), prT[i]]);
      case "cond": return P(["سا", ["م", "نك", "", b ? "ق" : "ك", "نكيز", "لار"][i]], [V("са", "сә"), ["м", "ң", "", kK, "ңиз", "лар"][i]]);
      case "gay": return P([b ? "غاى" : "كاى", pr[i]], [V("ғай", v.v ? "кәй" : "гәй"), prT[i]]);
      case "gu": return P([b ? "غو" : "كو", ["م", "نك", "سى", "ميز", "نكيز", "سيلار"][i]], [(b ? "ғ" : v.v ? "к" : "г") + V("ұ", "ү"), ["м", "ң", "с" + w, `м${w}з`, `ң${w}з`, `с${w}лар`][i]]);
    }
  }
  /* ---------- Зат есім қозғалтқышы ---------- */
  const CASES = ["Атау", "Ілік", "Барыс", "Табыс", "Жатыс", "Шығыс"], OWN = ["тәуелдіксіз", "менің", "сенің", "оның", "сіздің"];
  function decl(n, pl, ps, cs) {
    const b = n.h === "b", w = b ? "ы" : "и", vow = pl ? false : /[аәеиоөұүы]$/.test(n.tr), rd = !pl && n.r;
    let st = [n.ar, n.tr];
    if (ps && !pl) st = n.ps || (/ق$/.test(n.ar) ? [n.ar.replace(/ق$/, "غ"), n.tr.replace(/қ$/, "ғ")] : [n.ar, n.tr.replace(/к$/, "г")]);
    const y = rd ? (b ? "ұ" : "ү") : w, o = rd ? "و" : "ي", p = [st];
    if (pl) p.push(["لار", "лар"]);
    if (ps) p.push([, [(vow ? "" : o) + "م", (vow ? "" : y) + "м"], [(vow ? "" : o) + "نك", (vow ? "" : y) + "ң"], vow ? ["سى", "с" + w] : ["ى", w], [(vow ? "" : o) + "نكيز", (vow ? "" : y) + "ң" + y + "з"]][ps]);
    if (cs) p.push([, ["نينك", `н${w}ң`], b ? ["غه", "ға"] : ["كا", "гә"], ["نى", "н" + w], ["ده", b ? "да" : "дә"], ["دين", "дин"]][cs]);
    return { parts: p, kz: (ps ? OWN[ps] + " " : "") + kzNoun(n.kz, pl, ps, cs) };
  }
  const form = c => join(c.parts.map(x => x[0]));
  const read = c => c.parts.map(x => x[1]).join("");

  /* ================= Сөйлем генераторы =================
     Сөйлем – бөліктер тізбегі. Әр бөлік: {p:[[жазылуы, оқылуы, ереже]], kk, ru?, role}.
     Ереже коды LESSON арқылы сабаққа сілтейді. */
  const LESSON = { gen: "septik", dat: "septik", acc: "septik", loc: "septik", abl: "septik", poss: "zat", pl: "zat", past: "otken", npast: "otken", pres: "osy", aor: "osy", naor: "osy", cond: "shart", gay: "shart", gu: "shart", ib: "kosemshe", gan: "kosemshe", mu: "bar", bar: "bar", emas: "bar", dur: "bar", pron: "esimdik", bilan: "esimdik" };
  const CASEKEY = ["", "gen", "dat", "acc", "loc", "abl"];
  const PRON = [["مين", "мен", "мен", "я"], ["سين", "сен", "сен", "ты"], ["اول", "ол", "ол", "он"], ["بيز", "биз", "біз", "мы"], ["سيز", "сиз", "сіз", "вы"], ["آلار", "алар", "олар", "они"]];
  const PGEN = [["مينينك", "миниң", "менің"], ["سينينك", "сениң", "сенің"], ["انينك", "аның", "оның"], null, ["سيزنينك", "сизниң", "сіздің"]];
  const LEX = { nouns: [], adjs: [], verbs: [], pron: {} };
  const rnd = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p;
  const kzB = kzVerb;
  // Соңғы ه келесі әріпке жалғанбайды
  const glue = ps => join(ps.map((x, i) => /ه$/.test(x[0]) && i < ps.length - 1 ? x[0] + "\u200c" : x[0]));
  const tokAr = t => glue(t.p), tokTr = t => t.p.map(x => x[1]).join("");
  const kzIb = w => w === "тап" ? "тауып" : /[аәеиоөұүыі]$/.test(w) ? w + "п" : soft(w) + (back(w) ? "ып" : "іп");
  const kzGan = w => w + (VL.test(w) ? (back(w) ? "қан" : "кен") : back(w) ? "ған" : "ген");
  /* --- Зат есім тіркесі --- */
  function np(n, o = {}) {
    const { cs = 0, ps = 0, pl = 0, adj, role = "" } = o, d = decl(n, pl, ps, cs), keys = [""];
    if (pl) keys.push("pl"); if (ps) keys.push("poss"); if (cs) keys.push(CASEKEY[cs]);
    const T = [];
    if (ps && o.pron) T.push({ p: [[...PGEN[ps === 4 ? 4 : ps - 1].slice(0, 2), "pron"]], kk: PGEN[ps === 4 ? 4 : ps - 1][2], role: "own" });
    if (adj) T.push({ p: [[adj.ar, adj.tr, ""]], kk: adj.kz, role: "adj", w: adj });
    T.push({ p: d.parts.map((x, i) => [x[0], x[1], keys[i]]), kk: kzNoun(n.kz, pl, ps, cs), role, w: n, m: { pl, ps, cs } });
    return T;
  }
  const gk = (n, pl) => pl ? "p" : n.f.g;
  const agr = (tbl, n, c, pl) => tbl[gk(n, pl)][c === 3 && n.f.an && (pl || n.f.g === "m") ? 1 : c];
  function ruNP(n, c, { ps = 0, pl = 0, adj, self } = {}) {
    const R = LEX.pron, own = !ps ? "" : self ? agr(R.svoy, n, c, pl) : ps === 1 ? agr(R.my, n, c, pl) : ps === 2 ? agr(R.your, n, c, pl) : ps === 3 ? "его" : ps === 4 ? agr(R.vash, n, c, pl) : "";
    return [own, adj && agr(adj.f, n, c, pl), n.f[pl ? "p" : "s"][c]].filter(Boolean).join(" ");
  }
  const PREP = { goal: { "в": ["в", 3], "на": ["на", 3], "к": ["к", 2] }, loc: { "в": ["в", 5], "на": ["на", 5], "к": ["у", 1] }, abl: { "в": ["из", 1], "на": ["с", 1], "к": ["от", 1] } };
  const vPrep = (p, w) => p === "в" && /^(дв|[вф][бвгджзклмнпрстфхцчшщ])/i.test(w) ? "во" : p === "с" && /^(с|з|ш|ж)[бвгджзклмнпрстфхцчшщ]/i.test(w) ? "со" : p === "к" && /^(мн|дв)/i.test(w) ? "ко" : p;
  function ruPlace(n, kind, o) { let [p, c] = PREP[kind][n.pl || "к"], s = ruNP(n, c, o); if (n.l2 && kind === "loc") s = s.replace(/\S+$/, n.l2); return vPrep(p, s) + " " + s; }
  /* --- Етістік --- */
  function vp(v, t, i, extra) { const c = conj(v, t, i); const T = { p: c.parts.map((x, k) => [x[0], x[1], k ? t : ""]), kk: kzVerb(v.kz, t, i), role: "verb", w: v, m: { t, i, mu: !!extra } }; if (extra) { T.p.push(["مو", "му", "mu"]); T.kk += " " + kzMu(T.kk); } return T; }
  const kzMu = w => (VL.test(w) ? (back(w) ? "па" : "пе") : /[зжмнң]$/.test(w) ? (back(w) ? "ба" : "бе") : back(w) ? "ма" : "ме");
  // subj: {g:'m|f|n', i:0..5}
  function ruV(v, t, s) {
    const P = v.pf || v.ipf, k = s.i > 2 ? 3 : { m: 0, f: 1, n: 2 }[s.g || "m"], bud = ["буду", "будешь", "будет", "будем", "будете", "будут"][s.i], fut = v.pf ? P.p[s.i] : bud + " " + v.ipf.i;
    return { past: P.t[k], npast: "не " + P.t[k], pres: v.ipf.p[s.i], aor: fut, naor: "не " + fut, cond: fut, gay: fut }[t];
  }
  const ibTok = v => { const vw = /[аәеиоөұүы]$/.test(v.tr), b = v.h === "b"; return { p: [[v.ar, v.tr, ""], [vw ? "ب" : v.r ? "وب" : "يب", (vw ? "" : v.r ? (b ? "ұ" : "ү") : b ? "ы" : "и") + "б", "ib"]], kk: kzIb(v.kz), role: "verb", w: v }; };
  const ganTok = v => { const b = v.h === "b"; return { p: [[v.ar, v.tr, ""], [b ? "غان" : "كان", b ? "ған" : v.v ? "кән" : "гән", "gan"]], kk: kzGan(v.kz), role: "verb", w: v }; };
  const lit = (ar, tr, kk, rule, role = "") => ({ p: [[ar, tr, rule]], kk, role });
  const fixed = (ar, tr, kk, rule) => ({ p: ar.map((x, i) => [x, tr[i], i ? rule : ""]), kk, role: "" });
  const pron = i => lit(PRON[i][0], PRON[i][1], PRON[i][2], "pron", "subj");

  /* --- Мағына үйлесімі --- */
  const SPEC = { sw: n => n.id === "n_қаз", in: n => n.pl === "в", wt: n => ["n_көл", "n_дарйа"].includes(n.id), op: n => ["n_ишик", "n_сандұқ"].includes(n.id), rd: n => ["n_ат", "n_ишәк"].includes(n.id) };
  const fits = (n, cls) => cls.some(c => SPEC[c] ? SPEC[c](n) : n.c === c);
  const LITTLE = ["n_қыз", "n_оғұл", "n_чақа"], HOT = ["n_чай", "n_сұ", "n_сүт"], KIN = ["n_ата", "n_ана"];
  const adjOk = (a, n) => a.ok.includes(n.c) && !(a.id === "a_кичик" && n.c === "p" && !LITTLE.includes(n.id)) && !(a.id === "a_иссық" && !HOT.includes(n.id)) && !(n.c === "p" && KIN.includes(n.id));
  const bare = n => !["l", "n", "w", "b"].includes(n.c) && !n.nops;

  /* Таңдау: focus берілсе, сөз сол мәтіннен алынады */
  function Ctx(o) {
    const F = o.focus && o.focus.size ? o.focus : null, used = new Set(); let hit = 0;
    const take = (list, must) => { let L = list.filter(x => !used.has(x.id)); if (F) { const M = L.filter(x => F.has(x.id)); if (M.length && (!hit || chance(.65))) { const x = rnd(M); hit++; used.add(x.id); return x; } } if (!L.length) return null; const x = rnd(L); used.add(x.id); return x; };
    return { noun: (cls, f = () => true) => take(LEX.nouns.filter(n => fits(n, cls) && f(n))), verb: f => take(LEX.verbs.filter(f)), adj: (n, p = .35) => { if (!chance(p)) return null; return take(LEX.adjs.filter(a => adjOk(a, n))); }, hits: () => hit, needs: !!F };
  }
  const PI = [1, 2, 3, 0, 4, 0]; // жақ → тәуелдік
  const sg = i => ({ i, g: "m" });
  const ruS = i => PRON[i][3];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* Ортақ: «кім» */
  function subject(c, v, allowPron = true) {
    if (allowPron && v.su.includes("p") && chance(.5)) { const i = rnd([0, 1, 2, 3, 4, 5]); return { T: [pron(i)], s: sg(i), ru: ruS(i) }; }
    const n = c.noun(v.su); if (!n) return null; const adj = c.adj(n, .25);
    return { T: np(n, { adj, role: "subj" }), s: { i: 2, g: n.f.g }, ru: ruNP(n, 0, { adj }), n };
  }
  /* Ортақ: етістіктің толықтауышы */
  function comp(c, v, s, simple) {
    const own = !simple && s.i !== undefined && PI[s.i] && s.i !== 2 && chance(.35), q = {};
    const mk = (n, cs, ruf, role) => { const ps = own && bare(n) || own && n.pl && ["n_бағ", "n_өй", "n_сала"].includes(n.id) ? PI[s.i] : 0, adj = c.adj(n, simple ? 0 : .3); q.T = np(n, { cs, ps, adj, role }); q.ru = ruf(n, { ps, adj, self: 1 }); q.n = n; q.ps = ps; q.adj = adj; return q; };
    const N = cls => c.noun(cls, n => !s.n || n.id !== s.n.id);
    let n;
    switch (v.fr) {
      case "0": return { T: [], ru: "" };
      case "G": return (n = N(v.ob)) && mk(n, 2, (n, o) => ruPlace(n, "goal", o), "goal");
      case "GA": { const a = chance(.4); return (n = N(v.ob)) && mk(n, a ? 5 : 2, (n, o) => ruPlace(n, a ? "abl" : "goal", o), "goal"); }
      case "A": return (n = N(v.ob)) && mk(n, 5, (n, o) => ruPlace(n, "abl", o), "goal");
      case "L": return (n = N(v.ob)) && mk(n, 4, (n, o) => v.id === "yuz" ? "в " + ruNP(n, 5, o) : ruPlace(n, "loc", o), "loc");
      case "O": return (n = N(v.ob)) && mk(n, 3, (n, o) => ruNP(n, 3, o), "obj");
      case "F": return (n = N(v.ob)) && mk(n, 5, (n, o) => "у " + ruNP(n, 1, o), "obj");
      case "R": case "K": return (n = N(v.ob)) && mk(n, 2, (n, o) => "на " + ruNP(n, 3, o), "obj");
      case "D": { const a = c.noun(["p"], n => !s.n || n.id !== s.n.id), b = c.noun(v.ob); if (!a || !b) return null; const adj = c.adj(b, .25); return { T: [...np(a, { cs: 2, role: "goal" }), ...np(b, { cs: 3, adj, role: "obj" })], ru: ruNP(a, 2) + " " + ruNP(b, 3, { adj }), n: b }; }
    }
  }
  const S = (T, ru, ex) => ({ T, ru: cap(ru), ...ex });
  const svo = (c, v, t, o = {}) => { const s = subject(c, v, !o.noPron); if (!s) return null; const q = comp(c, v, { ...s.s, n: s.n }, o.simple); if (!q) return null; return { s, q, T: [...s.T, ...q.T, vp(v, t, s.s.i, o.mu)], ru: [o.adv, s.ru, ...(v.fr === "D" || v.fr === "O" ? [ruV(v, t, s.s), q.ru] : [ruV(v, t, s.s), q.ru])].filter(Boolean).join(" ") }; };
  const anyV = () => true;

  /* Үлгілер: id, деңгей, атауы */
  const TPL = [
    { id: "have", lv: 1, kk: "Менде бар, менде жоқ", ru: "У меня есть, у меня нет", f(c) {
      const n = c.noun(["a", "t", "x", "c", "p"], n => bare(n) && !["n_ата", "n_ана"].includes(n.id) || n.c === "p"); if (!n) return; const ps = rnd([1, 2, 3, 4]), no = chance(.35), adj = n.c === "p" ? null : c.adj(n);
      return S([...np(n, { ps, adj, pron: 1, role: "subj" }), no ? lit("يوق", "йоқ", "жоқ", "bar") : lit("بار", "бар", "бар", "bar")], "у " + ["", "меня", "тебя", "него", "вас"][ps] + (no ? " нет " + ruNP(n, 1, { adj }) : " есть " + ruNP(n, 0, { adj }))); } },
    { id: "is", lv: 1, kk: "Бұл қандай?", ru: "Какой он?", f(c) {
      const n = c.noun(["p", "a", "t", "x", "c", "l", "f", "d"], n => LEX.adjs.some(a => adjOk(a, n))); if (!n) return; const a = c.adj(n, 1); if (!a) return; const m = rnd([0, 0, 1, 2]);
      const A = { p: [[a.ar, a.tr, ""]], kk: a.kz, role: "adj", w: a }, end = [lit("دور", "дұр", "", "dur"), lit("ايماس", "әмәс", "емес", "emas"), null][m];
      if (m === 2) { A.p.push(["مو", "му", "mu"]); A.kk += " " + kzMu(a.kz); }
      return S([lit("بو", "бу", "бұл", "pron"), ...np(n, { role: "subj" }), A, end].filter(Boolean), LEX.pron.this[n.f.g][0] + " " + ruNP(n, 0) + " " + (m === 1 ? "не " : "") + a.f[n.f.g][0], { q: m === 2 }); } },
    { id: "past", lv: 2, kk: "Кім не істеді", ru: "Кто что сделал", f(c) { const v = c.verb(anyV); if (!v) return; const adv = chance(.25), r = svo(c, v, "past", { simple: chance(.5), adv: adv ? "вчера" : "" }); return r && S(adv ? [lit("كيچه", "кичә", "кеше", ""), ...r.T] : r.T, r.ru); } },
    { id: "pres", lv: 2, kk: "Қазір не болып жатыр", ru: "Что происходит сейчас", f(c) { const v = c.verb(anyV); if (!v) return; const adv = chance(.25), r = svo(c, v, "pres", { simple: chance(.5), adv: adv ? "теперь" : "" }); return r && S(adv ? [lit("ايمدى", "имди", "енді", ""), ...r.T] : r.T, r.ru); } },
    { id: "neg", lv: 3, kk: "Істемеді, істемейді", ru: "Не сделал, не сделает", f(c) { const v = c.verb(anyV), t = rnd(["npast", "naor"]); const r = v && svo(c, v, t); return r && S(r.T, r.ru); } },
    { id: "ask", lv: 3, kk: "Сұрақ", ru: "Вопрос", f(c) { const v = c.verb(anyV), r = v && svo(c, v, rnd(["past", "aor"]), { mu: 1, simple: 1 }); return r && r.s.s.i !== 0 && S(r.T, r.ru, { q: 1 }); } },
    { id: "future", lv: 3, kk: "Істер, істегей", ru: "Сделает, пусть сделает", f(c) { const v = c.verb(anyV), w = chance(.4), r = v && svo(c, v, w ? "gay" : "aor", { noPron: w }); return r && S(r.T, (w ? "пусть " : "") + r.ru); } },
    { id: "with", lv: 4, kk: "Кіммен бірге", ru: "С кем вместе", f(c) {
      const v = c.verb(v => ["bar", "kel", "qayt", "ket", "oltur", "ishle"].includes(v.id)), i = rnd([0, 1, 4]), n = c.noun(["p"]), t = rnd(["past", "pres", "aor"]); if (!v || !n) return; const q = comp(c, v, { i }, true); if (!q) return; const ps = PI[i]; const k = kzNoun(n.kz, 0, ps, 0), ins = ruNP(n, 4, { ps, self: 1 });
      return S([pron(i), ...np(n, { ps, role: "with" }), lit("بيلان", "билан", "бірге", "bilan"), ...q.T, vp(v, t, i)].map(x => x.role === "with" ? { ...x, kk: k + (/[зж]$/.test(k) ? "бен" : VL.test(k) ? "пен" : "мен") } : x), [ruS(i), ruV(v, t, sg(i)), q.ru, vPrep("с", ins), ins].join(" ")); } },
    { id: "if", lv: 4, kk: "Егер … болса", ru: "Если …", f(c) {
      const [i, j] = rnd([[1, 0], [0, 1], [4, 3], [2, 0], [1, 3]]), a = c.verb(v => v.su.includes("p") && ["G", "GA", "O", "F", "A"].includes(v.fr)), b = c.verb(v => v.su.includes("p") && ["G", "GA", "O", "D", "A"].includes(v.fr)); if (!a || !b) return;
      const x = comp(c, a, { i }, true), y = comp(c, b, { i: j }, true); if (!x || !y) return; const no = chance(.25), t = no ? "naor" : "aor";
      return S([pron(i), ...x.T, vp(a, "cond", i), pron(j), ...y.T, vp(b, t, j)], `если ${ruS(i)} ${ruV(a, "cond", sg(i))} ${x.ru}, ${ruS(j)} ${ruV(b, t, sg(j))} ${y.ru}`, { cut: 2 + x.T.length }); } },
    { id: "chain", lv: 5, kk: "Алып, кетті", ru: "Взял и ушёл", f(c) {
      const a = c.verb(v => v.fr === "O" && v.pf && v.su.includes("p") && !["sev", "eshit"].includes(v.id)), b = c.verb(v => ["bar", "ket", "qayt", "kir", "chyq", "kul", "yiber"].includes(v.id)); if (!a || !b) return; const s = subject(c, { su: ["p"] }); if (!s) return; const x = comp(c, a, { ...s.s, n: s.n }), y = comp(c, b, { n: s.n }, true); if (!x || !y || x.n.c === "p") return;
      return S([...s.T, ...x.T, ibTok(a), ...y.T, vp(b, "past", s.s.i)], [s.ru, ruV(a, "past", s.s), x.ru, "и", ruV(b, "past", s.s), y.ru].filter(Boolean).join(" ")); } },
    { id: "which", lv: 5, kk: "Сен алған кітап", ru: "Книга, которую ты взял", f(c) {
      const v = c.verb(v => v.fr === "O" && v.su.includes("p")), i = rnd([0, 1, 3, 4]); if (!v) return; const n = c.noun(v.ob, n => LEX.adjs.some(a => adjOk(a, n))); if (!n) return; const a = c.adj(n, 1); if (!a) return; const no = chance(.25), k = gk(n), w = LEX.pron.kot[k][n.f.an && k === "m" ? 1 : 3];
      return S([pron(i), ganTok(v), ...np(n, { role: "subj" }), { p: [[a.ar, a.tr, ""]], kk: a.kz, role: "adj", w: a }, no ? lit("ايماس", "әмәс", "емес", "emas") : lit("دور", "дұр", "", "dur")], `${n.f.s[0]}, ${w} ${ruS(i)} ${ruV(v, "past", sg(i))}, ${no ? "не " : ""}${a.f[k][0]}`); } },
    { id: "want", lv: 5, kk: "Алғым келеді", ru: "Хочу взять", f(c) {
      const v = c.verb(v => v.su.includes("p") && v.fr !== "0"), i = rnd([0, 1, 4]); if (!v) return; const q = comp(c, v, { i }); if (!q) return; const own = PGEN[i === 4 ? 4 : i]; const g = conj(v, "gu", i);
      return S([lit(own[0], own[1], own[2], "pron", "subj"), ...q.T, { p: g.parts.map((x, k) => [x[0], x[1], k ? "gu" : ""]), kk: kzVerb(v.kz, "gu", i), role: "verb", w: v }, { p: [["كيل", "кил", ""], ["ا", "ә", "pres"], ["دور", "дур", "pres"]], kk: "келеді", role: "" }], `${ruS(i)} ${["хочу", "хочешь", "", "", "хотите"][i]} ${(v.pf || v.ipf).i} ${q.ru}`); } },
  ];
  /* o: {lv: жоғары деңгей, tpl, focus:Set(id)} */
  function sentence(o = {}) {
    const L = TPL.filter(t => o.tpl ? t.id === o.tpl : o.only ? t.lv === o.only : t.lv <= (o.lv || 5));
    for (let k = 0; k < 400; k++) {
      const t = rnd(L), c = Ctx(k > 300 ? {} : o), r = t.f(c);
      if (!r || c.needs && !c.hits()) continue;
      const T = r.T, ib = T.findIndex(x => x.p.some(y => y[2] === "ib")), end = r.q ? "?" : ".";
      T.forEach(x => { x.ar = tokAr(x); x.tr = tokTr(x); });
      const kk = T.map((x, i) => x.kk + (r.cut === i + 1 || ib === i ? "," : "")).filter(x => x).join(" ");
      return { tpl: t.id, lv: t.lv, T, ar: T.map(x => x.ar).join(" "), tr: T.map(x => x.tr).join(" ") + end, kk: cap(kk) + end, ru: r.ru + end, rules: [...new Set(T.flatMap(x => x.p.map(y => LESSON[y[2]])).filter(Boolean))], focused: !!c.hits() };
    }
    return null;
  }
  /* ================= Мәтін талдау ================= */
  const nz = s => norm(s.replace(/[\u064b-\u0652\u0670ـ]/g, "")).replace(/[ٱإ]/g, "ا").replace(/[ةۀ]/g, "ه").replace(/أ/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ى").replace(/ڭ/g, "نك").replace(/[ێے]/g, "ى");
  const SUF = [["نينك", "gen"], ["ننك", "gen"], ["غه", "dat"], ["غا", "dat"], ["قه", "dat"], ["قا", "dat"], ["كا", "dat"], ["كه", "dat"], ["نى", "acc"], ["ده", "loc"], ["دا", "loc"], ["دين", "abl"], ["دن", "abl"], ["لار", "pl"], ["لر", "pl"], ["ينكيز", "poss"], ["ونكيز", "poss"], ["ينك", "poss"], ["ونك", "poss"], ["يم", "poss"], ["وم", "poss"], ["سى", "poss"], ["ى", "poss"],
    ["دوم", "past"], ["ديم", "past"], ["توم", "past"], ["تيم", "past"], ["دينك", "past"], ["دى", "past"], ["تى", "past"], ["دوك", "past"], ["دوق", "past"], ["ديلار", "past"], ["ادور", "pres"], ["ادورمين", "pres"], ["ورمين", "aor"], ["ور", "aor"], ["ار", "aor"], ["ماس", "naor"], ["سا", "cond"], ["سه", "cond"], ["سام", "cond"], ["سانك", "cond"], ["غاى", "gay"], ["كاى", "gay"], ["يب", "ib"], ["وب", "ib"], ["ب", "ib"], ["غان", "gan"], ["كان", "gan"], ["قان", "gan"], ["ما", "npast"], ["ليق", "lyq"], ["ليغ", "lyq"], ["ليك", "lyq"], ["دور", "dur"], ["تور", "dur"], ["ماق", "inf"], ["ماك", "inf"], ["مو", "mu"], ["نه", "dat"], ["ىه", "dat"], ["نده", "loc"], ["ندن", "abl"], ["ندىن", "abl"], ["مق", "inf"], ["مك", "inf"], ["لق", "lyq"], ["لك", "lyq"], ["لى", "lyq"], ["ىور", "pres"], ["مش", "past"], ["در", "dur"]].sort((a, b) => b[0].length - a[0].length);
  const NOUNY = new Set(["gen", "dat", "acc", "loc", "abl", "pl", "poss", "lyq", "dur", "mu"]);
  const SMALL = [["و", "вә", "және", "и"], ["بو", "бу", "бұл", "это, этот"], ["اول", "ол", "ол", "он, тот"], ["شول", "шол", "сол", "тот"], ["مين", "мен", "мен", "я"], ["سين", "сен", "сен", "ты"], ["بيز", "биз", "біз", "мы"], ["سيز", "сиз", "сіз", "вы"], ["آلار", "алар", "олар", "они"], ["بيلان", "билан", "-мен, бірге", "с, вместе"], ["بيرلان", "бирлан", "-мен, бірге", "с, вместе"], ["برلان", "бирлан", "-мен, бірге", "с, вместе"], ["ايله", "илә", "-мен", "с"], ["اوچون", "үчүн", "үшін", "для, ради"], ["بار", "бар", "бар", "есть"], ["يوق", "йоқ", "жоқ", "нет"], ["ايماس", "әмәс", "емес", "не"], ["ايردى", "ирди", "еді", "был"], ["ايدى", "иди", "еді", "был"], ["ايكان", "икән", "екен", "оказывается"], ["كيم", "ким", "кім; … деп", "кто; что"], ["كه", "ки", "… деп", "что"], ["اما", "амма", "бірақ", "но"], ["هم", "һәм", "және, да", "и, тоже"], ["يا", "йа", "немесе", "или"], ["ديب", "диб", "деп", "говоря, что"], ["ديكان", "дигән", "деген", "по имени"], ["بر", "бир", "бір", "один"], ["بير", "бир", "бір", "один"], ["ايكى", "икки", "екі", "два"], ["اوچ", "үч", "үш", "три"], ["تورت", "төрт", "төрт", "четыре"], ["بش", "бәш", "бес", "пять"], ["يتى", "йетти", "жеті", "семь"], ["سكز", "сәккиз", "сегіз", "восемь"], ["توقوز", "тоқұз", "тоғыз", "девять"], ["اون", "он", "он", "десять"], ["يوز", "йүз", "жүз", "сто"], ["مينك", "миң", "мың", "тысяча"], ["سونك", "соң", "соң", "после"], ["منكا", "маңа", "маған", "мне"], ["سنكا", "саңа", "саған", "тебе"], ["انكا", "аңа", "оған", "ему"], ["انى", "аны", "оны", "его"], ["انينك", "аның", "оның", "его"], ["نى", "ни", "не?", "что?"], ["اوزى", "өзи", "өзі", "он сам"], ["يل", "йыл", "жыл", "год"], ["تاريخ", "тарих", "жыл, дата", "год, дата"], ["دام", "дам", "тор, тұзақ; дуал", "сеть, силок; стена"], ["دخى", "дахы", "тағы, да", "ещё, также"], ["كبى", "киби", "сияқты", "как, подобно"], ["دگل", "дәгил", "емес", "не"], ["دكل", "дәгил", "емес", "не"], ["وار", "уар", "бар", "есть"], ["صوكره", "соңра", "кейін", "потом"], ["صونكره", "соңра", "кейін", "потом"], ["هر", "һәр", "әр", "каждый"], ["ايچون", "ичүн", "үшін", "для"], ["دير", "дир", "дейді", "говорит"], ["ديرلر", "дирләр", "дейді (олар)", "говорят"], ["ديورلر", "дийүрләр", "дейді (олар)", "говорят"], ["ديو", "дийү", "деп", "говоря"], ["ديوب", "дийүб", "деп", "говоря"], ["ديمك", "димәк", "деген сөз", "значит"], ["ديمش", "димиш", "деген", "сказал"], ["ديدكده", "дидикдә", "дегенде", "когда сказал"], ["ايسه", "исә", "болса, ал", "если; же"], ["اولوب", "олұб", "болып", "будучи"], ["اولور", "олұр", "болады", "бывает, будет"], ["اولدى", "олды", "болды", "стал"], ["اولسه", "олса", "болса", "если будет"], ["ايدر", "идәр", "етеді", "делает"], ["ايدب", "идиб", "етіп", "сделав"], ["ايدوب", "идүб", "етіп", "сделав"], ["ايتمش", "итмиш", "еткен", "сделал"], ["نه", "нә", "не", "что"], ["اوچونچى", "үчүнчи", "үшінші", "третий"], ["ايكنچى", "икинчи", "екінші", "второй"], ["بونى", "бұны", "мұны", "это (вин.)"], ["بنم", "бәним", "менің", "мой"], ["سزى", "сизи", "сізді", "вас"], ["سزه", "сизә", "сізге", "вам"], ["منى", "мәни", "мені", "меня"], ["بز", "биз", "біз", "мы"], ["من", "мән", "мен", "я"], ["اى", "әй", "ей", "о, эй"], ["اگر", "әгәр", "егер", "если"]];
  // Қосымша жалғаулар мен жазылу нұсқалары: сөз негізгі жолмен табылмаса ғана қаралады
  const SUF2 = [["نك", "poss"], ["م", "poss"], ["ندا", "loc"], ["داغى", "loc"], ["نداغى", "loc"], ["داغي", "loc"], ["دان", "abl"], ["تين", "abl"], ["ندين", "abl"], ["ندان", "abl"], ["ن", "acc"], ["سون", "imp"], ["نكيز", "imp"], ["نكز", "imp"], ["ونكوز", "imp"], ["كيل", "imp"], ["غيل", "imp"], ["ندى", "past"], ["ميش", "past"], ["قاى", "gay"], ["ا", "ib"], ["غاندا", "gan"], ["كانلارى", "gan"], ["غانين", "gan"], ["سيز", "lyq"], ["ديك", "lyq"]];
  // PRI: «Жамиғ ат-тауарих» мәтіндерінде осы кітаптың өз жазылуы бірінші қаралады
  let PRI = 0; const setPri = v => { PRI = v | 0; };
  // Ескі татар жазуының жалғаулары: тек Ибн Баттута аудармасы (PRI 3) үшін. PRI 4 – Абай кітабы, қазақша
  const SUF3 = [["ورغه", "inf"], ["ارغه", "inf"], ["رغه", "inf"], ["رگه", "inf"], ["ارگه", "inf"], ["ورگه", "inf"], ["ور", "aor"], ["ر", "aor"], ["ماز", "naor"], ["مازگه", "naor"], ["مى", "npast"], ["مه", "npast"], ["غاچ", "ib"], ["قاچ", "ib"], ["كاچ", "ib"], ["ه", "pres"], ["ا", "pres"], ["ى", "pres"], ["ىدر", "pres"], ["و", "inf"], ["دق", "past"], ["دك", "past"], ["دم", "past"], ["غى", "loc"], ["كى", "loc"], ["مز", "poss"], ["ڭز", "poss"], ["م", "poss"], ["نم", "poss"], ["چى", "lyq"], ["سز", "lyq"], ["چه", "lyq"], ["غنه", "lyq"], ["قان", "gan"], ["اسى", "gu"]];
  let ALT = null; const setAlias = a => { ALT = a; IX = null; };
  let IX = null;
  function index() {
    if (IX) return IX; const m = new Map(), add = (k, v) => { k = nz(k).replace(/گ/g, "ك"); if (!k) return; const L = m.get(k); L ? L.push(v) : m.set(k, [v]); };
    LEX.nouns.forEach(n => { add(n.ar, { k: "n", w: n }); n.ps && add(n.ps[0], { k: "n", w: n }); });
    LEX.verbs.forEach(v => add(v.ar, { k: "v", w: v }));
    LEX.adjs.forEach(a => add(a.ar, { k: "a", w: a }));
    const D = window.CHAGATAI_DICT;
    D && D.rows.forEach(r => { const vb = /-\s*(\(|\/|$)/.test(r[1]); r[0].replace(/\([^)]*\)/g, "").split("/").forEach(a => { a = a.trim(); if (a && !/\s/.test(a)) add(a.replace(/-$/, ""), { k: "d", w: { id: "d_" + r[0], ar: a.replace(/-$/, ""), tr: r[1], kz: r[2], ru: r[4] || "", en: r[8] }, vb, o: r[6] }); }); });
    const al = new Map(); (ALT || []).forEach(([ar, tr, kz, ru, s]) => { const k = nz(ar.replace(/-$/, "")).replace(/گ/g, "ك"), v = { k: "d", w: { id: "al_" + ar, ar, tr, kz, ru, s: s || 1 }, vb: /-$/.test(tr) }; al.has(k) ? al.get(k).push(v) : al.set(k, [v]); });
    IX = { m, al, small: new Map(SMALL.map(s => [nz(s[0]).replace(/گ/g, "ك"), s])) }; return IX;
  }
  // Көне түркі сөздері (Қашқари) тек өз мәтіндерінде алға шығады, басқа жерде соңғы амал ретінде қаралады
  let OLD = 0; const setOld = v => { OLD = v ? 1 : 0; };
  const reindex = () => { IX = null; };
  function analyse(word, sub) {
    const X = index(), w = nz(word).replace(/گ/g, "ك"), S0 = X.small.get(w); if (!w) return null;
    const own = k => (X.al.get(k) || []).filter(v => v.w.s === PRI);
    if (PRI && own(w)[0]) { const z = own(w)[0].w; return { ar: word, stem: z.ar, tr: z.tr, kk: z.kz, ru: z.ru, id: null, w: z, suf: [], src: "dict" }; }
    if (S0) return { ar: word, stem: S0[0], tr: S0[1], kk: S0[2], ru: S0[3], suf: [], src: "small" };
    let best = null, M2 = 0;
    const alts = s => [s, /غ$/.test(s) ? s.slice(0, -1) + "ق" : null, /ا$/.test(s) ? s.slice(0, -1) + "ه" : null, /ه$/.test(s) ? s.slice(0, -1) + "ا" : null].filter(Boolean);
    const walk = (s, suf, d) => {
      for (const a of alts(s)) { const nouny = suf.length && suf.every(x => NOUNY.has(x[1])), verby = suf.length && !nouny; for (const e of (M2 === 2 ? own(a) : M2 ? [...(X.al.get(a) || []).filter(v => PRI || !/^[-(]/.test(v.w.tr)), ...(X.m.get(a) || [])] : X.m.get(a) || [])) { const vb = e.k === "v" || e.vb; if (verby && !vb || nouny && vb) continue; const sc = a.length * 3 + (e.k === "d" ? -2 : 2) - suf.length - (vb && !suf.length ? 4 : 0) + (e.o ? OLD ? 5 : -60 : 0); if (!best || sc > best.sc) best = { sc, e, suf }; } }
      if (d < 4) for (const [x, k] of M2 ? PRI === 3 ? SUFX3 : SUFX : SUF) { const y = nz(x); if (M2 && y.length < 2 && y !== "ى" && (!PRI || s.length < 4)) continue; if (s.length - y.length >= 2 && s.endsWith(y)) walk(s.slice(0, -y.length), [[x, k], ...suf], d + 1); }
    };
    if (PRI >= 2) { M2 = 2; walk(w, [], 0); M2 = 0; }
    if (!best) walk(w, [], 0);
    if (best && best.e.o && !OLD) best = null;
    if (!best) { const x = X.al.get(w); if (x && (PRI || !/^[-(]/.test(x[0].w.tr))) best = { e: x[0], suf: [] }; else { M2 = 1; walk(w, [], 0); } }
    if (!best && !sub && /^و/.test(w) && w.length > 3) { const q = analyse(word.replace(/^و/, ""), 1); if (q && q.src !== "none") return { ...q, ar: word, kk: "және + " + q.kk, ru: q.ru ? "и + " + q.ru : q.ru }; }
    if (!best) return { ar: word, src: "none", suf: [] };
    const { e, suf } = best; return { ar: word, stem: e.w.ar, tr: e.w.tr, kk: e.w.kz, ru: e.w.ru, id: e.k === "d" ? null : e.w.id, w: e.w, verb: e.k === "v" || e.vb, suf, src: e.k === "d" ? "dict" : "lex" };
  }
  /* ---------- Еркін іздеу: қолжазба емлесі ----------
     ط–ت, ص–س–ش, ض–ظ–ذ–ز, сөз басындағы ج–ی ауысады, дауысты әріп қалып қояды. Тек кітап беттерінде, сөз негізгі жолмен табылмаса ғана. */
  const MG = { "ط": "ت", "ص": "س", "ث": "س", "ش": "س", "ض": "ز", "ظ": "ز", "ذ": "ز", "ح": "ه", "خ": "ه", "ق": "ك", "غ": "ك", "گ": "ك", "ف": "ب", "پ": "ب", "چ": "س", "ع": "", "ء": "", "آ": "ا", "ژ": "ز", "ڤ": "و" };
  const mg = s => { let t = [...nz(s)].map(c => c in MG ? MG[c] : c).join("").replace(/(.)\1+/g, "$1"); return t.replace(/^ج/, "ى").replace(/^ا(?=[وى].)/, ""); }, sk1 = s => s[0] + s.slice(1).replace(/[اوىه]/g, "");
  const LS = Object.entries({ pl: "لار لر دار در تار نار", gen: "ننك نك دنك تنك نىنك دىنك تىنك نين", dat: "كه كا نه ىه نا ىا كارى", acc: "نى دى تى ن", loc: "ده دا ته تا نده ندا داكى دكى نداكى دهكى", abl: "دن دان تن تان ندن نان نن دىن تىن ندان", cmp: "راق راك لراق", lyq2: "چه غىچه قچه كىچه دىكى", poss: "لرك مزك ك م نك مز نكز س سى ى ىم وم ىنك ونك ومز ىمز ونكز ىنكز لرى لارى", lyq: "لى لىك لك لوك وك سز سىز داى دىك دكى نىكى هوى جى چى چىلىك", ins: "مىنان منان نان مىن من بىنان بىلان لان مىلان",
    ib2: "غونچه قونچه كونچه كاچه غاچه كاج غاج كوسىدور غوسىدور مغله مكله مقله مكىن مقده مكده نجه ونجه ىنجه ىنچه دكده دقده دكلرنده دقلرنده دكلرندن دكجه دقجه دكدن دقدن دكدنصكره دقدنصكره ملرىله مالرىله", past: "ده دى ته تى دىم دم دوم تم تىم توم دىنك دنك دونك دوك دك تك توك تىك دىكز دونكز دىلار دىلر تىلار ودى ىدى", ib: "ب ىب وب اى ى ا ه ىا كالى كلى كاچ كىچ", gan: "كان كن كانىن كاننك كاندا كاندان كاچدان كاندىن", aor: "ار ر ور ىر ارمىن ارمن ارسن ارسىن ارمز رمىن رمن رسن ورمىن ورمن", naor: "ماس مس مز ماز ماسمىن ماىمن مامن", npast: "باسام باسا باسه بادىم بادى باى باكان باس باسىن بان به با ماسام ماسا ما مه مادى مادم مادىم مادىنك مادوك ماى مى مىدى مادىلار", pres: "ادى ىدى ادور ىدور ادر ىدر امن ىمن اسن ىسن ادىلار ىدىلار ىور وده ودا ماكدا", cond: "سا سه سام سم سانك سنك ساك سك سالار سانكز سنكز", gay: "كاى كىل كل كن كىن كىز اىك ىىك سون سن سىن نكز نكىز ونكز لىك", inf: "ماك مك و ماكه ماككا ماكا كه ومىز وكه وى وم ونك كوچى وچى", lar2: "لان لن دىر در ىل ل ىن ن دور تىر كىز كز" }).flatMap(([k, v]) => v.split(" ").map(x => [mg(x), k === "ins" ? "ins" : k === "lar2" || k === "cmp" ? "deriv" : k === "lyq2" ? "lyq" : k === "ib2" ? "ib" : k])).filter(x => x[0]).sort((a, b) => b[0].length - a[0].length);
  const LN = new Set(["pl", "gen", "dat", "acc", "loc", "abl", "poss", "lyq", "ins"]), LB = new Set(["poss", "pl", "dat", "loc", "abl", "acc", "gen", "lyq", "ins"]);
  let LX = null, LXo = null;
  // дыбыстас әріптердің алмасу құны: жақын жұп арзан, алыс жұп қымбат
  const mr = s => { const o = []; for (const c of nz(s)) { const m = c in MG ? MG[c] : c; if (!m || o.length && o[o.length - 1][0] === m) continue; o.push([m, c]); } if (o[0] && o[0][1] === "ج") o[0][0] = "ى"; if (o.length > 2 && o[0][0] === "ا" && /[وى]/.test(o[1][0])) o.shift(); return o.filter((x, i) => !i || !/[اوىه]/.test(x[0]) || x[1] === "ح" || x[1] === "خ"); };
  const sub1 = (x, y) => x === y ? 0 : ["طت", "قغ", "صس", "ضز", "ظز", "ضظ", "ضذ", "ظذ", "ذز", "اآ", "گك", "جى", "حه"].some(z => z.includes(x) && z.includes(y)) ? .3 : ["سش", "صش", "چش", "چج", "بپ", "حخ", "خه", "غك", "سث"].some(z => z.includes(x) && z.includes(y)) ? 1 : 2.5;
  const cost = (x, y) => { const p = mr(x), q = mr(y); if (p.length !== q.length) return 2; let c = 0; p.forEach((v, i) => c += sub1(v[1], q[i][1])); return c + Math.abs((nz(x).match(/ع/g) || []).length - (nz(y).match(/ع/g) || []).length); };
  const subq = (x, y) => { let i = 0; for (const c of y) if (c === x[i]) i++; return i === x.length; };
  function loose(word) {
    const X = index(); if (LXo !== X) { LXo = X; LX = new Map(); for (const M of [X.al, X.m]) for (const L of M.values()) for (const e of L) { if (e.o && !OLD || !e.w.ar || /\s/.test(e.w.ar) || /^[-(]/.test(e.w.tr || "") || e.w.s === 1 && PRI !== 1) continue; const f = mg(e.w.ar.replace(/-$/, "")); if (f.length < 2) continue; const k = sk1(f); const o = LX.get(k); o ? o.push([f, e]) : LX.set(k, [[f, e]]); } X.small.forEach((s, k0) => { const f = mg(k0); if (f.length < 3) return; const k = sk1(f), v = [f, { k: "s", w: { ar: s[0], tr: s[1], kz: s[2], ru: s[3], id: null } }], o = LX.get(k); o ? o.push(v) : LX.set(k, [v]); }); }
    const w0 = nz(word), w = mg(word); if (w.length < 3) return null; let best = null;
    const x1 = sf => sf.some(x => x[0].length < 2 && !/^[مبن]$/.test(x[0])), cutRaw = (r, n) => { let i = 0, k = 0, pv = ""; for (; i < r.length; i++) { const c = r[i], m = c in MG ? MG[c] : c; if (m && m !== pv) { if (k === n) break; k++; pv = m; } } return i; };
    const walk = (s, suf, cut) => {
      const k = sk1(s), C = LX.get(k); if (C && s.length > 1) { const nouny = suf.length && suf.every(x => LN.has(x[1])), verby = suf.length && !nouny; for (const [f, e] of C) { const d = Math.abs(f.length - s.length); if (d > (k.length < 3 ? 1 : 2) || !(f.length > s.length ? subq(s, f) : subq(f, s))) continue; const vb = e.k === "v" || e.vb; if (verby && !vb && !suf.some(x => x[1] === "lyq") || nouny && vb && !suf.some(x => x[1] === "lyq")) continue; if (k.length < 2 && (d || s.length < 2 || suf.length > 1)) continue;
        if (x1(suf) && k.length < 3) continue; const co = d + cost(e.w.ar.replace(/-$/, ""), w0.slice(0, cutRaw(w0, s.length))) + (/^[اوى]/.test(f) && f[0] !== s[0] ? 2 : 0), lim = k.length < 2 ? 0 : k.length < 3 ? 1.3 : k.length < 4 ? 1.7 : 2.3; if (co > lim) continue;
        const sc = k.length * 4 - co * 1.6 - suf.length * 1.2 + (e.w.s && e.w.s === PRI ? 1.5 : 0) + (e.k === "n" || e.k === "v" || e.k === "s" ? .5 : 0); if (!best || sc > best.sc) best = { e, suf, sc, at: s.length, d }; } }
      if (suf.length < 4) for (const [x, kd] of LS) { if (s.length - x.length < 2 || !s.endsWith(x) || x.length < 2 && suf.length > 1) continue; if (suf.length && !LB.has(suf[0][1]) && LN.has(kd)) continue; walk(s.slice(0, -x.length), [[x, kd], ...suf], cut + x.length); }
    };
    walk(w, [], 0); if (!best || best.sc < 5) return null; const { e, suf } = best;
    return { ar: word, stem: e.w.ar, tr: e.w.tr, kk: e.w.kz, ru: e.w.ru, id: null, w: e.w, verb: e.k === "v" || e.vb, suf: suf.filter(x => x[1] !== "deriv" && x[1] !== "ins"), src: "dict", loose: 1 };
  }
  /* ---------- Орысша септеу (пайдаланушы қосқан сөз үшін) ---------- */
  function ruDecl(w, g, an) {
    const e = w.slice(-1), s = w.slice(0, -1), hush = /[гкхжшчщ]$/, I = b => hush.test(b) ? "и" : "ы"; let a;
    if (e === "а") a = [w, s + I(s), s + "е", s + "у", s + (/[жшчщц]$/.test(s) ? "ей" : "ой"), s + "е"];
    else if (e === "я") a = /и$/.test(s) ? [w, s + "и", s + "и", s + "ю", s + "ей", s + "и"] : [w, s + "и", s + "е", s + "ю", s + "ей", s + "е"];
    else if (e === "о") a = [w, s + "а", s + "у", w, s + "ом", s + "е"]; else if (e === "е") a = /и$/.test(s) ? [w, s + "я", s + "ю", w, s + "ем", s + "и"] : /[жшчщц]$/.test(s) ? [w, s + "а", s + "у", w, s + "ем", s + "е"] : [w, s + "я", s + "ю", w, s + "ем", s + "е"];
    else if (e === "ь") a = g === "f" ? [w, s + "и", s + "и", w, w + "ю", s + "и"] : [w, s + "я", s + "ю", an ? s + "я" : w, s + "ем", s + "е"];
    else if (e === "й") a = [w, s + "я", s + "ю", an ? s + "я" : w, s + "ем", s + (/и$/.test(s) ? "и" : "е")];
    else if (/[уиыэю]$/.test(w)) a = Array(6).fill(w); else a = [w, w + "а", w + "у", an ? w + "а" : w, w + (/[жшчщц]$/.test(w) ? "ем" : "ом"), w + "е"];
    return { s: a, p: a, g, an: an ? 1 : 0 };
  }
  const ruGender = w => /[ая]$/.test(w) ? "f" : /[ое]$/.test(w) ? "n" : "m";
  function makeNoun(o) { // {ar,tr,kz,ru,c,g,pl,forms}
    const tr = o.tr.toLowerCase(), vs = [...tr].filter(c => "аәеиоөұүыу".includes(c)), last = vs.pop() || "а", an = "pab".includes(o.c), g = o.g || ruGender(o.ru), f = ruDecl(o.ru, g, an);
    if (o.forms && o.forms.length === 6) f.s = f.p = o.forms;
    const n = { id: "u_" + tr, ar: o.ar, tr, kz: o.kz, ru: o.ru, c: o.c, h: "әеиөү".includes(last) ? "f" : "b", f, user: 1 }; if ("оөұүу".includes(last) && !/[аәеиоөұүыу]$/.test(tr)) n.r = 1; if (o.c === "l") n.pl = o.pl || "в"; return n;
  }
  const SUFX = [...SUF, ...SUF2].sort((a, b) => b[0].length - a[0].length); const SUFX3 = [...SUF, ...SUF2, ...SUF3].sort((a, b) => b[0].length - a[0].length);
  function setLexicon(d, extra = []) { LEX.nouns = d.nouns.concat(extra.filter(x => !d.nouns.some(n => nz(n.ar) === nz(x.ar) && n.kz === x.kz))); LEX.adjs = d.adjs; LEX.verbs = d.verbs; LEX.pron = d.pron; reindex(); }
  return { PERS, TENSES, CASES, OWN, conj, decl, kzVerb, kzNoun, form, read, join, norm, nz, hasAr, LESSON, TPL, LEX, sentence, analyse, loose, index, reindex, setOld, setPri, setAlias, makeNoun, ruDecl, ruGender, setLexicon, SUF, back, ruV, ruNP, ruPlace };
})();
