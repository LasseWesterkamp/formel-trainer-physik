/* Oberfläche: Auswahl, Übungsmodi, Fortschritt, Konto, Hilfe */
window.FT = window.FT || {};
(function (FT) {
  'use strict';
  const M = FT.M, SYM = FT.SYM, Store = FT.Store, Sync = FT.Sync;

  const MODES = [
    { id: 'ansatz', name: 'Ansatz finden', icon: '🧭', desc: 'Welche Grundformeln setzt man gleich oder ineinander ein? Der wichtigste Schritt beim Herleiten.' },
    { id: 'tippen', name: 'Schritte selbst tippen', icon: '⌨️', desc: 'Du tippst jeden Umformungsschritt selbst, die App prüft ihn sofort.' },
    { id: 'auswahl', name: 'Schritte auswählen', icon: '☑️', desc: 'Wähle pro Schritt die richtige Umformung. Die falschen sind typische Fehler.' },
    { id: 'sortieren', name: 'Schritte sortieren', icon: '🔀', desc: 'Bring die durcheinandergewürfelten Schritte einer Herleitung in die richtige Reihenfolge.' },
    { id: 'endformel', name: 'Nur Endformel', icon: '🎯', desc: 'Gib nur das Ergebnis ein. Bei Fehlern gibt es Tipps und den Lösungsweg.' },
    { id: 'einheiten', name: 'Einheiten-Check', icon: '📏', desc: 'Welche Einheit kommt heraus, und stimmt die Formel überhaupt?' },
    { id: 'endlos', name: 'Endlos-Umstellen', icon: '♾️', desc: 'Zufällige Umstell-Aufgaben aus allen Formeln der App, so viele du willst.' },
    { id: 'schwaechen', name: 'Schwächen-Training', icon: '💪', desc: 'Übt gezielt die Aufgaben und Fehlertypen, bei denen du am häufigsten falsch lagst.' }
  ];
  const MODE = Object.fromEntries(MODES.map((m) => [m.id, m]));
  const DIFF = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };

  // ------------------------------------------------------------------ DOM-Helfer
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'html') el.innerHTML = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    kids.flat(Infinity).forEach((c) => {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return el;
  }
  function renderTex(el, tex, display) {
    if (window.katex) {
      try { window.katex.render(tex, el, { throwOnError: false, displayMode: !!display, strict: false }); return el; } catch (e) { /* Fallback */ }
    }
    el.textContent = tex;
    el.classList.add('tex-fallback');
    return el;
  }
  const T = (tex, display) => renderTex(h(display ? 'div' : 'span', { class: display ? 'tex tex-d' : 'tex' }), tex, display);
  // Text mit $…$-Formeln
  function MX(text, tag) {
    const el = h(tag || 'span');
    String(text).split(/\$([^$]+)\$/).forEach((part, i) => { el.appendChild(i % 2 ? T(part) : document.createTextNode(part)); });
    return el;
  }
  const shuffle = M.shuffle;
  const $ = (s, r) => (r || document).querySelector(s);
  function feedback(kind, ...kids) { return h('div', { class: 'feedback ' + kind, role: kind === 'bad' ? 'alert' : 'status' }, ...kids); }
  const symName = (task, id) => (task && task.names && task.names[id]) || SYM[id].name;

  // ------------------------------------------------------------------ Bausteine
  function badges(task) {
    const area = FT.AREAS.find((a) => a.id === task.area);
    return h('div', { class: 'badges' },
      h('span', { class: 'badge' }, area.icon + ' ' + area.subs[task.sub]),
      h('span', { class: 'badge diff' + task.diff }, DIFF[task.diff]));
  }
  function legend(task, ids) {
    ids = ids || task.syms;
    return h('details', { class: 'legend' },
      h('summary', null, 'Größen in dieser Aufgabe'),
      h('table', null, ids.map((id) => h('tr', null,
        h('td', null, T(SYM[id].tex)), h('td', null, symName(task, id)),
        h('td', { class: 'muted' }, SYM[id].utex === '1' ? 'ohne Einheit' : T(SYM[id].utex))))));
  }
  function taskHeader(task, opts) {
    opts = opts || {};
    const givenEqs = opts.hideGiven ? [] : task.givenAst.concat(task.infoAst || []);
    return h('section', { class: 'task-head' },
      badges(task),
      h('h2', null, task.title),
      h('p', { class: 'context' }, task.context),
      givenEqs.length ? h('div', { class: 'given' }, h('div', { class: 'label' }, 'Ausgangsformeln'), h('div', { class: 'eqs' }, givenEqs.map((g) => T(M.texEq(g), true)))) : null,
      h('div', { class: 'goal' }, h('span', { class: 'label' }, 'Gesucht: '), task.target.text, ' → ', T(M.tex(task.targetAst) + ' = \\;?')),
      legend(task));
  }
  function solutionBlock(task, open) {
    const chain = (() => { try { return M.unitChain(task.final); } catch (e) { return null; } })();
    return h('details', { class: 'solution', open: open ? true : null },
      h('summary', null, 'Lösungsweg, Einheiten & Physik'),
      h('ol', { class: 'steps' }, task.steps.map((st, i) => h('li', null, T(M.texEq(task.stepAst[i]), true), h('div', { class: 'why' }, st[1])))),
      chain ? h('div', { class: 'unitcheck' }, h('div', { class: 'label' }, 'Einheitenprüfung'), chain.lines.map((l) => T(l, true)),
        h('div', { class: chain.ok ? 'ok-text' : 'bad-text' }, chain.ok ? '✓ Die Einheit passt zu ' + M.tex(task.final.L).replace(/\\/g, '') + '.' : '✗ Einheiten passen nicht.')) : null,
      h('div', { class: 'physics' }, h('div', { class: 'label' }, 'Warum dieser Ansatz?'), MX(task.why, 'p')));
  }
  function physicsToggle(task) {
    return h('details', { class: 'physics-toggle' }, h('summary', null, '🔬 Physik-Erklärung'), MX(task.why, 'p'));
  }
  // Gestufte Tipps: zwei Hinweise, dann der nächste Schritt
  function hintBox(task, nextStep, onAdopt) {
    let level = 0;
    const out = h('div', { class: 'hint-out' });
    const btn = h('button', { class: 'btn ghost', type: 'button' }, '💡 Tipp 1');
    btn.addEventListener('click', () => {
      level++;
      if (level <= task.hints.length) {
        out.appendChild(h('div', { class: 'hint' }, h('b', null, 'Tipp ' + level + ': '), MX(task.hints[level - 1])));
        btn.textContent = level < task.hints.length ? '💡 Tipp ' + (level + 1) : '👣 Nächster Schritt';
      } else {
        const ns = nextStep();
        if (!ns) { btn.disabled = true; return; }
        const box = h('div', { class: 'hint step' }, h('b', null, 'Nächster Schritt: '), T(ns.tex), h('div', { class: 'why' }, ns.why));
        if (onAdopt) box.appendChild(h('button', { class: 'btn small', type: 'button', onclick: () => { onAdopt(ns); box.remove(); } }, 'Schritt übernehmen'));
        out.appendChild(box);
      }
      out.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return { el: h('div', { class: 'hints' }, btn, out), get used() { return level; } };
  }

  // ------------------------------------------------------------------ Formeleingabe
  const TOOLBAR = [
    ['√', 'sqrt()', -1, 'Wurzel'], ['a/b', '()/()', -4, 'Bruch'], ['x²', '^2', 0, 'Quadrat'], ['xⁿ', '^()', -1, 'Hoch'],
    ['·', '*', 0, 'mal'], ['( )', '()', -1, 'Klammern'], ['=', ' = ', 0, 'ist gleich'], ['_', '_', 0, 'Index'],
    ['π', 'π', 0, 'pi'], ['ε₀', 'ε_0', 0, 'epsilon 0'], ['μ₀', 'μ_0', 0, 'mu 0'], ['Δ', 'Δ', 0, 'Delta'],
    ['Φ', 'Φ', 0, 'Phi'], ['ω', 'ω', 0, 'omega'], ['λ', 'λ', 0, 'lambda'], ['α', 'α', 0, 'alpha'],
    ['ln', 'ln()', -1, 'natürlicher Logarithmus'], ['eˣ', 'exp()', -1, 'e hoch'], ['sin', 'sin()', -1, 'Sinus'], ['tan', 'tan()', -1, 'Tangens']
  ];
  function insertAt(input, text, back) {
    const s = input.selectionStart != null ? input.selectionStart : input.value.length;
    const e = input.selectionEnd != null ? input.selectionEnd : s;
    input.value = input.value.slice(0, s) + text + input.value.slice(e);
    const pos = s + text.length + (back || 0);
    input.setSelectionRange(pos, pos);
    input.dispatchEvent(new Event('input'));
  }
  function formulaInput(task, syms, opts) {
    const ctx = M.makeCtx(syms);
    const input = h('input', { type: 'text', class: 'f-input', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', placeholder: opts.placeholder || 'z. B. v = sqrt(2*e*U_B/m)', 'aria-label': 'Formel eingeben' });
    const preview = h('div', { class: 'preview', 'aria-live': 'polite' }, h('span', { class: 'muted' }, 'Vorschau erscheint beim Tippen'));
    const fb = h('div', { class: 'fb-slot' });
    const keep = (ev) => ev.preventDefault();
    const tb = h('div', { class: 'toolbar', role: 'toolbar', 'aria-label': 'Formel-Symbole' }, TOOLBAR.map(([lab, ins, back, title]) =>
      h('button', { type: 'button', class: 'tb', title, 'aria-label': title, onmousedown: keep, onclick: () => insertAt(input, ins, back) }, lab)),
      h('button', { type: 'button', class: 'tb', title: 'Löschen', 'aria-label': 'Zeichen löschen', onmousedown: keep, onclick: () => {
        const s = input.selectionStart, e = input.selectionEnd;
        if (s !== e) insertAt(input, '', 0); else if (s > 0) { input.setSelectionRange(s - 1, s); insertAt(input, '', 0); }
      } }, '⌫'));
    const chips = h('div', { class: 'symchips', 'aria-label': 'Größen einfügen' }, syms.map((id) =>
      h('button', { type: 'button', class: 'chip sym', title: symName(task, id), onmousedown: keep, onclick: () => insertAt(input, SYM[id].aliases[0], 0) }, T(SYM[id].tex))));
    const submit = h('button', { type: 'button', class: 'btn primary' }, opts.button || 'Prüfen');
    function update() {
      const v = input.value.trim();
      preview.innerHTML = '';
      if (!v) { preview.appendChild(h('span', { class: 'muted' }, 'Vorschau erscheint beim Tippen')); return; }
      try { const eq = M.parse(v, ctx); preview.appendChild(T(M.texEq(eq), true)); }
      catch (e) { preview.appendChild(h('span', { class: 'parse-err' }, e.isFormulaError ? e.message : 'Eingabe unvollständig')); }
    }
    input.addEventListener('input', update);
    const go = () => { if (input.value.trim()) opts.onSubmit(input.value.trim()); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    submit.addEventListener('click', go);
    const el = h('div', { class: 'finput' }, h('div', { class: 'row' }, input, submit), preview, tb, h('div', { class: 'label small' }, 'Größen (antippen zum Einfügen):'), chips, fb);
    return {
      el, input,
      clear() { input.value = ''; update(); },
      focus() { if (!matchMedia('(pointer: coarse)').matches) input.focus(); },
      show(node) { fb.innerHTML = ''; if (node) fb.appendChild(node); },
      disable() { input.disabled = true; submit.disabled = true; tb.querySelectorAll('button').forEach((b) => { b.disabled = true; }); chips.querySelectorAll('button').forEach((b) => { b.disabled = true; }); }
    };
  }
  function syntaxFeedback(e) {
    return feedback('info', '✏️ ', e.isFormulaError ? e.message : 'Die Eingabe konnte nicht gelesen werden.');
  }
  function errFeedback(res) {
    return feedback('bad', h('b', null, '✗ ' + (M.ERR[res.type] || 'Noch nicht richtig') + ': '), res.msg);
  }

  // ------------------------------------------------------------------ Modi
  const Modes = {};

  Modes.ansatz = function (task, done) {
    const root = h('div', null, taskHeader(task, { hideGiven: true }));
    const a = task.ansatz;
    const opts = shuffle([{ text: a.ok, ok: true, why: a.okWhy }].concat(a.wrong.map(([text, why]) => ({ text, ok: false, why }))));
    let wrongs = 0, finished = false;
    const list = h('div', { class: 'options' });
    root.appendChild(h('h3', null, 'Welcher Ansatz führt zum Ziel?'));
    opts.forEach((o) => {
      const b = h('button', { type: 'button', class: 'option' }, MX(o.text));
      const note = h('div', { class: 'opt-note' });
      b.addEventListener('click', () => {
        if (finished || b.classList.contains('wrong')) return;
        if (o.ok) {
          finished = true;
          b.classList.add('right');
          note.appendChild(feedback('ok', h('b', null, '✓ Richtig! '), o.why));
          Store.record(task.id, 'ansatz', { correct: true, solved: true });
          list.querySelectorAll('.option').forEach((x) => { x.disabled = true; });
          root.appendChild(solutionBlock(task, false));
          root.appendChild(h('div', { class: 'row gap' },
            h('button', { type: 'button', class: 'btn', onclick: () => App.runSingle(task, 'tippen') }, '⌨️ Diese Herleitung jetzt selbst tippen'),
            h('button', { type: 'button', class: 'btn', onclick: () => App.runSingle(task, 'auswahl') }, '☑️ Schritte auswählen')));
          done(wrongs === 0);
        } else {
          wrongs++;
          b.classList.add('wrong');
          note.appendChild(feedback('bad', h('b', null, '✗ Nicht ganz: '), o.why));
          Store.record(task.id, 'ansatz', { correct: false, errType: 'ansatz' });
        }
      });
      list.appendChild(h('div', { class: 'opt-wrap' }, b, note));
    });
    root.appendChild(list);
    root.appendChild(physicsToggle(task));
    return root;
  };

  Modes.tippen = function (task, done) {
    const root = h('div', null, taskHeader(task));
    const lines = h('ol', { class: 'lines' });
    let accepted = 0, finished = false;
    root.appendChild(h('h3', null, 'Deine Herleitung'));
    root.appendChild(h('p', { class: 'muted small' }, 'Tippe Zeile für Zeile. Jede Zeile ist eine Gleichung mit „=“. Fertig bist du, wenn ' + task.target.lhs + ' allein auf einer Seite steht.'));
    root.appendChild(lines);
    const addLine = (eq, adopted, why) => {
      lines.appendChild(h('li', { class: adopted ? 'adopted' : 'mine' }, T(M.texEq(eq), true), h('span', { class: 'tag' }, adopted ? 'übernommen' : '✓'), why ? h('div', { class: 'why' }, why) : null));
      accepted++;
    };
    const finish = (viaHint) => {
      finished = true;
      fi.disable();
      fi.show(feedback('ok', h('b', null, '🎉 Geschafft! '), viaHint ? 'Mit Hilfe gelöst. Probier die Aufgabe später noch einmal ohne Tipps.' : 'Deine Herleitung ist vollständig und richtig.'));
      root.appendChild(solutionBlock(task, false));
      done(!viaHint);
    };
    const fi = formulaInput(task, task.syms, {
      button: 'Schritt prüfen',
      placeholder: 'nächster Schritt, z. B. ' + (task.steps[0][0].length < 28 ? task.steps[0][0].replace(/\*/g, '·') : 'a·b = c'),
      onSubmit(text) {
        if (finished) return;
        let res;
        try { res = M.checkStep(task, text); } catch (e) { fi.show(syntaxFeedback(e)); return; }
        if (res.ok) {
          addLine(res.eq, false);
          fi.clear();
          if (res.done) { Store.record(task.id, 'tippen', { correct: true, solved: !hints.used || hints.used < 3 }); finish(hints.used >= 3); }
          else { Store.record(task.id, 'tippen', { correct: true }); fi.show(feedback('ok', '✓ Richtig umgeformt. Weiter so!')); fi.focus(); }
        } else {
          Store.record(task.id, 'tippen', { correct: false, errType: res.type });
          fi.show(errFeedback(res));
        }
      }
    });
    root.appendChild(fi.el);
    const hints = hintBox(task,
      () => { const k = Math.min(accepted, task.steps.length - 1); return { tex: M.texEq(task.stepAst[k]), why: task.steps[k][1], k }; },
      (ns) => {
        if (finished) return;
        addLine(task.stepAst[ns.k], true, ns.why);
        if (ns.k === task.steps.length - 1) { Store.record(task.id, 'tippen', { correct: true, solved: false }); finish(true); }
      });
    root.appendChild(hints.el);
    root.appendChild(physicsToggle(task));
    setTimeout(() => fi.focus(), 50);
    return root;
  };

  Modes.auswahl = function (task, done) {
    const root = h('div', null, taskHeader(task));
    const lines = h('ol', { class: 'lines' });
    const area = h('div');
    root.appendChild(h('h3', null, 'Herleitung'));
    root.appendChild(lines);
    root.appendChild(area);
    let idx = 0, errors = 0;
    function step() {
      area.innerHTML = '';
      if (idx >= task.steps.length) {
        Store.record(task.id, 'auswahl', { correct: true, solved: true });
        area.appendChild(feedback('ok', h('b', null, '🎉 Fertig! '), errors ? 'Mit ' + errors + ' Fehlversuch' + (errors > 1 ? 'en' : '') + '.' : 'Alles beim ersten Versuch richtig.'));
        root.appendChild(solutionBlock(task, false));
        done(errors === 0);
        return;
      }
      const correct = { eq: task.stepAst[idx], ok: true, why: task.steps[idx][1] };
      const ds = M.distractors(task, idx, 3).map((d) => ({ eq: d.eq, ok: false, why: d.why, type: d.type }));
      const opts = shuffle([correct].concat(ds));
      area.appendChild(h('h3', null, 'Schritt ' + (idx + 1) + ' von ' + task.steps.length + ': Was kommt als Nächstes?'));
      const list = h('div', { class: 'options' });
      opts.forEach((o) => {
        const b = h('button', { type: 'button', class: 'option eq' }, T(M.texEq(o.eq), true));
        const note = h('div', { class: 'opt-note' });
        b.addEventListener('click', () => {
          if (b.classList.contains('wrong')) return;
          if (o.ok) {
            Store.record(task.id, 'auswahl', { correct: true });
            lines.appendChild(h('li', { class: 'mine' }, T(M.texEq(o.eq), true), h('div', { class: 'why' }, o.why)));
            idx++;
            step();
          } else {
            errors++;
            b.classList.add('wrong');
            const type = o.type === 'manuell' ? 'sonst' : o.type;
            Store.record(task.id, 'auswahl', { correct: false, errType: type });
            note.appendChild(feedback('bad', h('b', null, '✗ ' + (M.ERR[type] || 'Falsch') + ': '), MX(o.why)));
          }
        });
        list.appendChild(h('div', { class: 'opt-wrap' }, b, note));
      });
      area.appendChild(list);
    }
    step();
    root.appendChild(hintBox(task, () => (idx < task.steps.length ? { tex: M.texEq(task.stepAst[idx]), why: task.steps[idx][1] } : null)).el);
    return root;
  };

  Modes.sortieren = function (task, done) {
    const root = h('div', null, taskHeader(task));
    const n = task.steps.length;
    const items = task.steps.map((st, i) => ({ i, tex: M.texEq(task.stepAst[i]), why: st[1] }));
    let pool = shuffle(items);
    if (n > 1) { let guard = 0; while (pool.every((it, p) => it.i === p) && guard++ < 10) pool = shuffle(items); }
    let order = [];
    let checked = false, errors = 0;
    const groups = task.sortGroups || [];
    const canon = (i) => { const g = groups.find((gg) => gg.includes(i)); return g ? Math.min(...g) : i; };
    const orderEl = h('ol', { class: 'sort-list order' });
    const poolEl = h('div', { class: 'sort-list pool' });
    const fb = h('div');
    const checkBtn = h('button', { type: 'button', class: 'btn primary' }, 'Reihenfolge prüfen');
    let dragItem = null;
    function makeItem(it, inOrder, pos) {
      const el = h(inOrder ? 'li' : 'div', { class: 'sort-item', draggable: 'true', tabindex: '0', role: 'button', 'aria-label': inOrder ? 'Zurück in die Auswahl legen' : 'An die Reihenfolge anhängen' }, T(it.tex, true));
      if (inOrder && checked) el.classList.add(canon(it.i) === canon(pos) ? 'right' : 'wrong');
      const act = () => {
        if (inOrder) { order = order.filter((x) => x !== it); pool.push(it); }
        else { pool = pool.filter((x) => x !== it); order.push(it); }
        checked = false; render();
      };
      el.addEventListener('click', act);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      el.addEventListener('dragstart', (e) => { dragItem = it; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(it.i)); } catch (_) { /* */ } });
      if (inOrder) {
        el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('drop'); });
        el.addEventListener('dragleave', () => el.classList.remove('drop'));
        el.addEventListener('drop', (e) => {
          e.preventDefault(); e.stopPropagation();
          if (!dragItem || dragItem === it) return;
          pool = pool.filter((x) => x !== dragItem); order = order.filter((x) => x !== dragItem);
          order.splice(order.indexOf(it), 0, dragItem);
          dragItem = null; checked = false; render();
        });
      }
      return el;
    }
    orderEl.addEventListener('dragover', (e) => e.preventDefault());
    orderEl.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!dragItem) return;
      pool = pool.filter((x) => x !== dragItem); order = order.filter((x) => x !== dragItem); order.push(dragItem);
      dragItem = null; checked = false; render();
    });
    poolEl.addEventListener('dragover', (e) => e.preventDefault());
    poolEl.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!dragItem || pool.includes(dragItem)) return;
      order = order.filter((x) => x !== dragItem); pool.push(dragItem);
      dragItem = null; checked = false; render();
    });
    function render() {
      orderEl.innerHTML = ''; poolEl.innerHTML = '';
      if (!order.length) orderEl.appendChild(h('li', { class: 'placeholder' }, 'Tippe unten die Schritte in der richtigen Reihenfolge an (oder ziehe sie hierher).'));
      order.forEach((it, p) => orderEl.appendChild(makeItem(it, true, p)));
      if (!pool.length) poolEl.appendChild(h('div', { class: 'placeholder' }, 'Alle Schritte sind eingeordnet.'));
      pool.forEach((it) => poolEl.appendChild(makeItem(it, false)));
      checkBtn.disabled = pool.length > 0;
    }
    checkBtn.addEventListener('click', () => {
      checked = true;
      const ok = order.every((it, p) => canon(it.i) === canon(p));
      render();
      fb.innerHTML = '';
      if (ok) {
        Store.record(task.id, 'sortieren', { correct: true, solved: true });
        fb.appendChild(feedback('ok', h('b', null, '🎉 Richtig sortiert! '), 'So baut die Herleitung aufeinander auf:'));
        fb.appendChild(h('ol', { class: 'steps' }, order.map((it) => h('li', null, T(it.tex, true), h('div', { class: 'why' }, it.why)))));
        orderEl.querySelectorAll('.sort-item').forEach((x) => { x.style.pointerEvents = 'none'; });
        checkBtn.disabled = true;
        root.appendChild(physicsToggle(task));
        done(errors === 0);
      } else {
        errors++;
        Store.record(task.id, 'sortieren', { correct: false, errType: 'reihenfolge' });
        const nWrong = order.filter((it, p) => canon(it.i) !== canon(p)).length;
        fb.appendChild(feedback('bad', h('b', null, '✗ Noch nicht ganz: '), nWrong + ' Schritt' + (nWrong > 1 ? 'e stehen' : ' steht') + ' an der falschen Stelle (rot markiert). Tippe sie an, um sie zurückzulegen. Tipp: Erst der physikalische Ansatz, dann einsetzen, dann umstellen.'));
      }
    });
    root.appendChild(h('h3', null, 'Deine Reihenfolge'));
    root.appendChild(orderEl);
    root.appendChild(h('h3', null, 'Verfügbare Schritte'));
    root.appendChild(poolEl);
    root.appendChild(h('div', { class: 'row' }, checkBtn));
    root.appendChild(fb);
    render();
    return root;
  };

  Modes.endformel = function (task, done) {
    const root = h('div', null, taskHeader(task));
    let wrongs = 0, finished = false;
    const giveUp = h('button', { type: 'button', class: 'btn ghost', hidden: true }, '📖 Lösungsweg anzeigen');
    root.appendChild(h('h3', null, 'Deine Endformel'));
    root.appendChild(h('p', { class: 'muted small' }, 'Gib die fertige Formel ein, z. B. „' + task.target.lhs + ' = …“ (oder nur die rechte Seite).'));
    const fi = formulaInput(task, task.syms, {
      button: 'Prüfen',
      placeholder: task.target.lhs + ' = …',
      onSubmit(text) {
        if (finished) return;
        let res;
        try { res = M.checkFinal(task, text); } catch (e) { fi.show(syntaxFeedback(e)); return; }
        if (res.ok) {
          finished = true;
          Store.record(task.id, 'endformel', { correct: true, solved: true });
          fi.disable();
          fi.show(feedback('ok', h('b', null, '🎉 Richtig! '), wrongs ? 'Nach ' + (wrongs + 1) + ' Versuchen.' : 'Beim ersten Versuch.'));
          giveUp.hidden = true;
          root.appendChild(solutionBlock(task, true));
          done(wrongs === 0);
        } else {
          wrongs++;
          Store.record(task.id, 'endformel', { correct: false, errType: res.type });
          fi.show(errFeedback(res));
          if (wrongs >= 2) giveUp.hidden = false;
        }
      }
    });
    giveUp.addEventListener('click', () => {
      if (finished) return;
      finished = true;
      fi.disable();
      giveUp.hidden = true;
      root.appendChild(solutionBlock(task, true));
      done(false);
    });
    root.appendChild(fi.el);
    const hb = hintBox(task, () => ({ tex: M.texEq(task.final), why: 'Das ist die gesuchte Endformel. Schau dir den Lösungsweg an und versuche es später noch einmal.' }));
    root.appendChild(h('div', { class: 'row gap' }, hb.el, giveUp));
    root.appendChild(physicsToggle(task));
    setTimeout(() => fi.focus(), 50);
    return root;
  };

  Modes.einheiten = function (task, done) {
    const root = h('div', null, badges(task), h('h2', null, 'Einheiten-Check: ' + task.title));
    const eq = task.final;
    const dR = M.dim(eq.R);
    // Variante 2: „Stimmt die Formel?“ mit einer Fehlervariante, deren Einheit nicht passt
    const wrongCands = M.mutations(eq).filter((m) => { try { return !M.dimEq(M.dim(m.eq.L), M.dim(m.eq.R)); } catch (e) { return false; } });
    const variant = wrongCands.length && Math.random() < 0.5 ? 'stimmt' : 'welche';
    const unitTable = (e) => {
      const ids = [...M.symsOf(e.L), ...M.symsOf(e.R)].filter((v, i, a) => a.indexOf(v) === i);
      return h('table', { class: 'units' }, ids.map((id) => h('tr', null, h('td', null, T('[' + SYM[id].tex + ']')), h('td', null, T(SYM[id].utex === '1' ? '1' : SYM[id].utex)),
        h('td', { class: 'muted' }, T('= ' + M.baseUnitTex(SYM[id].dim))))));
    };
    if (variant === 'welche') {
      const nu = M.namedUnit(dR);
      const correctTex = M.unitTex(dR);
      const others = shuffle(FT.NAMED_UNITS.filter((u) => !M.dimEq(u[1], dR))).slice(0, 3).map((u) => ({ tex: u[2], ok: false }));
      const opts = shuffle([{ tex: correctTex, ok: true }].concat(others));
      root.appendChild(h('p', null, 'Welche Einheit ergibt sich für ', T(M.tex(eq.L)), ' aus dieser Formel?'));
      root.appendChild(T(M.texEq(eq), true));
      const list = h('div', { class: 'options grid4' });
      let wrongs = 0, finished = false;
      const out = h('div');
      opts.forEach((o) => {
        const b = h('button', { type: 'button', class: 'option' }, T(o.tex));
        b.addEventListener('click', () => {
          if (finished || b.classList.contains('wrong')) return;
          if (o.ok) {
            finished = true; b.classList.add('right');
            Store.record(task.id, 'einheiten', { correct: true, solved: true });
            const ch = M.unitChain(eq);
            out.appendChild(feedback('ok', h('b', null, '✓ Richtig! '), 'So rechnet man es nach:'));
            out.appendChild(h('div', { class: 'unitcheck' }, h('div', { class: 'label' }, '1. Einheiten einsetzen  2. in Basiseinheiten umrechnen  3. zusammenfassen'), ch.lines.map((l) => T(l, true))));
            out.appendChild(h('details', { class: 'legend', open: true }, h('summary', null, 'Einheiten der einzelnen Größen'), unitTable(eq)));
            if (nu) out.appendChild(h('p', { class: 'muted small' }, 'Merkhilfe: V = J/C, T = V·s/m², N = kg·m/s², J = N·m, F = C/V, H = V·s/A, Wb = V·s.'));
            list.querySelectorAll('.option').forEach((x) => { x.disabled = true; });
            done(wrongs === 0);
          } else {
            wrongs++; b.classList.add('wrong');
            Store.record(task.id, 'einheiten', { correct: false, errType: 'einheit' });
            out.innerHTML = '';
            out.appendChild(feedback('bad', h('b', null, '✗ Nicht ganz. '), 'Setze für jede Größe ihre Einheit ein und rechne in m, kg, s, A um.'));
            out.appendChild(h('details', { class: 'legend' }, h('summary', null, 'Einheiten der Größen anzeigen'), unitTable(eq)));
          }
        });
        list.appendChild(b);
      });
      root.appendChild(list);
      root.appendChild(out);
    } else {
      const showWrong = Math.random() < 0.5;
      const shown = showWrong ? shuffle(wrongCands)[0].eq : eq;
      root.appendChild(h('p', null, 'Jemand hat diese Formel aufgeschrieben. Stimmt sie von den Einheiten her?'));
      root.appendChild(T(M.texEq(shown), true));
      const out = h('div');
      let finished = false;
      const answer = (saysOk) => {
        if (finished) return;
        finished = true;
        const right = saysOk === !showWrong;
        Store.record(task.id, 'einheiten', { correct: right, solved: right, errType: right ? null : 'einheit' });
        const dl = M.dim(shown.L), dr = M.dim(shown.R);
        out.appendChild(feedback(right ? 'ok' : 'bad', h('b', null, right ? '✓ Richtig erkannt! ' : '✗ Leider falsch. '),
          showWrong ? 'Die Formel ist falsch: Links kommt ' : 'Die Formel ist einheitlich korrekt: Links kommt ',
          T(M.unitTex(dl)), ' heraus, rechts ', T(M.unitTex(dr)), '.'));
        out.appendChild(h('div', { class: 'unitcheck' }, h('div', { class: 'label' }, 'Rechte Seite nachgerechnet'), M.unitChain(shown).lines.map((l) => T(l, true))));
        if (showWrong) out.appendChild(h('div', { class: 'unitcheck' }, h('div', { class: 'label' }, 'So wäre es richtig'), T(M.texEq(eq), true)));
        out.appendChild(h('details', { class: 'legend' }, h('summary', null, 'Einheiten der einzelnen Größen'), unitTable(eq)));
        root.querySelectorAll('.yesno button').forEach((b) => { b.disabled = true; });
        done(right);
      };
      root.appendChild(h('div', { class: 'row gap yesno' },
        h('button', { type: 'button', class: 'btn', onclick: () => answer(true) }, '✓ Einheit stimmt'),
        h('button', { type: 'button', class: 'btn', onclick: () => answer(false) }, '✗ Einheit stimmt nicht')));
      root.appendChild(out);
    }
    return root;
  };

  // Endlos-Umstellen: Formel-Pool aus allen Aufgaben (nur Produkte/Quotienten/Potenzen)
  let POOL = null;
  function buildPool() {
    const pool = [], seen = new Set();
    FT.TASKS.forEach((t) => {
      M.prepTask(t);
      t.givenAst.concat(t.stepAst).forEach((eq) => {
        if (eq.L.t !== 'sym') return;
        const m = M.toMono(eq.R);
        if (!m) return;
        const rs = Object.keys(m.f);
        // Formeln mit sich wegkürzenden Größen (z. B. …/d·d) überspringen
        if (!rs.length || rs.includes(eq.L.id) || M.symsOf(eq.R).size !== rs.length) return;
        const key = M.texEq(eq);
        if (seen.has(key)) return;
        seen.add(key);
        pool.push({ eq, task: t, syms: [eq.L.id].concat(rs) });
      });
    });
    return pool;
  }
  function endlosItem(areaFilter) {
    POOL = POOL || buildPool();
    const cands = POOL.filter((p) => !areaFilter || areaFilter === 'all' || p.task.area === areaFilter);
    const entry = cands[Math.floor(Math.random() * cands.length)];
    const rs = entry.syms.slice(1);
    const x = rs[Math.floor(Math.random() * rs.length)];
    const sol = M.solveMono(entry.eq.L.id, entry.eq.R, x);
    const spec = {
      id: entry.task.id, _prep: true, syms: entry.syms, ctx: M.makeCtx(entry.syms), ranges: entry.task.ranges,
      deriveAst: [[entry.eq.L.id, entry.eq.R]], targetAst: { t: 'sym', id: x }, target: { lhs: SYM[x].aliases[0], text: '' },
      final: { eq: true, L: { t: 'sym', id: x }, R: sol.ast }, allowed: entry.syms.filter((s) => s !== x), names: entry.task.names
    };
    return { entry, x, sol, spec };
  }
  Modes.endlos = function (_task, done, item) {
    const { entry, x, sol, spec } = item;
    const p = sol.power;
    const xn = SYM[x].aliases[0];
    const root = h('div', null,
      h('div', { class: 'badges' }, h('span', { class: 'badge' }, '♾️ aus: ' + entry.task.title)),
      h('h2', null, 'Stelle nach ', T(SYM[x].tex), ' um'),
      T(M.texEq(entry.eq), true),
      legend(spec, entry.syms));
    const where = p > 0 ? 'im Zähler' : 'im Nenner';
    const pa = Math.abs(p);
    const h1 = 'Die gesuchte Größe ' + xn + ' steht ' + where + (pa === 2 ? ' und ist quadriert. Am Ende musst du die Wurzel ziehen.' : pa === 0.5 ? ' unter einer Wurzel. Isoliere die Wurzel und quadriere dann.' : pa === 1 ? '.' : ' mit dem Exponenten ' + M.niceFactor(pa) + '.');
    const h2 = p > 0 ? 'Teile beide Seiten durch alle Faktoren, die bei ' + xn + ' stehen. Was im Nenner steht, wandert auf die andere Seite in den Zähler.' : 'Multipliziere zuerst beide Seiten mit ' + xn + (pa !== 1 ? ' (bzw. seiner Potenz)' : '') + ', damit es im Zähler steht. Danach durch alles andere teilen.';
    const pseudo = { hints: [h1, h2], why: '' };
    let wrongs = 0, finished = false;
    const fi = formulaInput(spec, entry.syms, {
      placeholder: xn + ' = …',
      onSubmit(text) {
        if (finished) return;
        let res;
        try { res = M.checkFinal(spec, text); } catch (e) { fi.show(syntaxFeedback(e)); return; }
        if (res.ok) {
          finished = true;
          Store.record(entry.task.id, 'endlos', { correct: true, solved: true });
          fi.disable();
          fi.show(feedback('ok', h('b', null, '🎉 Richtig! '), T(M.tex(spec.final.L) + ' = ' + M.tex(sol.ast))));
          done(wrongs === 0);
        } else {
          wrongs++;
          Store.record(entry.task.id, 'endlos', { correct: false, errType: res.type });
          fi.show(errFeedback(res));
        }
      }
    });
    root.appendChild(fi.el);
    root.appendChild(hintBox(pseudo, () => ({ tex: M.tex(spec.final.L) + ' = ' + M.tex(sol.ast), why: 'Das ist die umgestellte Formel.' })).el);
    setTimeout(() => fi.focus(), 50);
    return root;
  };

  // ------------------------------------------------------------------ App / Navigation
  const App = {
    view: 'home',
    sel: { area: 'all', sub: 'all', diff: 'all', mode: 'ansatz' },
    session: null,

    init() {
      FT.TASKS.forEach((t) => M.prepTask(t));
      Store.load();
      if (Store.state.settings.lastSel) Object.assign(this.sel, Store.state.settings.lastSel);
      this.applyTheme();
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.applyTheme());
      Sync.onStatus(() => this.renderStatus());
      Store.onChange(() => { if (this.view === 'overview') this.render(); });
      Sync.init();
      this.renderStatus();
      document.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => this.go(b.dataset.nav)));
      $('#themeBtn').addEventListener('click', () => {
        const order = ['auto', 'light', 'dark'];
        const cur = Store.state.settings.theme || 'auto';
        Store.setSetting('theme', order[(order.indexOf(cur) + 1) % 3]);
        this.applyTheme();
      });
      $('#syncPill').addEventListener('click', () => this.go('account'));
      window.addEventListener('hashchange', () => this.fromHash());
      this.fromHash();
    },
    fromHash() {
      const v = (location.hash || '').replace('#', '');
      if (['home', 'overview', 'account', 'help'].includes(v)) { this.view = v; this.render(); }
      else if (v === 'practice' && this.session) { this.view = 'practice'; this.render(); }
      else if (!v || v.startsWith('access_token') || v.startsWith('error')) { this.view = 'home'; this.render(); }
      else { this.view = 'home'; this.render(); }
    },
    go(view) {
      if (location.hash !== '#' + view) location.hash = view;
      else { this.view = view; this.render(); }
    },
    applyTheme() {
      const t = Store.state.settings.theme || 'auto';
      const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      const btn = $('#themeBtn');
      if (btn) { btn.textContent = t === 'auto' ? '🌓' : dark ? '🌙' : '☀️'; btn.title = 'Farbschema: ' + (t === 'auto' ? 'automatisch' : dark ? 'dunkel' : 'hell'); }
    },
    renderStatus() {
      const pill = $('#syncPill');
      if (!pill) return;
      const map = {
        unconfigured: ['💾', 'nur lokal', 'Supabase ist noch nicht eingerichtet. Der Lernstand wird nur in diesem Browser gespeichert.'],
        local: ['👤', 'nicht angemeldet', 'Nicht angemeldet: nur lokal gespeichert. Tippe hier, um dich anzumelden.'],
        offline: ['📴', 'offline', 'Offline: Wird synchronisiert, sobald du wieder Internet hast.'],
        syncing: ['🔄', 'synchronisiere…', 'Synchronisiere mit Supabase…'],
        synced: ['✅', 'gespeichert', 'Alles in Supabase gespeichert.'],
        pending: ['⏳', 'wird gespeichert', 'Änderungen werden gleich hochgeladen.'],
        error: ['⚠️', 'Sync-Fehler', 'Sync-Fehler, neuer Versuch in 30 s. ']
      };
      const [ic, txt, title] = map[Sync.status] || map.local;
      pill.innerHTML = '';
      pill.appendChild(document.createTextNode(ic + ' ' + txt));
      pill.title = title + (Sync.detail ? ' ' + Sync.detail : '');
      pill.dataset.status = Sync.status;
      if (this.view === 'account') this.render();
    },
    render() {
      document.querySelectorAll('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === (this.view === 'practice' ? 'home' : this.view)));
      const main = $('#main');
      main.innerHTML = '';
      const v = this.view;
      main.appendChild(v === 'overview' ? this.viewOverview() : v === 'account' ? this.viewAccount() : v === 'help' ? this.viewHelp() : v === 'practice' && this.session ? this.viewPractice() : this.viewHome());
      window.scrollTo(0, 0);
    },

    // ---------------- Auswahl
    filtered(sel) {
      sel = sel || this.sel;
      return FT.TASKS.filter((t) => (sel.area === 'all' || t.area === sel.area) && (sel.sub === 'all' || t.sub === sel.sub) && (sel.diff === 'all' || String(t.diff) === String(sel.diff)));
    },
    countFor(mode, sel) {
      if (mode === 'endlos') { POOL = POOL || buildPool(); return POOL.filter((p) => sel.area === 'all' || p.task.area === sel.area).length; }
      const ts = this.filtered(sel);
      if (mode === 'ansatz') return ts.filter((t) => t.ansatz).length;
      if (mode === 'schwaechen') return this.weakItems(sel).items.length;
      return ts.length;
    },
    viewHome() {
      const sel = this.sel;
      const setSel = (k, v) => {
        sel[k] = v;
        if (k === 'area') sel.sub = 'all';
        Store.state.settings.lastSel = Object.assign({}, sel);
        Store.save();
        this.render();
      };
      const chip = (k, v, label, count) => h('button', { type: 'button', class: 'chip' + (String(sel[k]) === String(v) ? ' on' : ''), 'aria-pressed': String(String(sel[k]) === String(v)), onclick: () => setSel(k, v) }, label, count != null ? h('span', { class: 'count' }, count) : null);
      const area = FT.AREAS.find((a) => a.id === sel.area);
      const solvedCount = FT.TASKS.filter((t) => Store.taskSummary(t.id).solved).length;
      const total = this.countFor(sel.mode, sel);
      const root = h('div', { class: 'home' },
        h('section', { class: 'hero' },
          h('h1', null, 'Formel-Trainer Physik'),
          h('p', null, 'Herleiten, Einsetzen & Kürzen, Umstellen und Einheiten prüfen, für den Physik-LK in Niedersachsen (ZA 2028).'),
          h('div', { class: 'mini-stats' }, h('span', null, '✅ ' + solvedCount + ' von ' + FT.TASKS.length + ' Aufgaben gelöst'), h('a', { href: '#overview' }, 'Fortschritt ansehen →'))),
        h('section', { class: 'card' }, h('h3', null, '1. Themenbereich'),
          h('div', { class: 'chips' }, chip('area', 'all', 'Alle Themen', FT.TASKS.length), FT.AREAS.map((a) => chip('area', a.id, a.icon + ' ' + a.name, FT.TASKS.filter((t) => t.area === a.id).length)))),
        h('section', { class: 'card' }, h('h3', null, '2. Unterthema'),
          area ? h('div', { class: 'chips' }, chip('sub', 'all', 'Alle', null), Object.entries(area.subs).map(([id, name]) => chip('sub', id, name, FT.TASKS.filter((t) => t.area === area.id && t.sub === id).length)))
            : h('p', { class: 'muted' }, 'Wähle oben einen Themenbereich, um ein Unterthema auszusuchen, oder übe einfach alle.')),
        h('section', { class: 'card' }, h('h3', null, '3. Schwierigkeit'),
          h('div', { class: 'chips' }, chip('diff', 'all', 'Alle'), chip('diff', 1, '🟢 leicht (Umstellen)'), chip('diff', 2, '🟡 mittel (Einsetzen + Umstellen)'), chip('diff', 3, '🔴 schwer (Herleitung)'))),
        h('section', { class: 'card' }, h('h3', null, '4. Übungsmodus'),
          h('div', { class: 'modes' }, MODES.map((m) => {
            const c = this.countFor(m.id, sel);
            return h('button', { type: 'button', class: 'mode-card' + (sel.mode === m.id ? ' on' : ''), 'aria-pressed': String(sel.mode === m.id), onclick: () => setSel('mode', m.id) },
              h('div', { class: 'mode-title' }, h('span', { class: 'mode-icon' }, m.icon), m.name),
              h('div', { class: 'mode-desc' }, m.desc),
              h('div', { class: 'mode-count' }, m.id === 'endlos' ? c + ' Formeln' : m.id === 'schwaechen' ? (this.weakItems(sel).hasData ? c + ' Aufgaben aus deinen Fehlern' : 'noch keine Fehler gespeichert') : c + ' Aufgaben'));
          }))),
        h('div', { class: 'start-bar' },
          h('button', { type: 'button', class: 'btn primary big', disabled: total ? null : true, onclick: () => this.startFromSel() },
            total ? '▶ Los geht’s: ' + MODE[sel.mode].name : 'Keine passenden Aufgaben, ändere die Auswahl')));
      return root;
    },
    startFromSel() {
      const sel = this.sel;
      Store.state.settings.lastSel = Object.assign({}, sel);
      Store.save();
      let items;
      if (sel.mode === 'endlos') items = 'endlos';
      else if (sel.mode === 'schwaechen') items = this.weakItems(sel).items;
      else {
        let ts = this.filtered(sel);
        if (sel.mode === 'ansatz') ts = ts.filter((t) => t.ansatz);
        // ungelöste zuerst, dann gemischt
        const uns = shuffle(ts.filter((t) => !Store.entry(t.id, sel.mode).solved));
        const sol = shuffle(ts.filter((t) => Store.entry(t.id, sel.mode).solved));
        items = uns.concat(sol).map((t) => ({ task: t, mode: sel.mode }));
      }
      this.startSession(items, sel.mode);
    },
    runSingle(task, mode) { this.startSession([{ task, mode }], mode); },
    startSession(items, mode) {
      this.session = { items, mode, idx: 0, right: 0, done: 0, current: null };
      this.view = 'practice';
      if (location.hash !== '#practice') location.hash = 'practice'; else this.render();
    },

    // Schwächen-Training: Aufgaben mit den meisten Fehlversuchen
    weakItems(sel) {
      const ts = this.filtered(sel || this.sel);
      const all = Store.all();
      const errs = Store.errors();
      const scored = ts.map((t) => {
        let wrong = 0, best = null, bestW = -1, solvedModes = 0, last = '';
        Object.values(all).forEach((e) => {
          if (e.task !== t.id) return;
          wrong += e.wrong;
          if (e.solved) solvedModes++;
          if (e.wrong > bestW && e.mode !== 'endlos') { bestW = e.wrong; best = e.mode; }
          if (e.last && e.last > last) last = e.last;
        });
        return { t, wrong, best, score: wrong * 3 - solvedModes };
      }).filter((x) => x.wrong > 0).sort((a, b) => b.score - a.score).slice(0, 12);
      const topErr = Object.entries(errs).sort((a, b) => b[1] - a[1]).map(([k]) => k);
      const modeFor = (x) => {
        let m = x.best || 'endformel';
        if (m === 'ansatz' && !x.t.ansatz) m = 'tippen';
        return m;
      };
      const items = scored.map((x) => ({ task: x.t, mode: modeFor(x) }));
      // Nach dem häufigsten Fehlertyp passende Modi ergänzen
      if (topErr[0] === 'ansatz') ts.filter((t) => t.ansatz && !items.some((i) => i.task === t)).slice(0, 3).forEach((t) => items.push({ task: t, mode: 'ansatz' }));
      if (topErr[0] === 'einheit') shuffle(ts).slice(0, 3).forEach((t) => items.push({ task: t, mode: 'einheiten' }));
      return { items: shuffle(items), hasData: scored.length > 0, topErr: topErr.slice(0, 3), errs };
    },

    // ---------------- Üben
    viewPractice() {
      const s = this.session;
      const root = h('div', { class: 'practice' });
      const endless = s.items === 'endlos';
      const n = endless ? '∞' : s.items.length;
      if (!endless && s.idx >= s.items.length) return this.viewSessionEnd();
      const cur = endless ? { task: null, mode: 'endlos' } : s.items[s.idx];
      const modeName = MODE[cur.mode].name;
      const bar = h('div', { class: 'practice-bar' },
        h('button', { type: 'button', class: 'btn ghost small', onclick: () => this.go('home') }, '← Auswahl'),
        h('div', { class: 'pb-mid' }, h('b', null, (s.mode === 'schwaechen' ? '💪 Schwächen-Training · ' : '') + MODE[cur.mode].icon + ' ' + modeName), h('span', { class: 'muted' }, ' · Aufgabe ' + (s.idx + 1) + (endless ? '' : ' / ' + n) + ' · ' + s.right + ' ohne Fehler')),
        h('button', { type: 'button', class: 'btn ghost small', onclick: () => this.next() }, 'Überspringen →'));
      root.appendChild(bar);
      if (!endless) root.appendChild(h('div', { class: 'progress' }, h('div', { class: 'progress-in', style: 'width:' + Math.round((s.idx / s.items.length) * 100) + '%' })));
      if (s.mode === 'schwaechen' && s.idx === 0) {
        const w = this.weakItems();
        if (w.topErr.length) {
          root.appendChild(h('details', { class: 'card weak-intro', open: true }, h('summary', null, 'Deine häufigsten Fehler'),
            w.topErr.map((k) => h('div', { class: 'weak-err' }, h('b', null, (M.ERR[k] || k) + ' (' + w.errs[k] + '×)'), h('p', null, M.ERR_HELP[k] || '')))));
        }
      }
      const nextBtn = h('button', { type: 'button', class: 'btn primary big', hidden: true, onclick: () => this.next() }, endless ? 'Nächste Formel →' : s.idx + 1 < s.items.length ? 'Nächste Aufgabe →' : 'Zur Auswertung →');
      const done = (clean) => {
        if (s._doneFor === s.idx) return;
        s._doneFor = s.idx;
        s.done++;
        if (clean) s.right++;
        nextBtn.hidden = false;
        setTimeout(() => nextBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 100);
      };
      let content;
      if (endless) {
        if (!s.current) s.current = endlosItem(this.sel.area);
        content = Modes.endlos(null, done, s.current);
      } else content = Modes[cur.mode](cur.task, done);
      root.appendChild(h('div', { class: 'card task' }, content));
      root.appendChild(h('div', { class: 'next-bar' }, nextBtn));
      return root;
    },
    next() {
      const s = this.session;
      s.idx++;
      s.current = null;
      this.render();
    },
    viewSessionEnd() {
      const s = this.session;
      return h('div', { class: 'card end' },
        h('h2', null, '🎉 Runde geschafft!'),
        h('p', null, s.done + ' Aufgaben bearbeitet, davon ' + s.right + ' ohne Fehler.'),
        h('div', { class: 'row gap' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => this.startFromSel() }, 'Noch eine Runde'),
          h('button', { type: 'button', class: 'btn', onclick: () => this.go('home') }, 'Zur Auswahl'),
          h('button', { type: 'button', class: 'btn', onclick: () => this.go('overview') }, 'Fortschritt ansehen')));
    },

    // ---------------- Fortschritt
    viewOverview() {
      const errs = Store.errors();
      const root = h('div', null, h('h1', null, 'Dein Fortschritt'));
      FT.AREAS.forEach((a) => {
        const ts = FT.TASKS.filter((t) => t.area === a.id);
        const solved = ts.filter((t) => Store.taskSummary(t.id).solved).length;
        const card = h('section', { class: 'card' },
          h('div', { class: 'ov-head' }, h('h3', null, a.icon + ' ' + a.name), h('span', { class: 'muted' }, solved + ' / ' + ts.length + ' gelöst')),
          h('div', { class: 'progress' }, h('div', { class: 'progress-in', style: 'width:' + Math.round((solved / ts.length) * 100) + '%' })));
        const tbl = h('table', { class: 'ov' }, h('tr', null, h('th', null, 'Unterthema'), h('th', null, 'gelöst'), h('th', null, 'Versuche'), h('th', null, 'Fehlversuche')));
        Object.entries(a.subs).forEach(([sid, sname]) => {
          const st = ts.filter((t) => t.sub === sid);
          let sol = 0, att = 0, wr = 0;
          st.forEach((t) => { const x = Store.taskSummary(t.id); if (x.solved) sol++; att += x.attempts; wr += x.wrong; });
          tbl.appendChild(h('tr', null, h('td', null, sname), h('td', null, sol + ' / ' + st.length), h('td', null, String(att)), h('td', { class: wr ? 'bad-text' : '' }, String(wr))));
        });
        card.appendChild(tbl);
        const worst = ts.map((t) => ({ t, s: Store.taskSummary(t.id) })).filter((x) => x.s.wrong > 0).sort((x, y) => y.s.wrong - x.s.wrong).slice(0, 3);
        if (worst.length) card.appendChild(h('p', { class: 'small' }, 'Die meisten Fehler: ', worst.map((x, i) => [i ? ', ' : '', h('a', { href: '#practice', onclick: (e) => { e.preventDefault(); this.runSingle(x.t, 'tippen'); } }, x.t.title + ' (' + x.s.wrong + ')')])));
        root.appendChild(card);
      });
      const errList = Object.entries(errs).sort((a, b) => b[1] - a[1]);
      root.appendChild(h('section', { class: 'card' }, h('h3', null, 'Deine Fehlertypen'),
        errList.length ? h('div', null, errList.map(([k, c]) => h('details', { class: 'err-item' }, h('summary', null, h('b', null, M.ERR[k] || k), ' · ' + c + '×'), h('p', null, M.ERR_HELP[k] || ''))),
          h('button', { type: 'button', class: 'btn', onclick: () => { this.sel.mode = 'schwaechen'; this.startFromSel(); } }, '💪 Schwächen-Training starten'))
          : h('p', { class: 'muted' }, 'Noch keine Fehler gespeichert. Leg los!')));
      const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
      fileIn.addEventListener('change', async () => {
        const f = fileIn.files[0];
        if (!f) return;
        try { Store.importJSON(await f.text()); alert('Sicherung importiert. Die Werte wurden zu deinem Lernstand addiert.'); this.render(); }
        catch (e) { alert('Import fehlgeschlagen: ' + e.message); }
      });
      root.appendChild(h('section', { class: 'card' }, h('h3', null, 'Sicherung'),
        h('p', { class: 'muted small' }, Store.state.lastSync ? 'Zuletzt mit Supabase synchronisiert: ' + new Date(Store.state.lastSync).toLocaleString('de-DE') : 'Noch nicht mit Supabase synchronisiert.'),
        h('div', { class: 'row gap' },
          h('button', { type: 'button', class: 'btn', onclick: () => {
            const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
            const a = h('a', { href: URL.createObjectURL(blob), download: 'formel-trainer-lernstand-' + new Date().toISOString().slice(0, 10) + '.json' });
            document.body.appendChild(a); a.click(); a.remove();
          } }, '⬇️ Lernstand exportieren (JSON)'),
          h('button', { type: 'button', class: 'btn', onclick: () => fileIn.click() }, '⬆️ Sicherung importieren'), fileIn)));
      return root;
    },

    // ---------------- Konto
    viewAccount() {
      const root = h('div', null, h('h1', null, 'Konto & Synchronisation'));
      const card = h('section', { class: 'card' });
      root.appendChild(card);
      if (Sync.status === 'unconfigured') {
        card.appendChild(h('p', null, 'Supabase ist noch nicht eingerichtet. Die App speichert deinen Lernstand deshalb nur in diesem Browser.'));
        card.appendChild(h('p', { class: 'muted small' }, 'So richtest du es ein: siehe README → „Supabase einrichten“. Dort trägst du URL und anon-Key in js/config.js ein.'));
        return root;
      }
      if (!Sync.client) { card.appendChild(feedback('bad', Sync.detail || 'Supabase konnte nicht gestartet werden.')); return root; }
      if (Sync.user) {
        card.appendChild(h('p', null, 'Angemeldet als ', h('b', null, Sync.displayName() || 'unbekannt')));
        card.appendChild(h('p', { class: 'muted small' }, 'Status: ' + ($('#syncPill') ? $('#syncPill').textContent : '') + (Sync.detail ? ' (' + Sync.detail + ')' : '') + (Store.state.lastSync ? ' · zuletzt synchronisiert ' + new Date(Store.state.lastSync).toLocaleString('de-DE') : '')));
        card.appendChild(h('div', { class: 'row gap' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => Sync.syncNow() }, '🔄 Jetzt synchronisieren'),
          h('button', { type: 'button', class: 'btn', onclick: async () => { await Sync.signOut(); this.render(); } }, 'Abmelden')));
        // Passwort ändern
        const pw1 = h('input', { type: 'password', class: 'f-input', placeholder: 'neues Passwort (mind. 8 Zeichen)', autocomplete: 'new-password', 'aria-label': 'Neues Passwort' });
        const pw2 = h('input', { type: 'password', class: 'f-input', placeholder: 'neues Passwort wiederholen', autocomplete: 'new-password', 'aria-label': 'Neues Passwort wiederholen' });
        const pmsg = h('div');
        root.appendChild(h('section', { class: 'card' }, h('h3', null, 'Passwort ändern'),
          h('form', { class: 'auth-form', onsubmit: async (ev) => {
            ev.preventDefault();
            pmsg.innerHTML = '';
            if (pw1.value.length < 8) { pmsg.appendChild(feedback('bad', 'Das Passwort braucht mindestens 8 Zeichen.')); return; }
            if (pw1.value !== pw2.value) { pmsg.appendChild(feedback('bad', 'Die beiden Passwörter sind nicht gleich.')); return; }
            try { await Sync.changePassword(pw1.value); pw1.value = ''; pw2.value = ''; pmsg.appendChild(feedback('ok', 'Passwort geändert.')); }
            catch (e) { pmsg.appendChild(feedback('bad', e.message)); }
          } }, pw1, pw2, h('button', { type: 'submit', class: 'btn' }, 'Passwort speichern')), pmsg));
        return root;
      }
      // Nicht angemeldet: Anmelden / Neues Konto
      const mode = this._authMode || 'login';
      const isNew = mode === 'register';
      const name = h('input', { type: 'text', class: 'f-input', placeholder: 'Nutzername', autocomplete: 'username', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Nutzername' });
      const pw = h('input', { type: 'password', class: 'f-input', placeholder: isNew ? 'Passwort (mind. 8 Zeichen)' : 'Passwort', autocomplete: isNew ? 'new-password' : 'current-password', 'aria-label': 'Passwort' });
      const pwr = isNew ? h('input', { type: 'password', class: 'f-input', placeholder: 'Passwort wiederholen', autocomplete: 'new-password', 'aria-label': 'Passwort wiederholen' }) : null;
      const msg = h('div');
      const submit = h('button', { type: 'submit', class: 'btn primary' }, isNew ? 'Konto anlegen' : 'Anmelden');
      const tab = (m, label) => h('button', { type: 'button', class: 'chip' + (mode === m ? ' on' : ''), 'aria-pressed': String(mode === m), onclick: () => { this._authMode = m; this.render(); } }, label);
      card.appendChild(h('p', null, 'Melde dich an, damit dein Lernstand auf PC und Handy gleich ist.'));
      card.appendChild(h('div', { class: 'chips' }, tab('login', 'Anmelden'), tab('register', 'Neues Konto')));
      card.appendChild(h('form', { class: 'auth-form', onsubmit: async (ev) => {
        ev.preventDefault();
        msg.innerHTML = '';
        if (!name.value.trim() || !pw.value) { msg.appendChild(feedback('bad', 'Bitte Nutzername und Passwort eingeben.')); return; }
        if (isNew && pw.value.length < 8) { msg.appendChild(feedback('bad', 'Das Passwort braucht mindestens 8 Zeichen.')); return; }
        if (isNew && pw.value !== pwr.value) { msg.appendChild(feedback('bad', 'Die beiden Passwörter sind nicht gleich.')); return; }
        submit.disabled = true;
        try {
          if (isNew) await Sync.signUp(name.value, pw.value); else await Sync.signInPassword(name.value, pw.value);
          this._authMode = 'login';
          msg.appendChild(feedback('ok', isNew ? 'Konto angelegt, du bist angemeldet!' : 'Angemeldet!'));
        } catch (e) { msg.appendChild(feedback('bad', e.message)); }
        submit.disabled = false;
      } }, name, pw, pwr, submit));
      card.appendChild(msg);
      card.appendChild(h('p', { class: 'muted small' }, isNew
        ? 'Nutzername: 3–30 Zeichen (a–z, Ziffern, . _ -). Merk dir dein Passwort gut (z. B. im Passwort-Manager deines Browsers). Ohne E-Mail-Adresse kann es nicht per Mail zurückgesetzt werden.'
        : 'Noch kein Konto? Tippe oben auf „Neues Konto“. Was du vor dem Anmelden übst, wird beim ersten Login zu deinem Konto hinzugefügt.'));
      return root;
    },

    // ---------------- Hilfe
    viewHelp() {
      const ex = [['v = sqrt(2*e*U_B/m)', 'Wurzel: sqrt( … ) oder √'], ['e/m = 2U/(B^2 r^2)', 'Malpunkt darf fehlen, Hochzahl mit ^'], ['C = ε_0*ε_r*A/d', 'Griechisch über die Symbolleiste oder eps0, epsr'], ['t = -R*C*ln(Q/Q_0)', 'Logarithmus: ln( … )'], ['Q = Q_0*exp(-t/(R*C))', 'e-Funktion: exp( … ) oder e^( … )'], ['W = 1/2*C*U^2', 'Brüche mit /, Klammern setzen!']];
      return h('div', null, h('h1', null, 'Hilfe'),
        h('section', { class: 'card' }, h('h3', null, 'So gibst du Formeln ein'),
          h('table', { class: 'help' }, ex.map(([a, b]) => h('tr', null, h('td', null, h('code', null, a)), h('td', null, T(M.texEq(M.parse(a, M.makeCtx(Object.keys(SYM).filter((id) => ['v', 'e', 'U_B', 'm', 'U', 'B', 'r', 'C', 'eps0', 'epsr', 'A', 'd', 't', 'R', 'Q', 'Q_0', 'W'].includes(id))))))), h('td', { class: 'muted small' }, b)))),
          h('ul', null,
            h('li', null, 'Indizes mit Unterstrich: U_B, v_0, E_kin, W_A. Bei Zahl-Indizes geht auch v0, Q0.'),
            h('li', null, 'Achtung: a/bc bedeutet (a/b)·c. Setz Klammern für den Nenner: a/(b*c). Die Vorschau zeigt dir, wie die App es versteht.'),
            h('li', null, 'Unter dem Eingabefeld findest du alle Größen der Aufgabe als Buttons. Antippen fügt sie ein.'),
            h('li', null, 'Die Prüfung ist großzügig: Jede mathematisch gleichwertige Schreibweise wird als richtig erkannt.'))),
        h('section', { class: 'card' }, h('h3', null, 'Die Modi'), h('ul', null, MODES.map((m) => h('li', null, h('b', null, m.icon + ' ' + m.name + ': '), m.desc)))),
        h('section', { class: 'card' }, h('h3', null, 'Speichern & Offline'), h('p', null, 'Dein Lernstand wird immer sofort in diesem Browser gespeichert. Bist du angemeldet, wird er zusätzlich mit Supabase synchronisiert, auch nachträglich, wenn du offline geübt hast. Die App funktioniert nach dem ersten Laden auch ohne Internet.')),
        h('section', { class: 'card' }, h('h3', null, 'Hinweis zu den Inhalten'), h('p', { class: 'muted small' }, 'Die Aufgaben orientieren sich am niedersächsischen Kerncurriculum Physik (eA). Maßgeblich für dein Abitur sind die offiziellen Hinweise zum Zentralabitur 2028 und die Vorgaben deiner Schule.')));
    }
  };

  FT.App = App;
  FT.Modes = Modes;
  FT.MODES = MODES;
  FT._endlosItem = endlosItem;
  FT._buildPool = buildPool;
  document.addEventListener('DOMContentLoaded', () => App.init());
})(window.FT);
