/* Automatischer Selbsttest. Ergebnis zusätzlich in window.SELFTEST_RESULT. */
(async function () {
  'use strict';
  const FT = window.FT, M = FT.M;
  const rows = [];
  let pass = 0, fail = 0;
  function check(group, name, ok, detail) {
    rows.push({ group, name, ok: !!ok, detail: detail || '' });
    if (ok) pass++; else fail++;
  }
  function safe(group, name, fn) {
    try { const r = fn(); check(group, name, r === true || (r && r.ok), r && r.detail ? r.detail : (r === true ? '' : JSON.stringify(r))); }
    catch (e) { check(group, name, false, e.message); }
  }

  // ---------------------------------------------------------------- Aufgaben
  const ids = new Set();
  FT.TASKS.forEach((t) => {
    const g = t.id;
    safe(g, 'eindeutige ID', () => { const ok = !ids.has(t.id); ids.add(t.id); return ok; });
    safe(g, 'Pflichtfelder (Titel, Kontext, 2 Tipps, Physik-Erklärung)', () => !!(t.title && t.context && t.hints && t.hints.length === 2 && t.why && t.target && t.target.text));
    safe(g, 'Bereich/Unterthema gültig', () => { const a = FT.AREAS.find((x) => x.id === t.area); return !!(a && a.subs[t.sub]) && [1, 2, 3].includes(t.diff); });
    try { M.prepTask(t); } catch (e) { check(g, 'Formeln lesbar', false, e.message); return; }
    check(g, 'Formeln lesbar', true);
    const smp = M.samplesFor(t);
    const derived = new Set((t.derive || []).map((d) => d[0]));
    safe(g, 'Modell vollständig (alle Größen frei oder abgeleitet)', () => t.syms.every((id) => FT.SYM[id]) && [...derived].every((id) => t.syms.includes(id)));
    t.givenAst.forEach((eq, i) => {
      safe(g, 'Ausgangsformel ' + (i + 1) + ' gilt im Modell', () => ({ ok: M.holdsOn(eq, smp.ok), detail: t.given[i] }));
      safe(g, 'Ausgangsformel ' + (i + 1) + ' Einheiten', () => ({ ok: M.dimEq(M.dim(eq.L), M.dim(eq.R)), detail: M.unitName(M.dim(eq.L)) + ' vs ' + M.unitName(M.dim(eq.R)) }));
    });
    (t.infoAst || []).forEach((eq, i) => safe(g, 'Info-Formel ' + (i + 1) + ' Einheiten', () => ({ ok: !eq.R || M.dimEq(M.dim(eq.L), M.dim(eq.R)), detail: t.info[i] })));
    t.stepAst.forEach((eq, i) => {
      safe(g, 'Schritt ' + (i + 1) + ' mathematisch richtig', () => ({ ok: M.holdsOn(eq, smp.ok), detail: t.steps[i][0] }));
      safe(g, 'Schritt ' + (i + 1) + ' nicht trivial', () => ({ ok: !M.holdsOn(eq, smp.rnd), detail: t.steps[i][0] }));
      safe(g, 'Schritt ' + (i + 1) + ' Einheiten passen', () => ({ ok: M.dimEq(M.dim(eq.L), M.dim(eq.R)), detail: M.unitName(M.dim(eq.L)) + ' vs ' + M.unitName(M.dim(eq.R)) }));
      safe(g, 'Schritt ' + (i + 1) + ' Begründung', () => !!t.steps[i][1]);
      safe(g, 'Schritt ' + (i + 1) + ' über Eingabe akzeptiert', () => { const r = M.checkStep(t, t.steps[i][0]); return { ok: r.ok && (i < t.steps.length - 1 || r.done), detail: r.msg || '' }; });
      safe(g, 'Schritt ' + (i + 1) + ' hat ≥2 echte Fehler-Optionen', () => {
        const ds = M.distractors(t, i, 3);
        const allWrong = ds.every((d) => !M.holdsOn(d.eq, smp.ok));
        return { ok: ds.length >= 2 && allWrong, detail: ds.length + ' Optionen: ' + ds.map((d) => d.type).join(', ') };
      });
    });
    safe(g, 'Endformel in Endform', () => M.finalForm(t, t.final).ok);
    safe(g, 'Endformel wird akzeptiert', () => M.checkFinal(t, t.steps[t.steps.length - 1][0]).ok);
    safe(g, 'Endformel ohne „Ziel =“ akzeptiert', () => M.checkFinal(t, t.steps[t.steps.length - 1][0].split('=').slice(1).join('=')).ok);
    safe(g, 'Endformel: Kehrwert wird abgelehnt', () => {
      const r = M.checkFinal(t, '(' + t.target.lhs + ') = 1/(' + t.steps[t.steps.length - 1][0].split('=').slice(1).join('=') + ')');
      return { ok: !r.ok, detail: r.type };
    });
    safe(g, 'Einheitenprüfung Endformel', () => M.unitChain(t.final).ok);
    if (t.ansatz) safe(g, 'Ansatz vollständig', () => !!(t.ansatz.ok && t.ansatz.okWhy && t.ansatz.wrong.length >= 2 && t.ansatz.wrong.every((w) => w[0] && w[1])));
    (t.sortGroups || []).forEach((gr) => safe(g, 'Sortiergruppe gültig', () => gr.every((i) => i >= 0 && i < t.steps.length)));
  });

  // ---------------------------------------------------------------- Umfang
  const byArea = (a) => FT.TASKS.filter((t) => t.area === a).length;
  check('Umfang', 'mindestens 40 Aufgaben', FT.TASKS.length >= 40, FT.TASKS.length + ' Aufgaben');
  check('Umfang', 'mindestens 20 zu Felder & Elektrik', byArea('felder') >= 20, byArea('felder') + ' Aufgaben');
  FT.AREAS.forEach((a) => Object.keys(a.subs).forEach((s) => check('Umfang', 'Unterthema „' + a.subs[s] + '“ hat Aufgaben', FT.TASKS.some((t) => t.area === a.id && t.sub === s))));
  [1, 2, 3].forEach((d) => check('Umfang', 'Schwierigkeit ' + d + ' vorhanden', FT.TASKS.some((t) => t.diff === d)));
  check('Umfang', 'Aufgaben mit Ansatz (Modus „Ansatz finden“)', FT.TASKS.filter((t) => t.ansatz).length >= 20, FT.TASKS.filter((t) => t.ansatz).length + ' Aufgaben');

  // ---------------------------------------------------------------- Parser & Diagnose
  const T = (id) => FT.TASKS.find((t) => t.id === id);
  const fb01 = T('fb01');
  const eqv = (task, input) => M.checkFinal(task, input);
  [
    ['v = sqrt(2*e*U_B/m)', true], ['v = √(2·e·U_B/m)', true], ['v=(2eU_B/m)^(1/2)', true], ['v = sqrt((2eU_B)/m)', true],
    ['sqrt(2*e*U_B/m)', true], ['v = sqrt(2) * sqrt(e*U_B/m)', true], ['sqrt(2*e*U_B/m) = v', true]
  ].forEach(([inp, exp]) => safe('Parser', 'gleichwertig erkannt: ' + inp, () => eqv(fb01, inp).ok === exp));
  const diag = [
    ['fb01', 'v = 2*e*U_B/m', 'wurzel'], ['fb01', 'v = sqrt(m/(2*e*U_B))', 'kehrwert'], ['fb01', 'v = sqrt(e*U_B/m)', 'faktor'],
    ['fb01', 'v = -sqrt(2*e*U_B/m)', 'vorzeichen'], ['fb03', 'y = e*U_A*x^2/(2*m*d*v_0^2)', 'nichtIsoliert'], ['fm03', 'e/m = 2*U/(B^2*r)', 'symbolfaktor'],
    ['fe01', 'd = U*E', 'bruch'], ['fe02', 'A = C/(d*eps0*epsr)', 'bruch']
  ];
  diag.forEach(([id, inp, type]) => safe('Diagnose', id + ': „' + inp + '“ → ' + type, () => { const r = eqv(T(id), inp); return { ok: !r.ok && r.type === type, detail: r.type + ': ' + r.msg }; }));
  [['fe01', '0 = 0', 'trivial'], ['fe01', 'E = E', 'trivial'], ['fe01', 'E/d = U', 'bruch'], ['fe01', 'E*d = U*d', 'einseitig'], ['fe01', 'E*d = -U', 'vorzeichen'], ['fe07', 'W = C*U^2', 'faktor']]
    .forEach(([id, inp, type]) => safe('Diagnose', 'Schritt ' + id + ': „' + inp + '“ → ' + type, () => { const r = M.checkStep(T(id), inp); return { ok: !r.ok && r.type === type, detail: r.type }; }));
  [['ak01', 't = ln(N_0/N)/lambda'], ['ah03', 'L = n*h/sqrt(8*m*E_n)'], ['fe10', 't = R*C*ln(Q_0/Q)'], ['qp02', 'U_G = (h*f - W_A)/e'], ['fm03', 'e/m = 2*U/(B*r)^2']]
    .forEach(([id, inp]) => safe('Parser', 'andere Schreibweise ' + id + ': ' + inp, () => eqv(T(id), inp).ok));
  safe('Parser', 'unbekannte Größe gibt verständlichen Fehler', () => { try { M.checkFinal(fb01, 'v = sqrt(2*q*U/m)'); return false; } catch (e) { return { ok: e.isFormulaError, detail: e.message }; } });
  safe('Parser', 'fehlende Klammer erkannt', () => { try { M.parse('v = sqrt(2*e', fb01.ctx); return false; } catch (e) { return { ok: /Klammer/.test(e.message), detail: e.message }; } });
  safe('Parser', 'Euler-e ohne Ladung e: e^(-t/(R*C)) = exp(-t/(R*C))', () => M.checkFinal(T('fe10'), 't = -R*C*ln(Q/Q_0)').ok && M.checkStep(T('fe10'), 'Q/Q_0 = e^(-t/(R*C))').ok);
  safe('Einheiten', 'V·s/m² = T erkannt', () => { const ctx = M.makeCtx(['U', 't', 'A']); return M.namedUnit(M.dim(M.parse('U*t/A', ctx).L)).name === 'T'; });
  safe('Einheiten', 'Summe mit falschen Einheiten wird erkannt', () => { try { M.dim(M.parse('U + d', M.makeCtx(['U', 'd'])).L); return false; } catch (e) { return true; } });

  // ---------------------------------------------------------------- Endlos-Umstellen
  const pool = [];
  const seen = new Set();
  FT.TASKS.filter((t) => t._prep).forEach((t) => t.givenAst.concat(t.stepAst).forEach((eq) => {
    if (eq.L.t !== 'sym') return; const m = M.toMono(eq.R); if (!m) return;
    const rs = Object.keys(m.f); if (!rs.length || rs.includes(eq.L.id) || M.symsOf(eq.R).size !== rs.length) return;
    const k = M.texEq(eq); if (seen.has(k)) return; seen.add(k); pool.push({ eq, t, rs });
  }));
  check('Endlos', 'Formel-Pool groß genug', pool.length >= 40, pool.length + ' Formeln');
  let solved = 0, bad = [];
  pool.forEach(({ eq, t, rs }) => rs.forEach((x) => {
    const sol = M.solveMono(eq.L.id, eq.R, x);
    const syms = [eq.L.id].concat(rs);
    const spec = { syms, deriveAst: [[eq.L.id, eq.R]], ranges: t.ranges };
    const sm = M.samplesFor(spec).ok;
    const ok = sol && sm.every((s) => M.close2(M.ev(sol.ast, s), s[x]));
    if (ok) solved++; else bad.push(M.texEq(eq) + ' nach ' + x);
  }));
  check('Endlos', 'alle Umstellungen numerisch korrekt', bad.length === 0, solved + ' korrekt' + (bad.length ? ', falsch: ' + bad.slice(0, 5).join('; ') : ''));

  // ---------------------------------------------------------------- Sync (simulierter Supabase-Server)
  const Store = FT.Store, Sync = FT.Sync;
  const server = { progress: {}, errors: {}, settings: null, failNext: false };
  const user = { id: '00000000-0000-0000-0000-000000000001', email: 'test@example.com' };
  function fakeClient() {
    const thenable = (fn) => ({ then: (res, rej) => Promise.resolve().then(fn).then(res, rej) });
    return {
      auth: {
        onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
        getSession: async () => ({ data: { session: { user } } }),
        signOut: async () => ({ error: null }), signInWithOtp: async () => ({ error: null }), verifyOtp: async () => ({ error: null })
      },
      rpc: async (name, { p_items, p_errors }) => {
        if (server.failNext) { server.failNext = false; return { error: { message: 'simulierter Netzfehler' } }; }
        p_items.forEach((it) => {
          const k = it.task_id + '|' + it.mode;
          const r = server.progress[k] || { task_id: it.task_id, mode: it.mode, solved: false, attempts: 0, wrong: 0, last_at: it.last_at };
          r.solved = r.solved || it.solved; r.attempts += it.attempts; r.wrong += it.wrong; r.last_at = [r.last_at, it.last_at].sort().pop();
          server.progress[k] = r;
        });
        p_errors.forEach((e) => { server.errors[e.error_type] = (server.errors[e.error_type] || 0) + e.count; });
        return { error: null };
      },
      from(table) {
        return {
          select() {
            const run = () => {
              if (table === 'progress') return { data: Object.values(server.progress).map((r) => Object.assign({}, r)), error: null };
              if (table === 'error_stats') return { data: Object.entries(server.errors).map(([error_type, count]) => ({ error_type, count })), error: null };
              return { data: server.settings ? [server.settings] : [], error: null };
            };
            const q = thenable(run);
            q.maybeSingle = async () => ({ data: server.settings, error: null });
            return q;
          },
          upsert(row) { return thenable(() => { server.settings = { data: row.data, updated_at: row.updated_at }; return { error: null }; }); }
        };
      }
    };
  }
  const fresh = () => JSON.parse(JSON.stringify({ v: 1, remote: { prog: {}, err: {} }, pending: { prog: {}, err: {} }, settings: { theme: 'auto', lastSel: null, updatedAt: null }, settingsDirty: false, lastSync: null, userId: user.id }));
  Store.state = fresh();
  Sync.init(() => fakeClient());
  await new Promise((r) => setTimeout(r, 50));
  const quiet = () => clearTimeout(Sync.timer);
  // Gerät A
  Store.record('fe01', 'tippen', { correct: false, errType: 'kehrwert' }); quiet();
  Store.record('fe01', 'tippen', { correct: true, solved: true }); quiet();
  await Sync.syncNow();
  let e = Store.entry('fe01', 'tippen');
  check('Sync', 'Gerät A: Versuche hochgeladen', server.progress['fe01|tippen'] && server.progress['fe01|tippen'].attempts === 2 && server.progress['fe01|tippen'].wrong === 1 && server.progress['fe01|tippen'].solved, JSON.stringify(server.progress['fe01|tippen']));
  check('Sync', 'Gerät A: Anzeige = Serverstand, nichts ausstehend', e.attempts === 2 && e.wrong === 1 && e.solved && !Store.hasPending(), JSON.stringify(e));
  check('Sync', 'Fehlertyp gespeichert', server.errors.kehrwert === 1);
  const stateA = Store.state;
  // Gerät B (übt erst offline, dann Sync)
  Store.state = fresh();
  Store.record('fe01', 'tippen', { correct: false, errType: 'wurzel' }); quiet();
  check('Sync', 'Gerät B offline: lokal gespeichert', Store.entry('fe01', 'tippen').attempts === 1 && Store.hasPending());
  await Sync.syncNow();
  e = Store.entry('fe01', 'tippen');
  check('Sync', 'Gerät B: Versuche addiert, „gelöst“ bleibt gelöst', e.attempts === 3 && e.wrong === 2 && e.solved, JSON.stringify(e));
  // zurück zu Gerät A
  Store.state = stateA;
  await Sync.syncNow();
  e = Store.entry('fe01', 'tippen');
  check('Sync', 'Gerät A sieht Stand von Gerät B', e.attempts === 3 && e.wrong === 2 && e.solved, JSON.stringify(e));
  // Netzfehler: nichts geht verloren, nichts wird doppelt gezählt
  Store.record('fb01', 'endformel', { correct: true, solved: true }); quiet();
  server.failNext = true;
  await Sync.syncNow(); quiet();
  check('Sync', 'Netzfehler: Änderung bleibt ausstehend', Store.hasPending() && Sync.status === 'error' && !server.progress['fb01|endformel'], Sync.status);
  await Sync.syncNow(); quiet();
  check('Sync', 'Nach Fehler: genau einmal hochgeladen', server.progress['fb01|endformel'] && server.progress['fb01|endformel'].attempts === 1 && !Store.hasPending(), JSON.stringify(server.progress['fb01|endformel']));
  // Einstellungen
  Store.setSetting('theme', 'dark'); quiet();
  await Sync.syncNow(); quiet();
  Store.state = fresh();
  await Sync.syncNow(); quiet();
  check('Sync', 'Einstellungen werden übernommen', Store.state.settings.theme === 'dark', Store.state.settings.theme);
  // Export/Import
  safe('Sync', 'Export/Import addiert korrekt', () => {
    const json = Store.exportJSON();
    Store.state = fresh();
    Store.importJSON(json); quiet();
    const x = Store.entry('fe01', 'tippen');
    return { ok: x.attempts === 3 && x.solved, detail: JSON.stringify(x) };
  });
  quiet();
  localStorage.removeItem('ft_selftest_state');

  // ---------------------------------------------------------------- Ausgabe
  const sum = document.getElementById('sum');
  sum.textContent = fail ? '✗ ' + fail + ' von ' + (pass + fail) + ' Tests fehlgeschlagen' : '✓ Alle ' + pass + ' Tests bestanden (' + FT.TASKS.length + ' Aufgaben)';
  sum.className = 'sum ' + (fail ? 'bad' : 'ok');
  const out = document.getElementById('out');
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  rows.sort((a, b) => a.ok - b.ok).forEach((r) => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + esc(r.group) + '</td><td>' + esc(r.name) + '</td><td class="' + (r.ok ? 'p' : 'f') + '">' + (r.ok ? '✓' : '✗') + '</td><td><code>' + esc(r.detail) + '</code></td>';
    out.appendChild(tr);
  });
  window.SELFTEST_RESULT = { pass, fail, failures: rows.filter((r) => !r.ok) };
})();
