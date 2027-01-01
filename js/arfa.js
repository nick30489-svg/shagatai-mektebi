/* Араб және парсы тілдері: аударма іздеу, генератор мен формалардың арабша, парсыша сөйлемдері.
   Аудармалар content/ar.js, content/fa.js ішінде. Аударылмаған жолдар ағылшынша шығады, сондықтан ағылшын файлдары да жүктеледі. */
(() => {
  const FB = "\u2060", Z = "\u200c"; // FB – аударылмаған жолдың белгісі
  const key = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const get = (m, s) => { const k = key(s); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : undefined; };
  /* ---------- Кирилл → латын (түрікше нұсқадағы ортақ түркі әліпбиі) ---------- */
  const M = { а: "a", ә: "ä", б: "b", в: "v", г: "g", ғ: "ğ", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", і: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", ң: "ñ", о: "o", ө: "ö", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "ü", ф: "f", х: "x", һ: "h", ц: "ts", ч: "ç", ш: "ş", щ: "ş", ъ: "", ы: "ı", ь: "", э: "e", ю: "yu", я: "ya", ҙ: "dh", ў: "o", ҳ: "h" };
  const lat = s => s.replace(/(^|[^а-яёәіңғүұқөһҙ])([ХІVI]*[ХІ][ХІVI]*)(?![а-яёәіңғүұқөһҙ])/g, (m, a, b) => b.length < 2 ? m : a + b.replace(/Х/g, "X").replace(/І/g, "I")).replace(/([аәеоөыіэ])у/gi, (m, a) => a + (m[1] === "У" ? "V" : "v")).replace(/[а-яёәіңғүұқөһҙўҳ]/gi, (c, i, z) => { const l = c.toLowerCase(), r = M[l] ?? c; return c === l ? r : r.length > 1 && /[А-ЯЁӘІҢҒҮҰҚӨҺ]/.test(z[i + 1] || "") ? r.toLocaleUpperCase("tr") : r.charAt(0).toLocaleUpperCase("tr") + r.slice(1); });
  const fold = s => lat(String(s)).toLowerCase().replace(/ı/g, "i").replace(/[ʻʼ'‘’`]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const CY = /[а-яёәіңғүұқөһҙ]/i, SKIP = "textarea,script,style,[data-nt]", AT = ["placeholder", "aria-label", "title", "alt"];
  const first = s => s.split(FB).join("").replace(/\s*\([^)]*\)/g, "").split(/[;,،؛]/)[0].trim();
  const PK = ["мен", "сен", "ол", "біз", "сіз", "олар"], OK = ["", "менің", "сенің", "оның", "сіздің"];
  const rule = (x, k) => x.p.some(y => y[2] === k);

  /* ========== Арабша ========== */
  const AR = (D, t) => {
    const noun = n => first(t(n.kz, n.ru)), plur = n => { const p = get(D.n, n.kz + "|" + n.ru); return p ? p.split(";")[1] : noun(n); };
    const SECOND = new Set("دكان دكاكين جيش جيوش قرية قرى حمام صنوبر حور ملاحم أخت أخوات طريق طرق أرض أراضٍ أزهار شعر السهب بلبان ثوب ثياب خيل سهم سهام كميز عيران شاي ذهب جليد مرجان لبّاد طحين قصب قش قطن صفصاف حمّص نحاس غبار حرير ديباج نمل صقيع طيران جدري".split(" "));
    const FEM = new Set("أم بنت شمس عين يد روح بئر فرس كأس كبد أذن موسيقى عصا طريق".split(" "));
    const fem = w => { const a = w.split(" ")[0]; return /[ةى]$/.test(a) && !/^(مربّى)$/.test(a) || FEM.has(a); };
    const idafa = w => { const p = w.split(" "); return p.length > 1 && SECOND.has(p[p.length - 1]); }, prep = w => / في /.test(w);
    const al = w => /^ال/.test(w) ? w : "ال" + w, yy = w => w.replace(/(.)ٍ$/, "$1ي").replace(/ّي$/, "ّي");
    const BRK = /^(عيون|حصون|ديون|قرون|بطون|متون|فنون)$/;
    // c: 0 атау, 1 табыс, 2 ілік/көсем сөзден кейін
    const sound = (w, c) => c && /ون$/.test(w) && !BRK.test(w) ? w.slice(0, -2) + "ين" : w;
    function suf(w, ps, c) {
      const S = ["", "ي", "ك", "ه", "كم"][ps]; w = yy(w);
      if (/^(أب|أخ)$/.test(w)) return ps === 1 ? w + "ي" : w + ["و", "ا", "ي"][c] + S;
      if (/ون$/.test(w) && !BRK.test(w)) { w = w.slice(0, -2); return ps === 1 ? w + "يّ" : w + (c ? "ي" : "و") + S; }
      if (/ة$/.test(w)) return w.slice(0, -1) + "ت" + S; if (/ى$/.test(w)) return w.slice(0, -1) + "ا" + S;
      if (/اء$/.test(w) && ps) return ps === 1 ? w.slice(0, -1) + "ئي" : w.slice(0, -1) + ["ؤ", "ء", "ئ"][c] + S;
      if (/[^ا]ي$/.test(w) && ps === 1) return w + "ّ"; return w + S;
    }
    // Белгілі не тәуелді зат есім тіркесі
    function np(w, ps, c, adj, pl) {
      if (!ps || w.includes(" ")) w = sound(w, c); const a = adj ? " " + al(adjf(adj, fem(w) || pl)) : "";
      if (prep(w)) return (ps ? w + " " + ["", "لي", "لك", "له", "لكم"][ps] : al(w)) + a;
      const p = w.split(" ");
      if (p.length > 1 && !idafa(w)) return (ps ? suf(p[0], ps, c) : al(yy(p[0]))) + " " + p.slice(1).map(al).join(" ") + a;
      if (p.length > 1) { const l = p.pop(); return sound(p.join(" "), c).replace(/(ون|ين)$/, m => p.length === 1 && !BRK.test(p[0]) && m === "ين" && /صيّاد|منشد/.test(p[0]) ? "ي" : m) + " " + (ps ? suf(l, ps, 2) : al(yy(l))) + a; }
      return (ps ? suf(w, ps, c) : al(yy(w))) + a;
    }
    const AF = { أبيض: "بيضاء", أسود: "سوداء", أحمر: "حمراء" }, adjf = (a, f) => f ? AF[a] || a + "ة" : a;
    const withP = (p, s) => p === "ل" ? s.startsWith("ال") ? "لل" + s.slice(2) : "ل" + s : p + " " + s;
    /* Етістік: «өткен, осы шақ, дауыссыз алдындағы өткен түбір, көмекші сөз» */
    const V = v => { const r = get(D.v, v.kz + "|" + v.ru); const [a, b, c, p] = (r || first(t(v.kz, v.ru)) + " ").split(" "); return { a, b: b || a, c: c || a, p: p || "" }; };
    const past = (v, i) => i === 2 ? v.a : i === 5 ? v.a.replace(/[ىا]$/, "") + "وا" : v.c.replace(/ت$/, i === 3 ? "ت" : "تّ").replace(/نن$/, "نّ") + (/ت$/.test(v.c) && i !== 3 ? ["ُ", "َ", , , "م"][i] : ["تُ", "تَ", , "نا", "تم"][i]);
    const pastF = v => v.a.replace(/[ىا]$/, "") + "ت";
    const pres = (v, i, s) => { const r = v.b.slice(1), e = x => x.replace(/[يىو]$/, "") + (s ? "وا" : "ون"); return i === 0 ? /^أ/.test(r) ? "آ" + r.slice(1) : "أ" + r : i === 1 ? "ت" + r : i === 2 ? v.b : i === 3 ? "ن" + r : i === 4 ? "ت" + e(r) : e(v.b); };
    const AUX = ["أريد", "تريد", "يريد", "نريد", "تريدون", "يريدون"];
    const vf = (v, tn, i, f) => { const P = (s) => i === 2 && f ? "ت" + v.b.slice(1) : pres(v, i, s);
      switch (tn) { case "past": return i === 2 && f ? pastF(v) : past(v, i); case "npast": return "ما " + (i === 2 && f ? pastF(v) : past(v, i)); case "pres": case "late": return P(); case "nlate": return "لا " + P(); case "aor": return "س" + P(); case "naor": return "لن " + P(1); case "gay": return "ل" + P(1); case "cond": return past(v, i); case "gu": return (i === 2 && f ? "تريد" : AUX[i]) + " أن " + P(1); } return v.a; };
    const conj = (v, tn, i) => (tn === "cond" ? "إذا " : "") + vf(V(v), tn, i);
    const decl = (n, pl, ps, cs) => { const w = pl ? plur(n) : noun(n), c = cs === 0 ? 0 : cs === 3 ? 1 : 2; if (!cs && !ps) return w; const d = np(w, ps, c, 0, pl); return cs === 0 ? d : cs === 1 ? withP("ل", d) : cs === 2 ? "إلى " + d : cs === 3 ? d + " (مفعول به)" : cs === 4 ? "في " + d : "من " + d; };
    function sent(s, G) {
      const N = G.filter(g => g.k === "np"), has = w => G.some(g => g.k === "x" && g.w === w), no = has("жоқ") || has("емес"), q = s.T.some(x => rule(x, "mu")), end = q ? "؟" : ".";
      const NP = (g, c) => np(g.m.pl ? plur(g.n) : noun(g.n), g.m.ps, c, g.a, g.m.pl), f1 = g => fem(noun(g.n)) || !!g.m.pl;
      const obj = (x, L) => { if (!L.length) return ""; const v = x.v, l = V(v), g = L[L.length - 1]; if (v.fr === "D") return " " + NP(g, 1) + " " + withP(v.id === "yiber" ? "إلى" : "ل", NP(L[0], 2)); const p = v.fr === "GA" && g.m.cs === 5 ? "من" : l.p; return " " + (p ? p + " " + NP(g, 2) : NP(g, 1)); };
      const Vb = G.filter(g => ["v", "ib", "gan", "gu"].includes(g.k)), subj = G.find(g => g.k === "pr") || N.find(g => g.r === "subj"), si = subj?.k === "pr" ? subj.i : 2, sf = subj?.k === "np" && f1(subj), sn = subj?.k === "np" ? " " + NP(subj, 0) : "", O = N.filter(g => g !== subj && g.r !== "with"); let r;
      if (s.tpl === "have") { const g = N[0], w = noun(g.n); r = (no ? "ليس " : "") + ["", "عندي", "عندك", "عنده", "عندكم"][g.m.ps] + " " + w + (g.a ? " " + adjf(g.a, fem(w)) : ""); }
      else if (s.tpl === "is") { const g = N[0], a = G.find(x => x.k === "adj").w, f = f1(g), A = adjf(a, f); r = (q ? "هل " : "") + (f ? "هذه " : "هذا ") + NP(g, 0) + " " + (no ? f ? "ليست " + A : "ليس " + (AF[a] ? a : A + "ًا") : A); }
      else if (s.tpl === "which") { const g = N[0], a = G.find(x => x.k === "adj").w, f = f1(g), l = V(Vb[0].v), P = f ? "ها" : "ه", b = subj?.k === "np" && sf ? pastF(l) : past(l, si), b2 = b.replace(/أى$/, "آ").replace(/ى$/, "ا").replace(/وا$/, "و").replace(/تم$/, "تمو").replace(/[َُ]$/, ""); r = NP(g, 0) + (f ? " التي " : " الذي ") + (l.p ? b + " " + ({ إلى: "إلي", من: "من", في: "في" }[l.p]) + P : b2 + P) + sn + " " + (no ? f ? "ليست " + adjf(a, 1) : "ليس " + (AF[a] ? a : a + "ًا") : adjf(a, f)); }
      else if (s.tpl === "want") r = vf(V(Vb[0].v), "gu", si, sf) + sn + obj(Vb[0], O);
      else if (s.tpl === "chain") { const c = G.findIndex(g => g.k === "ib"), a = O.filter(g => G.indexOf(g) < c), b = O.filter(g => G.indexOf(g) > c); r = vf(V(Vb[0].v), "past", si, sf) + sn + obj(Vb[0], a) + " و" + vf(V(Vb[1].v), "past", si, sf) + obj(Vb[1], b); }
      else if (s.tpl === "if") { const p = G.filter(g => g.k === "pr"), c = G.indexOf(Vb[0]), a = N.filter(g => G.indexOf(g) < c), b = N.filter(g => G.indexOf(g) > c), tn = Vb[1].m.t, m = vf(V(Vb[1].v), tn, p[1].i); r = "إذا " + past(V(Vb[0].v), p[0].i) + obj(Vb[0], a) + "، " + (/^(aor|naor)$/.test(tn) ? "ف" : "") + m + obj(Vb[1], b); }
      else { const w = N.find(g => g.r === "with"), tn = Vb[0].m.t; r = (q ? "هل " : "") + vf(V(Vb[0].v), tn, si, sf) + sn + obj(Vb[0], O) + (w ? " مع " + NP(w, 2) : "") + (has("кеше") ? " أمس" : has("енді") ? " الآن" : ""); }
      return r + end;
    }
    const TK = { мен: "أنا", сен: "أنت", ол: "هو، هي", біз: "نحن", сіз: "أنتم (تأدبًا)", олар: "هم", менің: "لي", сенің: "لك", оның: "له، لها", сіздің: "لكم (تأدبًا)", бар: "يوجد", жоқ: "لا يوجد", емес: "ليس", бұл: "هذا", бірге: "مع، معًا", кеше: "أمس", енді: "الآن", келеді: "يأتي (هنا: يرغب)" };
    return { noun, conj, decl, sent, TK, base: v => V(v).a, note: "لم تُترجم أجزاء من هذا القسم إلى العربية بعد، فعُرضت هنا بالإنجليزية.",
      leg: ["كيف تُقرأ الحروف اللاتينية", "تُكتب القراءة بحروف لاتينية لأن الخط العربي لا يُظهر كل حركات التركية. وهذه الحروف الخاصة:", [["ç", "چ، «تش» كما في «تشاد»"], ["ş", "ش"], ["ğ", "غ"], ["q", "ق"], ["x", "خ"], ["j", "ج الشامية، كما في «journal»"], ["ñ", "نون أنفية «نگ»، صوت واحد"], ["ä", "فتحة ممالة نحو الكسرة"], ["ö", "ضمة مع تقديم اللسان، بين o وe"], ["ü", "ضمة مع تقديم اللسان، بين u وi"], ["ı", "كسرة مفخّمة من وسط الفم"], ["dh", "ذ، في أقدم الكلمات"]]] };
  };

  /* ========== Парсыша ========== */
  const FA = (D, t) => {
    const noun = n => first(t(n.kz, n.ru)), SIL = w => /ه$/.test(w) && !/(ا|و)ه$|(^|\s)(گره|زره|مه|ته)$/.test(w), VOW = w => /ا$/.test(w) || /[^ا]و$/.test(w) && !/(گاو|جلو|پرتو)$/.test(w);
    const plur = w => w + (/[اآدذرزژو]$/.test(w) ? "" : Z) + "ها";
    const suf = (w, ps) => !ps ? w : ps === 4 ? w + (SIL(w) || /ی$/.test(w) ? Z + "تان" : VOW(w) ? "یتان" : "تان") : w + (SIL(w) || /ی$/.test(w) ? Z + "ا" : VOW(w) ? "ی" : "") + ["", "م", "ت", "ش"][ps];
    const ez = w => SIL(w) ? w + "ٔ" : VOW(w) ? w + "ی" : w; // изафет
    const np = (w, pl, ps, adj) => { const x = pl ? plur(w) : w; return adj ? ez(x) + " " + suf(adj, ps) : suf(x, ps); };
    const V = v => { const r = get(D.v, v.kz + "|" + v.ru), [a, b] = (r || first(t(v.kz, v.ru)) + " ").split(" "), cut = x => { const m = x.match(/^(.*[_~])?(.*)$/), p = m[1] || ""; return [p.replace(/~$/, "").replace(/_/g, " ").trim(), m[2]]; }; const [p, inf] = cut(a), [, st] = cut(b || a); return { p, s: p && !/~/.test(a) ? " " : "", at: /~/.test(a), past: inf.replace(/ن$/, ""), st }; };
    const neg = s => /^آ/.test(s) ? "نیا" + s.slice(1) : /^ا/.test(s) ? "نی" + s.slice(1) : "ن" + s, bi = s => /^آ/.test(s) ? "بیا" + s.slice(1) : /^ا/.test(s) ? "بی" + s.slice(1) : "ب" + s;
    const PE = ["م", "ی", "", "یم", "ید", "ند"], NE = ["م", "ی", "د", "یم", "ید", "ند"];
    const vf = (v, tn, i) => { const H = v.p + v.s, dar = v.p === "دوست" && v.st === "دار", mi = (dar ? "" : "می" + Z) + v.st + NE[i], sub = H + (v.p ? v.st : bi(v.st)) + NE[i], fut = ["خواهم", "خواهی", "خواهد", "خواهیم", "خواهید", "خواهند"][i];
      switch (tn) { case "past": return H + v.past + PE[i]; case "npast": return H + neg(v.past) + PE[i]; case "pres": case "late": return H + mi; case "nlate": return H + "ن" + mi; case "aor": return H + (v.at ? " " : "") + fut + " " + v.past; case "naor": return H + (v.at ? " " : "") + "ن" + fut + " " + v.past; case "cond": case "gay": return sub; case "gu": return ["می‌خواهم", "می‌خواهی", "می‌خواهد", "می‌خواهیم", "می‌خواهید", "می‌خواهند"][i] + " " + sub; } return H + v.past + "ن"; };
    const conj = (v, tn, i) => (tn === "cond" ? "اگر " : tn === "gay" ? "باشد که " : "") + vf(V(v), tn, i);
    const wrap = (x, cs) => cs === 1 ? "مالِ " + x : cs === 2 ? "به " + x : cs === 3 ? x + " را" : cs === 4 ? "در " + x : cs === 5 ? "از " + x : x;
    const decl = (n, pl, ps, cs) => wrap(np(noun(n), pl, ps), cs);
    const P = ["من", "تو", "او", "ما", "شما", "آنان"];
    function sent(s, G) {
      const N = G.filter(g => g.k === "np"), has = w => G.some(g => g.k === "x" && g.w === w), no = has("жоқ") || has("емес"), q = s.T.some(x => rule(x, "mu")), end = q ? "؟" : ".", A = q ? "آیا " : "";
      const NP = g => np(noun(g.n), g.m.pl, g.m.ps, g.a), indef = w => w + (SIL(w) ? Z + "ای" : /ی$/.test(w) ? Z + "ای" : VOW(w) ? "یی" : "ی");
      const obj = (x, L) => { if (!L.length) return ""; const f = x.v.fr, g = L[L.length - 1]; if (f === "D") return NP(g) + " را به " + NP(L[0]) + " "; return (f === "O" ? NP(g) + " را" : (f === "L" ? "در " : f === "R" ? "بر " : f === "A" || f === "F" || f === "GA" && g.m.cs === 5 ? "از " : "به ") + NP(g)) + " "; };
      const ov = (x, L, m) => { const p = m.match(/^(وارد|سوار) /)?.[1]; return p && L.length ? p + " " + NP(L[L.length - 1]) + m.slice(p.length) : obj(x, L) + m; };
      const Vb = G.filter(g => ["v", "ib", "gan", "gu"].includes(g.k)), subj = G.find(g => g.k === "pr") || N.find(g => g.r === "subj"), si = subj?.k === "pr" ? subj.i : 2, sn = subj ? (subj.k === "pr" ? P[subj.i] : NP(subj)) + " " : "", O = N.filter(g => g !== subj && g.r !== "with"); let r;
      if (s.tpl === "have") { const g = N[0], i = [, 0, 1, 2, 4][g.m.ps]; r = np(noun(g.n), 0, 0, g.a) + " " + (no ? "ن" : "") + "دار" + NE[i]; }
      else if (s.tpl === "is") r = A + "این " + NP(N[0]) + " " + G.find(x => x.k === "adj").w + " " + (no ? "نیست" : "است");
      else if (s.tpl === "which") { const g = N[0], f = Vb[0].v.fr; r = indef(noun(g.n)) + " که " + sn + (/^(G|K|GA)$/.test(f) ? "به آن " : f === "L" ? "در آن " : f === "A" ? "از آن " : "") + vf(V(Vb[0].v), "past", si) + " " + G.find(x => x.k === "adj").w + " " + (no ? "نیست" : "است"); }
      else if (s.tpl === "want") { const v = V(Vb[0].v), m = vf(v, "gu", si).split(" "); r = sn + m.shift() + " " + ov(Vb[0], O, m.join(" ")); }
      else if (s.tpl === "chain") { const c = G.findIndex(g => g.k === "ib"), a = O.filter(g => G.indexOf(g) < c), b = O.filter(g => G.indexOf(g) > c); r = sn + ov(Vb[0], a, vf(V(Vb[0].v), "past", si)) + " و " + ov(Vb[1], b, vf(V(Vb[1].v), "past", si)); }
      else if (s.tpl === "if") { const p = G.filter(g => g.k === "pr"), c = G.indexOf(Vb[0]), a = N.filter(g => G.indexOf(g) < c), b = N.filter(g => G.indexOf(g) > c); r = "اگر " + P[p[0].i] + " " + ov(Vb[0], a, vf(V(Vb[0].v), "cond", p[0].i)) + "، " + P[p[1].i] + " " + ov(Vb[1], b, vf(V(Vb[1].v), Vb[1].m.t, p[1].i)); }
      else { const w = N.find(g => g.r === "with"); r = A + sn + (has("кеше") ? "دیروز " : has("енді") ? "اکنون " : "") + (w ? "همراه " + NP(w) + " " : "") + ov(Vb[0], O, vf(V(Vb[0].v), Vb[0].m.t, si)); }
      return r + end;
    }
    const TK = { мен: "من", сен: "تو", ол: "او، آن", біз: "ما", сіз: "شما (محترمانه)", олар: "آنان", менің: "مالِ من", сенің: "مالِ تو", оның: "مالِ او", сіздің: "مالِ شما", бар: "هست", жоқ: "نیست", емес: "نیست (نفی وصف)", бұл: "این", бірге: "همراه، با هم", кеше: "دیروز", енді: "اکنون", келеді: "می‌آید (در اینجا: دلش می‌خواهد)" };
    return { noun, conj, decl, sent, TK, base: v => vf(V(v), "", 2), note: "بخش‌هایی از این قسمت هنوز به فارسی ترجمه نشده و به انگلیسی نشان داده شده است.",
      leg: ["حروف لاتین را چگونه بخوانیم", "خوانش با حروف لاتین آمده، چون خط عربی همهٔ واکه‌های ترکی را نشان نمی‌دهد. حروف ویژه این‌هاست:", [["ç", "چ"], ["ş", "ش"], ["ğ", "غ"], ["q", "ق، از ته گلو"], ["x", "خ"], ["j", "ژ"], ["ñ", "«نگ» تودماغی، یک آوا"], ["ä", "مانند «اَ» در «اسب»"], ["ö", "مانند «اُ» با زبان پیش‌آمده"], ["ü", "مانند «او» با زبان پیش‌آمده"], ["ı", "«ای» پسین، با زبان پس‌رفته"], ["dh", "ذ عربی، در واژه‌های بسیار کهن"]]] };
  };

  const setup = (lg, mk) => {
    const D = window["SITE_" + lg.toUpperCase()]; if (!D || D.t) return;
    const num = s => { const N = []; const k = s.replace(/\d+/g, x => "{" + (N.push(x) - 1) + "}"); if (!N.length) return; const r = get(D.s, k); return r && r.replace(/\{(\d+)\}/g, (m, i) => N[i]); };
    function t(kk, ru, en) {
      if (typeof ru !== "string") return ru ?? kk ?? ""; const s = ru.trim(); if (!/[а-яё]/i.test(s)) return ru;
      const own = get(D.k, kk + "|" + s) ?? get(D.s, s) ?? get(D.g, s) ?? num(s); if (own !== undefined) return own;
      const p = s.split(/(\s*[;,]\s+)/); if (p.length > 1) { const q = p.map((x, i) => i % 2 ? x.replace(",", "،").replace(";", "؛") : get(D.g, x.trim())); if (q.every(x => x !== undefined)) return q.join(""); }
      window[lg.toUpperCase() + "_MISS"]?.set(s, kk); const e = en ?? window.SITE_EN?.t?.(kk, s); return FB + (e && e !== s ? e : kk || ru);
    }
    const L = mk(D, t);
    const fix = n => { if (n.data.includes(FB)) { const p = n.parentElement; p.dataset.nt = ""; p.lang = "en"; if (!p.dir) p.dir = "auto"; p.classList.add("kkfb"); note(p); n.data = lat(n.data.split(FB).join("")); return; } const s = n.data.replace(/([\u0600-\u06ff»)]),/g, "$1،"); if (s !== n.data) n.data = s; if (CY.test(s) && !n.parentElement?.closest(SKIP)) n.data = lat(s); };
    function note(el) {
      const app = document.getElementById("app"); if (!app?.contains(el) || app.querySelector(".kknote") || el.closest("#tip,#wcard")) return;
      const at = el.closest(".leaf") || el.closest(".w")?.firstElementChild; if (!at) return;
      const d = document.createElement("p"); d.className = "kknote"; d.textContent = L.note; at.before(d);
    }
    function latin(root) {
      if (root.nodeType === 3) return fix(root);
      if (root.nodeType !== 1 || root.closest(SKIP)) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), A = []; while (w.nextNode()) A.push(w.currentNode); A.forEach(fix);
      [root, ...root.querySelectorAll(AT.map(a => `[${a}]`).join())].forEach(e => AT.forEach(a => { const v = e.getAttribute(a); if (!v) return; if (v.includes(FB)) e.setAttribute(a, lat(v.split(FB).join(""))); else if (CY.test(v)) e.setAttribute(a, lat(v)); }));
    }
    let ob = null;
    function watch(on, app) {
      if (!on) { ob?.disconnect(); ob = null; return; } if (ob) return;
      ob = new MutationObserver(R => R.forEach(r => r.type === "childList" ? r.addedNodes.forEach(latin) : latin(r.target))); ob.observe(app, { childList: true, subtree: true, characterData: true });
    }
    // Сөйлем бөліктерін топтау: есімдік, зат есім тіркесі, етістік, көмекші сөздер
    function sent(s) {
      const G = []; let ad = null;
      s.T.forEach(x => {
        if (x.role === "adj") { ad = first(t(x.w.kz, x.w.ru)); if (s.tpl === "is" || s.tpl === "which") { G.push({ k: "adj", w: ad }); ad = null; } return; }
        if (x.role === "own") return;
        if (x.w && x.m && x.m.cs !== undefined) { const m = s.tpl === "is" || s.tpl === "which" ? { ...x.m, ps: 0 } : x.m; G.push({ k: "np", n: x.w, m, a: ad, r: x.role }); ad = null; return; }
        if (x.role === "verb") { G.push({ k: rule(x, "ib") ? "ib" : rule(x, "gan") ? "gan" : rule(x, "gu") ? "gu" : "v", v: x.w, m: x.m || {} }); return; }
        const i = PK.indexOf(x.kk); if (rule(x, "pron") && i >= 0) G.push({ k: "pr", i }); else if (rule(x, "pron") && OK.includes(x.kk)) G.push({ k: "pr", i: [0, 0, 1, 2, 4][OK.indexOf(x.kk)] }); else G.push({ k: "x", w: x.kk });
      });
      return L.sent(s, G);
    }
    const tok = x => x.w ? first(t(x.w.kz, x.w.ru)) : L.TK[x.kk] || x.kk;
    const legend = () => `<details class="latk"><summary>${L.leg[0]}</summary><p>${L.leg[1]}</p><dl>${L.leg[2].map(x => `<div><dt dir="ltr">${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></details>`;
    Object.assign(D, { t, lat, fold, watch, latin, sent, tok, legend, conj: L.conj, decl: L.decl, noun: L.noun, base: L.base, d: window.SITE_EN?.d || [] });
  };
  (window.SITE_ARFA = () => { setup("ar", AR); setup("fa", FA); })(); // екінші тіл кейін жүктелгенде қайта шақырылады
})();
