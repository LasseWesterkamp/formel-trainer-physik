/* Formel-Engine: Tokenizer, Parser, Auswertung, LaTeX-Ausgabe, Einheiten,
   numerische Gleichwertigkeitsprüfung, Fehlerdiagnose, Fehler-Varianten und Monom-Löser.
   Läuft komplett im Browser, ohne Server. */
window.FT = window.FT || {};
(function (FT) {
  'use strict';
  const SYM = FT.SYM;
  const TOL = 1e-6;
  const N_SAMPLES = 8;

  // ------------------------------------------------------------------ Tokenizer
  const FUNCS = {
    sqrt: Math.sqrt, ln: Math.log, lg: Math.log10, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan,
    arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, abs: Math.abs
  };
  const FUNC_NAMES = Object.keys(FUNCS).sort((a, b) => b.length - a.length);

  class FormulaError extends Error {
    constructor(msg) { super(msg); this.isFormulaError = true; }
  }
  const fail = (msg) => { throw new FormulaError(msg); };

  function makeCtx(ids) {
    const aliases = [];
    ids.forEach((id) => {
      const s = SYM[id];
      if (!s) throw new Error('Unbekanntes Symbol im Register: ' + id);
      s.aliases.forEach((al) => aliases.push([al, id]));
    });
    aliases.sort((a, b) => b[0].length - a[0].length);
    return { ids: ids.slice(), aliases, hasE: ids.includes('e') };
  }

  function normalize(str) {
    return String(str)
      .replace(/[·×⋅∙]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/½/g, '(1/2)').replace(/π/g, 'pi')
      .replace(/(\d),(\d)/g, '$1.$2');
  }

  function tokenize(str, ctx) {
    const s = normalize(str);
    const toks = [];
    let i = 0;
    outer: while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const txt = s.slice(i, j);
        const v = Number(txt);
        if (!isFinite(v)) fail('Die Zahl „' + txt + '“ ist ungültig.');
        toks.push({ k: 'num', v });
        i = j; continue;
      }
      if ('+-*/^()='.includes(ch)) { toks.push({ k: 'op', v: ch }); i++; continue; }
      if (ch === '[' || ch === '{') { toks.push({ k: 'op', v: '(' }); i++; continue; }
      if (ch === ']' || ch === '}') { toks.push({ k: 'op', v: ')' }); i++; continue; }
      if (ch === '√') { toks.push({ k: 'fn', v: 'sqrt' }); i++; continue; }
      for (const f of FUNC_NAMES) {
        if (s.startsWith(f, i)) {
          let j = i + f.length;
          while (s[j] === ' ') j++;
          if (s[j] === '(' || f === 'sqrt') { toks.push({ k: 'fn', v: f }); i += f.length; continue outer; }
        }
      }
      if (s.startsWith('pi', i) && !/[A-Za-z_]/.test(s[i + 2] || '')) { toks.push({ k: 'const', v: 'pi' }); i += 2; continue; }
      for (const [al, id] of ctx.aliases) {
        if (s.startsWith(al, i)) {
          const nx = s[i + al.length];
          if (nx === '_') continue; // gehört zu einem längeren (unbekannten) Namen
          toks.push({ k: 'sym', v: id });
          i += al.length; continue outer;
        }
      }
      if (ch === 'e' && !ctx.hasE) { toks.push({ k: 'const', v: 'E' }); i++; continue; }
      let j = i;
      while (j < s.length && /[A-Za-z_0-9À-ɏͰ-Ͽ]/.test(s[j])) j++;
      if (j === i) j = i + 1;
      fail('„' + s.slice(i, j) + '“ kenne ich in dieser Aufgabe nicht. Nutze die Größen-Buttons unter dem Eingabefeld.');
    }
    return toks;
  }

  // ------------------------------------------------------------------ Parser
  function parse(str, ctx) {
    const toks = tokenize(str, ctx);
    if (!toks.length) fail('Die Eingabe ist leer.');
    let p = 0;
    const isOp = (v) => toks[p] && toks[p].k === 'op' && toks[p].v === v;
    const startsAtom = (t) => t && (t.k === 'num' || t.k === 'sym' || t.k === 'const' || t.k === 'fn' || (t.k === 'op' && t.v === '('));

    function expr() {
      let a = term();
      while (isOp('+') || isOp('-')) {
        const o = toks[p++].v;
        const b = term();
        a = { t: o === '+' ? 'add' : 'sub', a, b };
      }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        if (isOp('*')) { p++; a = { t: 'mul', a, b: unary() }; }
        else if (isOp('/')) { p++; a = { t: 'div', a, b: unary() }; }
        else if (startsAtom(toks[p])) { a = { t: 'mul', a, b: power() }; }
        else break;
      }
      return a;
    }
    function unary() {
      if (isOp('-')) { p++; return { t: 'neg', a: unary() }; }
      if (isOp('+')) { p++; return unary(); }
      return power();
    }
    function power() {
      const base = atom();
      if (isOp('^')) { p++; return { t: 'pow', a: base, b: unary() }; }
      return base;
    }
    function close() {
      if (!isOp(')')) fail('Es fehlt eine schließende Klammer „)“.');
      p++;
    }
    function atom() {
      const t = toks[p];
      if (!t) fail('Der Ausdruck hört zu früh auf. Fehlt noch etwas nach dem letzten Rechenzeichen?');
      if (t.k === 'num') { p++; return { t: 'num', v: t.v }; }
      if (t.k === 'sym') { p++; return { t: 'sym', id: t.v }; }
      if (t.k === 'const') { p++; return { t: 'const', id: t.v }; }
      if (t.k === 'fn') {
        p++;
        if (isOp('(')) { p++; const a = expr(); close(); return { t: 'fn', f: t.v, a }; }
        if (t.v === 'sqrt') return { t: 'fn', f: 'sqrt', a: power() };
        fail('Nach „' + t.v + '“ fehlt eine Klammer.');
      }
      if (t.k === 'op' && t.v === '(') { p++; const a = expr(); close(); return a; }
      if (t.k === 'op' && t.v === ')') fail('Hier steht eine Klammer „)“ zu viel.');
      if (t.k === 'op' && t.v === '=') fail('Vor oder nach dem „=“ fehlt etwas.');
      fail('Das Rechenzeichen „' + t.v + '“ steht an einer unerwarteten Stelle.');
    }
    const L = expr();
    let R = null;
    if (isOp('=')) { p++; R = expr(); }
    if (p < toks.length) {
      if (isOp('=')) fail('Bitte nur ein „=“ pro Zeile.');
      if (isOp(')')) fail('Hier steht eine Klammer „)“ zu viel.');
      fail('Die Eingabe konnte nicht vollständig gelesen werden.');
    }
    return R ? { eq: true, L, R } : { eq: false, L };
  }

  // ------------------------------------------------------------------ Auswertung
  function ev(n, s) {
    switch (n.t) {
      case 'num': return n.v;
      case 'sym': return s[n.id];
      case 'const': return n.id === 'pi' ? Math.PI : Math.E;
      case 'neg': return -ev(n.a, s);
      case 'add': return ev(n.a, s) + ev(n.b, s);
      case 'sub': return ev(n.a, s) - ev(n.b, s);
      case 'mul': return ev(n.a, s) * ev(n.b, s);
      case 'div': return ev(n.a, s) / ev(n.b, s);
      case 'pow': return Math.pow(ev(n.a, s), ev(n.b, s));
      case 'fn': return FUNCS[n.f](ev(n.a, s));
      case 'unit': return 1;
    }
    throw new Error('Unbekannter Knoten ' + n.t);
  }

  function symsOf(n, set) {
    set = set || new Set();
    if (!n) return set;
    if (n.t === 'sym') set.add(n.id);
    if (n.a) symsOf(n.a, set);
    if (n.b) symsOf(n.b, set);
    return set;
  }
  const clone = (n) => JSON.parse(JSON.stringify(n));
  const hasSyms = (n) => symsOf(n).size > 0;

  // ------------------------------------------------------------------ LaTeX
  function fmtNum(v) {
    if (Number.isInteger(v)) return String(v);
    return String(+v.toPrecision(6)).replace('.', '{,}');
  }
  function prec(n) {
    switch (n.t) {
      case 'add': case 'sub': return 1;
      case 'neg': return 1.9;
      case 'mul': return 2;
      case 'pow': return 4;
      case 'num': return n.v < 0 ? 1.9 : 5;
      default: return 5;
    }
  }
  function paren(n, min) {
    const t = tex(n);
    return prec(n) < min ? '\\left(' + t + '\\right)' : t;
  }
  function isSimpleBase(n) {
    return n.t === 'sym' || n.t === 'const' || (n.t === 'num' && n.v >= 0) || (n.t === 'unit' && n.simple);
  }
  function tex(n) {
    switch (n.t) {
      case 'num': return fmtNum(n.v);
      case 'sym': return SYM[n.id].tex;
      case 'const': return n.id === 'pi' ? '\\pi' : '\\mathrm{e}';
      case 'unit': return n.tex;
      case 'add': return tex(n.a) + ' + ' + paren(n.b, 2);
      case 'sub': return tex(n.a) + ' - ' + paren(n.b, 2);
      case 'mul': return paren(n.a, 2) + ' \\cdot ' + paren(n.b, 2);
      case 'div': return '\\frac{' + tex(n.a) + '}{' + tex(n.b) + '}';
      case 'neg': return '-' + paren(n.a, 2);
      case 'pow': {
        const base = isSimpleBase(n.a) ? tex(n.a) : '\\left(' + tex(n.a) + '\\right)';
        return base + '^{' + tex(n.b) + '}';
      }
      case 'fn': {
        const a = tex(n.a);
        switch (n.f) {
          case 'sqrt': return '\\sqrt{' + a + '}';
          case 'exp': return '\\mathrm{e}^{' + a + '}';
          case 'abs': return '\\left|' + a + '\\right|';
          case 'lg': return '\\lg\\left(' + a + '\\right)';
          default: return '\\' + n.f + '\\left(' + a + '\\right)';
        }
      }
    }
    return '?';
  }
  function texEq(eq) { return eq.R ? tex(eq.L) + ' = ' + tex(eq.R) : tex(eq.L); }

  // ------------------------------------------------------------------ Einheiten
  const dimZero = (d) => d.every((x) => Math.abs(x) < 1e-9);
  const dimEq = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
  const dimAdd = (a, b) => a.map((x, i) => x + b[i]);
  const dimSub = (a, b) => a.map((x, i) => x - b[i]);
  const dimMul = (a, k) => a.map((x) => x * k);

  function dim(n) {
    switch (n.t) {
      case 'num': case 'const': return [0, 0, 0, 0];
      case 'sym': return SYM[n.id].dim.slice();
      case 'neg': return dim(n.a);
      case 'add': case 'sub': {
        const a = dim(n.a), b = dim(n.b);
        if (!dimEq(a, b)) fail('Hier werden Größen mit verschiedenen Einheiten addiert oder subtrahiert: ' + unitName(a) + ' und ' + unitName(b) + '.');
        return a;
      }
      case 'mul': return dimAdd(dim(n.a), dim(n.b));
      case 'div': return dimSub(dim(n.a), dim(n.b));
      case 'pow': {
        if (!hasSyms(n.b)) return dimMul(dim(n.a), ev(n.b, {}));
        if (!dimZero(dim(n.a)) || !dimZero(dim(n.b))) fail('Ein Exponent mit Größen funktioniert nur, wenn alles einheitenlos ist.');
        return [0, 0, 0, 0];
      }
      case 'fn': {
        const a = dim(n.a);
        if (n.f === 'sqrt') return dimMul(a, 0.5);
        if (n.f === 'abs') return a;
        if (!dimZero(a)) fail('In ' + n.f + '( … ) muss ein einheitenloser Ausdruck stehen, hier steht aber ' + unitName(a) + '.');
        return [0, 0, 0, 0];
      }
    }
    return [0, 0, 0, 0];
  }

  const BASE = ['m', 'kg', 's', 'A'];
  function baseUnitTex(d) {
    const num = [], den = [];
    BASE.forEach((b, i) => {
      const e = Math.round(d[i] * 1000) / 1000;
      if (Math.abs(e) < 1e-9) return;
      const u = '\\mathrm{' + b + '}' + (Math.abs(e) !== 1 ? '^{' + fmtNum(Math.abs(e)) + '}' : '');
      (e > 0 ? num : den).push(u);
    });
    if (!num.length && !den.length) return '1';
    const n = num.length ? num.join('\\cdot ') : '1';
    return den.length ? '\\frac{' + n + '}{' + den.join('\\cdot ') + '}' : n;
  }
  function namedUnit(d) {
    const hit = FT.NAMED_UNITS.find((u) => dimEq(u[1], d));
    return hit ? { name: hit[0], tex: hit[2] } : null;
  }
  function unitName(d) {
    const nu = namedUnit(d);
    if (nu) return nu.name;
    const parts = [];
    BASE.forEach((b, i) => { if (Math.abs(d[i]) > 1e-9) parts.push(b + (d[i] !== 1 ? '^' + fmtNum(d[i]).replace('{,}', ',') : '')); });
    return parts.join('·') || '1';
  }
  function unitTex(d) { const nu = namedUnit(d); return nu ? nu.tex : baseUnitTex(d); }

  // Ausdruck mit eingesetzten Einheiten (Zahlen und einheitenlose Größen fallen weg)
  function unitAst(n) {
    switch (n.t) {
      case 'num': case 'const': return null;
      case 'sym': {
        const s = SYM[n.id];
        if (dimZero(s.dim)) return null;
        return { t: 'unit', tex: s.utex, simple: !/frac|cdot/.test(s.utex) };
      }
      case 'neg': return unitAst(n.a);
      case 'add': case 'sub': return unitAst(n.a);
      case 'mul': { const a = unitAst(n.a), b = unitAst(n.b); if (!a) return b; if (!b) return a; return { t: 'mul', a, b }; }
      case 'div': { const a = unitAst(n.a), b = unitAst(n.b); if (!b) return a; return { t: 'div', a: a || { t: 'num', v: 1 }, b }; }
      case 'pow': { const a = unitAst(n.a); if (!a || hasSyms(n.b)) return null; return { t: 'pow', a, b: n.b }; }
      case 'fn': { if (n.f === 'sqrt' || n.f === 'abs') { const a = unitAst(n.a); return a ? { t: 'fn', f: n.f, a } : null; } return null; }
    }
    return null;
  }
  function unitChain(eq) {
    // liefert LaTeX-Zeilen für die Einheitenprüfung von L = R
    const lines = [];
    const dl = dim(eq.L), dr = dim(eq.R);
    const ua = unitAst(eq.R);
    const lhsTex = '\\left[' + tex(eq.L) + '\\right]';
    lines.push(lhsTex + ' = ' + (ua ? tex(ua) : '1'));
    const base = baseUnitTex(dr);
    if (ua && tex(ua) !== base) lines.push('= ' + base);
    const nu = namedUnit(dr);
    if (nu && nu.tex !== base) lines.push('= ' + nu.tex);
    return { lines, ok: dimEq(dl, dr), left: dl, right: dr };
  }

  // ------------------------------------------------------------------ Stichproben
  function randIn(range) {
    let [lo, hi] = range;
    if (lo < 0 && hi < 0) return -randIn([-hi, -lo]);
    return lo * Math.pow(hi / lo, Math.random());
  }
  function makeSampler(spec) {
    // spec: { syms, deriveAst: [[id, ast]], ranges }
    return function sample(consistent) {
      for (let tries = 0; tries < 80; tries++) {
        const s = {};
        spec.syms.forEach((id) => {
          const r = (spec.ranges && spec.ranges[id]) || SYM[id].range || [0.5, 3];
          s[id] = randIn(r);
        });
        if (consistent) spec.deriveAst.forEach(([id, ast]) => { s[id] = ev(ast, s); });
        if (Object.values(s).every((x) => Number.isFinite(x) && x !== 0)) return s;
      }
      throw new Error('Keine gültige Stichprobe gefunden (' + spec.syms.join(',') + ')');
    };
  }
  function samplesFor(spec) {
    if (!spec._samples) {
      const sample = makeSampler(spec);
      spec._samples = {
        ok: Array.from({ length: N_SAMPLES }, () => sample(true)),
        rnd: Array.from({ length: N_SAMPLES }, () => sample(false))
      };
    }
    return spec._samples;
  }

  // ------------------------------------------------------------------ Vergleiche
  function close2(a, b) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    const m = Math.max(Math.abs(a), Math.abs(b));
    if (m < 1e-250) return true;
    return Math.abs(a - b) <= TOL * m;
  }
  function holdsOn(eq, samples) {
    return samples.every((s) => close2(ev(eq.L, s), ev(eq.R, s)));
  }
  function exprEqualOn(a, b, samples) {
    return samples.every((s) => close2(ev(a, s), ev(b, s)));
  }
  function constArr(arr) {
    const r0 = arr[0];
    if (!Number.isFinite(r0) || r0 === 0) return null;
    return arr.every((r) => Number.isFinite(r) && Math.abs(r - r0) <= 1e-6 * Math.abs(r0)) ? r0 : null;
  }

  // schöne Darstellung eines Zahlenfaktors (z. B. 2, 1/2, 4π²)
  function niceFactor(c) {
    for (let k = 0; k <= 2; k++) {
      for (const sgn of k === 0 ? [0] : [1, -1]) {
        const v = c / Math.pow(Math.PI, sgn * k);
        for (let q = 1; q <= 16; q++) {
          const pnum = v * q;
          if (Math.abs(pnum - Math.round(pnum)) < 1e-6 * Math.max(1, Math.abs(pnum)) && Math.round(pnum) !== 0) {
            const P = Math.round(pnum);
            let s = q === 1 ? String(P) : P + '/' + q;
            if (k) s += (sgn > 0 ? '·' : '/') + 'π' + (k === 2 ? '²' : '');
            return s;
          }
        }
      }
    }
    return String(+c.toPrecision(4)).replace('.', ',');
  }
  function powName(id, p) {
    const n = SYM[id].aliases[0];
    if (p === 1) return n;
    if (p === 2) return n + '²';
    if (p === 3) return n + '³';
    if (p === 0.5) return '√' + n;
    return n + '^' + p;
  }

  const ERR = {
    vorzeichen: 'Vorzeichenfehler',
    faktor: 'Falscher Zahlenfaktor',
    symbolfaktor: 'Größe zu viel oder zu wenig',
    bruch: 'Größe auf der falschen Seite des Bruchstrichs',
    kehrwert: 'Kehrwert vertauscht',
    wurzel: 'Wurzel vergessen',
    quadrat: 'Quadrat vergessen / zu viel Wurzel',
    einseitig: 'Umformung nur auf einer Seite',
    nichtIsoliert: 'Zielgröße nicht isoliert',
    trivial: 'Gleichung ohne Aussage',
    ansatz: 'Falscher Ansatz',
    reihenfolge: 'Falsche Reihenfolge',
    einheit: 'Einheitenfehler',
    sonst: 'Sonstiger Rechenfehler'
  };
  const ERR_HELP = {
    vorzeichen: 'Achte beim Umstellen auf Minuszeichen: Wird ein Summand auf die andere Seite gebracht, ändert er sein Vorzeichen. Beim Teilen durch eine negative Größe dreht sich das Vorzeichen des ganzen Terms.',
    faktor: 'Prüfe Zahlenfaktoren wie ½, 2 oder 4π: Beim Multiplizieren mit 2 wird aus ½ eine 1, und beim Quadrieren wird aus 2π ein 4π².',
    symbolfaktor: 'Kontrolliere jede Größe einzeln: Steht sie in deinem Ergebnis genauso oft, wie sie wirklich vorkommt? Kürze nur Größen, die als Faktor im Zähler UND im Nenner stehen.',
    bruch: 'Beim Umstellen wandert eine Größe, durch die geteilt wird, auf der anderen Seite in den Zähler (und umgekehrt). Mach dir das mit „beide Seiten · x“ bzw. „beide Seiten : x“ klar.',
    kehrwert: 'Wenn die gesuchte Größe im Nenner steht, multipliziere zuerst mit ihr. Erst dann teilen. Sonst landet man schnell beim Kehrwert.',
    wurzel: 'Wenn die gesuchte Größe quadriert vorkommt (z. B. v²), musst du am Ende die Wurzel aus der GANZEN anderen Seite ziehen.',
    quadrat: 'Beim Einsetzen eines Ausdrucks in ein Quadrat (z. B. v² mit v = …) muss der ganze Ausdruck quadriert werden, auch alle Faktoren darin.',
    einseitig: 'Jede Umformung muss auf BEIDEN Seiten der Gleichung gemacht werden: Was du links multiplizierst, multiplizierst du auch rechts.',
    nichtIsoliert: 'Am Ende soll die gesuchte Größe allein auf einer Seite stehen und auf der anderen Seite nur noch bekannte Größen.',
    trivial: 'Eine Zeile wie 0 = 0 oder a = a ist zwar wahr, bringt dich aber nicht weiter. Jeder Schritt soll eine echte Umformung sein.',
    ansatz: 'Frag dich: Welche Kräfte wirken bzw. welche Energieumwandlung findet statt? Daraus folgt der Ansatz (Kräftegleichgewicht, Kraft = Zentripetalkraft, Energieerhaltung).',
    reihenfolge: 'Eine Herleitung baut aufeinander auf: erst der physikalische Ansatz, dann einsetzen, dann umstellen und vereinfachen.',
    einheit: 'Setze in jede Formel die Einheiten ein und rechne sie in Basiseinheiten (m, kg, s, A) um. Hilfreich: V = J/C, T = V·s/m², N = kg·m/s².',
    sonst: 'Geh deine Rechnung Schritt für Schritt durch und mach immer nur eine Umformung pro Zeile.'
  };

  // Diagnose für q = Nutzer/Korrekt (Verhältnis-Werte an konsistenten Stichproben)
  function diagnoseRatio(user, correct, samples, ids, isResult) {
    const U = samples.map((s) => ev(user, s));
    const K = samples.map((s) => ev(correct, s));
    if (!U.every(Number.isFinite)) return { type: 'sonst', msg: 'Dein Ausdruck lässt sich mit sinnvollen Werten nicht ausrechnen (z. B. Wurzel aus einer negativen Zahl oder Teilen durch 0).' };
    const q = U.map((u, i) => u / K[i]);
    const c = constArr(q);
    const side = isResult ? 'Dein Ergebnis' : 'Die linke Seite';
    if (c !== null) {
      if (Math.abs(c + 1) < 1e-6) return { type: 'vorzeichen', msg: isResult ? 'Fast richtig, aber das Vorzeichen stimmt nicht.' : 'Die beiden Seiten unterscheiden sich nur im Vorzeichen. Irgendwo ist ein Minus verloren gegangen.' };
      return { type: 'faktor', msg: side + ' ist um den Faktor ' + niceFactor(c) + ' zu groß' + (isResult ? '.' : ' im Vergleich zur rechten.') + ' Prüfe die Zahlenfaktoren (½, 2, π …).' };
    }
    const qk = U.map((u, i) => u * K[i]);
    if (constArr(qk) !== null) return { type: 'kehrwert', msg: isResult ? 'Du hast den Kehrwert der richtigen Lösung: Zähler und Nenner sind vertauscht.' : 'Eine Seite ist der Kehrwert der anderen. Hast du nur auf einer Seite den Kehrwert gebildet?' };
    const q2 = U.map((u, i) => u / (K[i] * K[i]));
    if (constArr(q2) !== null) return { type: 'wurzel', msg: isResult ? 'Dein Ergebnis ist das Quadrat der Lösung. Du hast die Wurzel vergessen.' : 'Eine Seite ist das Quadrat der anderen. Hast du nur auf einer Seite die Wurzel gezogen bzw. quadriert?' };
    const qh = U.map((u, i) => (u * u) / K[i]);
    if (constArr(qh) !== null) return { type: 'quadrat', msg: isResult ? 'Dein Ergebnis ist die Wurzel der Lösung. Da fehlt ein Quadrat bzw. ist eine Wurzel zu viel.' : 'Eine Seite ist die Wurzel der anderen. Quadrieren oder Wurzelziehen nur auf einer Seite?' };
    for (const id of ids) {
      for (const pw of [1, -1, 2, -2, 0.5, -0.5, 3, -3]) {
        const r = q.map((x, i) => x / Math.pow(samples[i][id], pw));
        const cc = constArr(r);
        if (cc === null) continue;
        const extra = Math.abs(cc - 1) > 1e-6 ? ' Außerdem stimmt ein Zahlenfaktor nicht (Faktor ' + niceFactor(cc) + ').' : '';
        if (!isResult) {
          if (Math.abs(pw) === 2) {
            return { type: 'bruch', msg: 'Die Seiten unterscheiden sich um den Faktor ' + powName(id, 2) + '. Wahrscheinlich steht ' + SYM[id].aliases[0] + ' auf der falschen Seite des Bruchstrichs (Zähler statt Nenner oder umgekehrt).' + extra };
          }
          return { type: 'einseitig', msg: 'Die Seiten unterscheiden sich um den Faktor ' + powName(id, Math.abs(pw)) + '. Hast du nur eine Seite mit ' + powName(id, Math.abs(pw)) + ' multipliziert bzw. durch ' + powName(id, Math.abs(pw)) + ' geteilt?' + extra };
        }
        if (Math.abs(pw) === 2) {
          return { type: 'bruch', msg: SYM[id].aliases[0] + ' steht vermutlich auf der falschen Seite des Bruchstrichs (dein Ergebnis ist um ' + powName(id, 2) + (pw > 0 ? ' zu groß' : ' zu klein') + ').' + extra };
        }
        if (pw > 0) return { type: 'symbolfaktor', msg: 'In deinem Ergebnis ist ' + powName(id, pw) + ' zu viel.' + extra };
        return { type: 'symbolfaktor', msg: 'In deinem Ergebnis fehlt der Faktor ' + powName(id, -pw) + '.' + extra };
      }
    }
    return { type: 'sonst', msg: isResult ? 'Das ist noch nicht die richtige Formel. Rechne Schritt für Schritt nach oder hol dir einen Tipp.' : 'Diese Gleichung folgt nicht aus den bisherigen. Prüfe deine Umformung Schritt für Schritt.' };
  }

  // ------------------------------------------------------------------ Aufgaben vorbereiten
  function prepTask(task) {
    if (task._prep) return task;
    const ctx = makeCtx(task.syms);
    task.ctx = ctx;
    const P = (str) => {
      try { return parse(str, ctx); } catch (e) { throw new Error('[' + task.id + '] Fehler in „' + str + '“: ' + e.message); }
    };
    task.deriveAst = (task.derive || []).map(([id, ex]) => [id, P(ex).L]);
    task.givenAst = (task.given || []).map((g) => P(g));
    const infoCtx = makeCtx([...new Set(task.syms.concat(task.extra || []))]);
    task.infoAst = (task.info || []).map((s) => {
      try { return parse(s, infoCtx); } catch (e) { throw new Error('[' + task.id + '] Fehler in info „' + s + '“: ' + e.message); }
    });
    task.stepAst = task.steps.map((st) => P(st[0]));
    task.targetAst = P(task.target.lhs).L;
    task.final = task.stepAst[task.stepAst.length - 1];
    task.allowed = [...symsOf(task.final.R)];
    task.wrongAst = task.steps.map((st) => (st[2] || []).map(([eq, why]) => ({ eq: P(eq), why })));
    task._prep = true;
    return task;
  }

  // Ist die Gleichung in Endform „Ziel = Ausdruck aus erlaubten Größen“?
  function finalForm(task, eq) {
    const smp = samplesFor(task);
    const tgt = task.targetAst;
    const tsyms = symsOf(tgt);
    let L = eq.L, R = eq.R;
    if (exprEqualOn(R, tgt, smp.rnd) && !exprEqualOn(L, tgt, smp.rnd)) { const tmp = L; L = R; R = tmp; }
    if (!exprEqualOn(L, tgt, smp.rnd)) return { ok: false, reason: 'lhs' };
    const rs = [...symsOf(R)];
    const bad = rs.filter((id) => tsyms.has(id) || !task.allowed.includes(id));
    if (bad.length) return { ok: false, reason: 'syms', bad, R };
    return { ok: true, R };
  }

  // Prüft einen eingetippten Umformungsschritt
  function checkStep(task, input) {
    prepTask(task);
    const eq = parse(input, task.ctx);
    if (!eq.eq) fail('Ein Umformungsschritt braucht ein „=“.');
    const smp = samplesFor(task);
    if (holdsOn(eq, smp.ok)) {
      if (holdsOn(eq, smp.rnd)) return { ok: false, type: 'trivial', msg: 'Diese Gleichung ist immer wahr (z. B. 0 = 0) und bringt dich nicht weiter.', eq };
      const ff = finalForm(task, eq);
      return { ok: true, eq, done: ff.ok };
    }
    const d = diagnoseRatio(eq.L, eq.R, smp.ok, task.syms, false);
    return Object.assign({ ok: false, eq }, d);
  }

  // Prüft eine Endformel (mit oder ohne „Ziel =“)
  function checkFinal(task, input) {
    prepTask(task);
    let eq = parse(input, task.ctx);
    if (!eq.eq) eq = { eq: true, L: clone(task.targetAst), R: eq.L };
    const smp = samplesFor(task);
    const ff = finalForm(task, eq);
    if (!ff.ok && ff.reason === 'lhs') {
      return { ok: false, type: 'nichtIsoliert', msg: 'Auf einer Seite soll nur ' + targetName(task) + ' stehen. Schreib dein Ergebnis in der Form „' + task.target.lhs + ' = …“.' };
    }
    if (!ff.ok && ff.reason === 'syms') {
      const names = ff.bad.map((id) => SYM[id].aliases[0]).join(', ');
      const allowedTxt = task.allowed.map((id) => SYM[id].aliases[0]).join(', ');
      const tsyms = symsOf(task.targetAst);
      if (ff.bad.some((id) => tsyms.has(id))) return { ok: false, type: 'nichtIsoliert', msg: 'Die gesuchte Größe (' + names + ') steht noch auf der rechten Seite. Sie muss ganz allein auf einer Seite stehen.' };
      return { ok: false, type: 'nichtIsoliert', msg: 'Dein Ergebnis enthält noch ' + names + '. Das soll durch Einsetzen verschwinden. Erlaubt sind: ' + allowedTxt + '.' };
    }
    if (exprEqualOn(ff.R, task.final.R, smp.ok)) return { ok: true };
    const d = diagnoseRatio(ff.R, task.final.R, smp.ok, task.allowed, true);
    return Object.assign({ ok: false }, d);
  }
  function targetName(task) { return task.target.lhs; }

  // ------------------------------------------------------------------ Fehler-Varianten (Distraktoren)
  function paths(n, path, out) {
    out = out || []; path = path || [];
    out.push({ node: n, path });
    if (n.a) paths(n.a, path.concat('a'), out);
    if (n.b) paths(n.b, path.concat('b'), out);
    return out;
  }
  function replaceAt(root, path, repl) {
    if (!path.length) return clone(repl);
    const c = clone(root);
    let cur = c;
    for (let i = 0; i < path.length - 1; i++) cur = cur[path[i]];
    cur[path[path.length - 1]] = clone(repl);
    return c;
  }
  function factors(n) { return n.t === 'mul' ? factors(n.a).concat(factors(n.b)) : [n]; }
  function prod(list) {
    if (!list.length) return { t: 'num', v: 1 };
    return list.reduce((a, b) => ({ t: 'mul', a, b }));
  }
  const isAtomic = (n) => n.t === 'sym' || n.t === 'num' || n.t === 'const';
  const symTex = (n) => tex(n);

  function mutations(eq) {
    const out = [];
    const sides = [];
    if (!isAtomic(eq.R)) sides.push('R');
    if (!isAtomic(eq.L)) sides.push('L');
    sides.forEach((side) => {
      const root = eq[side];
      const mk = (path, repl) => {
        const e = { eq: true, L: eq.L, R: eq.R };
        e[side] = replaceAt(root, path, repl);
        return e;
      };
      paths(root).forEach(({ node, path }) => {
        if (node.t === 'div') {
          out.push({ type: 'kehrwert', eq: mk(path, { t: 'div', a: node.b, b: node.a }), why: 'Zähler und Nenner sind vertauscht (Kehrwert).' });
          const fa = factors(node.a), fb = factors(node.b);
          const ia = fa.findIndex((f) => f.t === 'sym' || f.t === 'pow');
          if (ia >= 0 && fa.length > 1) {
            const f = fa[ia];
            out.push({ type: 'bruch', eq: mk(path, { t: 'div', a: prod(fa.filter((_, i) => i !== ia)), b: prod(fb.concat([f])) }), why: '$' + symTex(f) + '$ ist auf die falsche Seite des Bruchstrichs gerutscht: Es gehört in den Zähler.' });
          }
          const ib = fb.findIndex((f) => f.t === 'sym' || f.t === 'pow');
          if (ib >= 0 && fb.length > 1) {
            const f = fb[ib];
            out.push({ type: 'bruch', eq: mk(path, { t: 'div', a: prod(fa.concat([f])), b: prod(fb.filter((_, i) => i !== ib)) }), why: '$' + symTex(f) + '$ ist auf die falsche Seite des Bruchstrichs gerutscht: Es gehört in den Nenner.' });
          }
        }
        if (node.t === 'fn' && node.f === 'sqrt') out.push({ type: 'wurzel', eq: mk(path, node.a), why: 'Die Wurzel wurde vergessen.' });
        if (node.t === 'pow' && node.b.t === 'num' && node.b.v === 2) out.push({ type: 'quadrat', eq: mk(path, node.a), why: 'Das Quadrat bei $' + tex(node.a) + '$ fehlt.' });
        if (node.t === 'sub') out.push({ type: 'vorzeichen', eq: mk(path, { t: 'add', a: node.a, b: node.b }), why: 'Vorzeichenfehler: Aus „−“ wurde „+“.' });
        if (node.t === 'add') out.push({ type: 'vorzeichen', eq: mk(path, { t: 'sub', a: node.a, b: node.b }), why: 'Vorzeichenfehler: Aus „+“ wurde „−“.' });
        if (node.t === 'neg') out.push({ type: 'vorzeichen', eq: mk(path, node.a), why: 'Das Minuszeichen ist verloren gegangen.' });
        if (node.t === 'num' && node.v === 2) out.push({ type: 'faktor', eq: mk(path, { t: 'num', v: 4 }), why: 'Falscher Zahlenfaktor: Hier gehört eine 2 hin, keine 4.' });
        if (node.t === 'num' && node.v === 4) out.push({ type: 'faktor', eq: mk(path, { t: 'num', v: 2 }), why: 'Falscher Zahlenfaktor: Beim Quadrieren von 2 entsteht 4, nicht 2.' });
        if (node.t === 'mul' && path.length === 0) {
          const fs = factors(node);
          const i = fs.findIndex((f) => f.t === 'sym');
          if (i >= 0 && fs.length > 1) {
            out.push({ type: 'bruch', eq: mk(path, { t: 'div', a: prod(fs.filter((_, j) => j !== i)), b: fs[i] }), why: 'Falsch umgestellt: $' + tex(fs[i]) + '$ müsste multipliziert werden, nicht geteilt.' });
          }
        }
      });
      // „Faktor 2 vergessen“, wenn ½ vorkommt
      paths(root).forEach(({ node, path }) => {
        if (node.t === 'div' && node.a.t === 'num' && node.a.v === 1 && node.b.t === 'num' && node.b.v === 2) {
          out.push({ type: 'faktor', eq: mk(path, { t: 'num', v: 2 }), why: 'Statt ½ steht hier 2. Beim Umstellen wurde falsch mit 2 gerechnet.' });
        }
      });
    });
    return out;
  }

  // Wählt bis zu n echte, voneinander verschiedene falsche Optionen
  function distractors(task, stepIdx, n) {
    prepTask(task);
    n = n || 3;
    const smp = samplesFor(task).ok;
    const correct = task.stepAst[stepIdx];
    const sig = (eq) => smp.map((s) => ev(eq.L, s) / ev(eq.R, s));
    const sigs = [sig(correct)];
    const same = (a, b) => a.every((x, i) => close2(x, b[i]));
    const texSeen = new Set([texEq(correct)]);
    const chosen = [];
    const tryAdd = (cand) => {
      if (chosen.length >= n) return;
      let t;
      try { t = texEq(cand.eq); } catch (e) { return; }
      if (texSeen.has(t)) return;
      let sg;
      try { sg = sig(cand.eq); } catch (e) { return; }
      if (!sg.every(Number.isFinite)) return;
      if (holdsOn(cand.eq, smp)) return;
      if (sigs.some((s) => same(s, sg))) return;
      sigs.push(sg); texSeen.add(t);
      chosen.push(cand);
    };
    (task.wrongAst[stepIdx] || []).forEach((w) => tryAdd({ type: 'manuell', eq: w.eq, why: w.why }));
    const muts = shuffle(mutations(correct));
    // möglichst verschiedene Fehlertypen
    const byType = {};
    muts.forEach((m) => { (byType[m.type] = byType[m.type] || []).push(m); });
    let added = true;
    while (chosen.length < n && added) {
      added = false;
      Object.keys(byType).forEach((k) => { const m = byType[k].shift(); if (m) { added = true; tryAdd(m); } });
    }
    if (chosen.length < 2) {
      // Notfall: ganze Seite mit 2 multiplizieren / Kehrwert der ganzen Seite
      tryAdd({ type: 'faktor', eq: { eq: true, L: correct.L, R: { t: 'mul', a: { t: 'num', v: 2 }, b: correct.R } }, why: 'Hier ist ein Faktor 2 dazugekommen, der nicht hingehört.' });
      tryAdd({ type: 'kehrwert', eq: { eq: true, L: correct.L, R: { t: 'div', a: { t: 'num', v: 1 }, b: correct.R } }, why: 'Das ist der Kehrwert der richtigen rechten Seite.' });
    }
    return chosen;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // ------------------------------------------------------------------ Monome (für Endlos-Umstellen)
  // Monom: { c: Zahl, pi: Exponent von π, f: {id: Exponent} }
  function toMono(n) {
    switch (n.t) {
      case 'num': return { c: n.v, pi: 0, f: {} };
      case 'const': return n.id === 'pi' ? { c: 1, pi: 1, f: {} } : null;
      case 'sym': return { c: 1, pi: 0, f: { [n.id]: 1 } };
      case 'neg': { const a = toMono(n.a); if (!a) return null; a.c = -a.c; return a; }
      case 'mul': case 'div': {
        const a = toMono(n.a), b = toMono(n.b);
        if (!a || !b) return null;
        const sg = n.t === 'mul' ? 1 : -1;
        const f = Object.assign({}, a.f);
        Object.entries(b.f).forEach(([k, e]) => { f[k] = (f[k] || 0) + sg * e; if (Math.abs(f[k]) < 1e-12) delete f[k]; });
        return { c: sg > 0 ? a.c * b.c : a.c / b.c, pi: a.pi + sg * b.pi, f };
      }
      case 'pow': {
        if (hasSyms(n.b)) return null;
        const k = ev(n.b, {});
        const a = toMono(n.a);
        if (!a) return null;
        const f = {};
        Object.entries(a.f).forEach(([id, e]) => { f[id] = e * k; });
        return { c: Math.pow(a.c, k), pi: a.pi * k, f };
      }
      case 'fn': {
        if (n.f !== 'sqrt') return null;
        return toMono({ t: 'pow', a: n.a, b: { t: 'num', v: 0.5 } });
      }
    }
    return null;
  }
  function ratApprox(x) {
    for (let q = 1; q <= 64; q++) {
      const p = Math.round(x * q);
      if (Math.abs(p / q - x) < 1e-9 * Math.max(1, Math.abs(x))) return [p, q];
    }
    return null;
  }
  function monoToAst(m) {
    // Aufteilen in ganzzahligen Teil (außen) und halbzahligen Teil (unter der Wurzel)
    const outer = { c: 1, pi: 0, f: {} }, inner = { c: 1, pi: 0, f: {} };
    let needSqrt = false;
    const split = (e) => {
      const r = ratApprox(e);
      if (r && r[1] === 2) { const o = Math.trunc(e); return [o, (e - o) * 2]; }
      return [e, 0];
    };
    Object.entries(m.f).forEach(([id, e]) => {
      const [o, i] = split(e);
      if (o) outer.f[id] = o;
      if (i) { inner.f[id] = i; needSqrt = true; }
    });
    const [po, pi2] = split(m.pi);
    outer.pi = po; inner.pi = pi2; if (pi2) needSqrt = true;
    const rc = ratApprox(m.c);
    if (rc) outer.c = m.c;
    else { inner.c = m.c * m.c; needSqrt = true; }
    const flat = (mm) => {
      const num = [], den = [];
      const rr = ratApprox(Math.abs(mm.c)) || [Math.abs(mm.c), 1];
      if (rr[0] !== 1) num.push({ t: 'num', v: rr[0] });
      if (rr[1] !== 1) den.push({ t: 'num', v: rr[1] });
      const pushPow = (arr, base, e) => arr.push(e === 1 ? base : { t: 'pow', a: base, b: { t: 'num', v: e } });
      if (mm.pi > 0) pushPow(num, { t: 'const', id: 'pi' }, mm.pi);
      if (mm.pi < 0) pushPow(den, { t: 'const', id: 'pi' }, -mm.pi);
      Object.entries(mm.f).forEach(([id, e]) => {
        if (e > 0) pushPow(num, { t: 'sym', id }, e); else pushPow(den, { t: 'sym', id }, -e);
      });
      let node = den.length ? { t: 'div', a: prod(num), b: prod(den) } : prod(num);
      if (mm.c < 0) node = { t: 'neg', a: node };
      return { node, trivial: !num.length && !den.length && mm.c > 0 };
    };
    const o = flat(outer);
    if (!needSqrt) return o.node;
    const sq = { t: 'fn', f: 'sqrt', a: flat(inner).node };
    if (o.trivial) return sq;
    // Wurzel in den Zähler setzen
    const on = o.node;
    if (on.t === 'div') return { t: 'div', a: on.a.t === 'num' && on.a.v === 1 ? sq : { t: 'mul', a: on.a, b: sq }, b: on.b };
    return { t: 'mul', a: on, b: sq };
  }
  // löst lhsId = mono(R) nach x auf
  function solveMono(lhsId, R, x) {
    const m = toMono(R);
    if (!m || !m.f[x]) return null;
    const p = m.f[x];
    const res = { c: Math.pow(m.c, -1 / p), pi: -m.pi / p, f: { [lhsId]: 1 / p } };
    if (!Number.isFinite(res.c)) return null;
    Object.entries(m.f).forEach(([id, e]) => { if (id !== x) res.f[id] = -e / p; });
    return { ast: monoToAst(res), power: p };
  }

  FT.M = {
    TOL, FormulaError, makeCtx, normalize, tokenize, parse, ev, symsOf, clone, tex, texEq, fmtNum,
    dim, dimEq, dimZero, unitName, unitTex, baseUnitTex, namedUnit, unitAst, unitChain,
    makeSampler, samplesFor, holdsOn, exprEqualOn, close2, diagnoseRatio, niceFactor,
    prepTask, finalForm, checkStep, checkFinal, mutations, distractors, shuffle,
    toMono, monoToAst, solveMono, ERR, ERR_HELP
  };
})(window.FT);
