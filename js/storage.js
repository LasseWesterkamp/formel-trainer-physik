/* Lernstand: lokal (localStorage) + Synchronisation mit Supabase.
 * Modell: remote = letzter bekannter Serverstand, pending = noch nicht hochgeladene Änderungen (Deltas).
 * Anzeige = remote + pending. So gehen offline gemachte Versuche nie verloren und werden beim
 * nächsten Sync addiert („gelöst“ bleibt gelöst). */
window.FT = window.FT || {};
(function (FT) {
  'use strict';
  const KEY = window.FT_STORE_KEY || 'ft_state_v1'; // der Selbsttest nutzt einen eigenen Schlüssel

  function emptyState() {
    return {
      v: 1,
      remote: { prog: {}, err: {} },
      pending: { prog: {}, err: {} },
      settings: { theme: 'auto', lastSel: null, updatedAt: null },
      settingsDirty: false,
      lastSync: null,
      userId: null
    };
  }

  const Store = {
    state: emptyState(),
    listeners: [],
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) this.state = Object.assign(emptyState(), JSON.parse(raw));
      } catch (e) { console.warn('Lernstand konnte nicht gelesen werden', e); }
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { console.warn('Speichern fehlgeschlagen', e); }
      this.listeners.forEach((fn) => fn());
    },
    onChange(fn) { this.listeners.push(fn); },

    key: (task, mode) => task + '|' + mode,
    entry(task, mode) {
      const k = this.key(task, mode);
      const r = this.state.remote.prog[k] || { solved: false, attempts: 0, wrong: 0, last: null };
      const p = this.state.pending.prog[k];
      if (!p) return Object.assign({}, r);
      return {
        solved: r.solved || p.solved,
        attempts: r.attempts + p.attempts,
        wrong: r.wrong + p.wrong,
        last: [r.last, p.last].filter(Boolean).sort().pop() || null
      };
    },
    // Alle Einträge (zusammengeführt) als Map key → Eintrag
    all() {
      const keys = new Set(Object.keys(this.state.remote.prog).concat(Object.keys(this.state.pending.prog)));
      const out = {};
      keys.forEach((k) => { const [t, m] = k.split('|'); out[k] = Object.assign({ task: t, mode: m }, this.entry(t, m)); });
      return out;
    },
    taskSummary(taskId) {
      let solved = false, attempts = 0, wrong = 0, last = null;
      Object.values(this.all()).forEach((e) => {
        if (e.task !== taskId) return;
        solved = solved || e.solved; attempts += e.attempts; wrong += e.wrong;
        if (e.last && (!last || e.last > last)) last = e.last;
      });
      return { solved, attempts, wrong, last };
    },
    errors() {
      const out = Object.assign({}, this.state.remote.err);
      Object.entries(this.state.pending.err).forEach(([t, c]) => { out[t] = (out[t] || 0) + c; });
      return out;
    },
    // Ein Versuch: correct = richtig/falsch, solved = Aufgabe in diesem Modus abgeschlossen
    record(task, mode, { correct, solved, errType }) {
      const k = this.key(task, mode);
      const p = this.state.pending.prog[k] || (this.state.pending.prog[k] = { solved: false, attempts: 0, wrong: 0, last: null });
      p.attempts += 1;
      if (!correct) p.wrong += 1;
      if (solved) p.solved = true;
      p.last = new Date().toISOString();
      if (errType && errType !== 'syntax') this.state.pending.err[errType] = (this.state.pending.err[errType] || 0) + 1;
      this.save();
      if (FT.Sync) FT.Sync.schedule();
    },
    setSetting(k, v) {
      this.state.settings[k] = v;
      this.state.settings.updatedAt = new Date().toISOString();
      this.state.settingsDirty = true;
      this.save();
      if (FT.Sync) FT.Sync.schedule();
    },
    hasPending() {
      return Object.keys(this.state.pending.prog).length > 0 || Object.keys(this.state.pending.err).length > 0 || this.state.settingsDirty;
    },
    exportJSON() {
      return JSON.stringify({ app: 'formel-trainer-physik', exportedAt: new Date().toISOString(), progress: this.all(), errors: this.errors(), settings: this.state.settings }, null, 2);
    },
    // Import: wird als ausstehende Änderung addiert (gelöst bleibt gelöst)
    importJSON(text) {
      const data = JSON.parse(text);
      if (!data || data.app !== 'formel-trainer-physik') throw new Error('Das ist keine Sicherung des Formel-Trainers.');
      Object.values(data.progress || {}).forEach((e) => {
        if (!e.task || !e.mode) return;
        const k = this.key(e.task, e.mode);
        const p = this.state.pending.prog[k] || (this.state.pending.prog[k] = { solved: false, attempts: 0, wrong: 0, last: null });
        p.solved = p.solved || !!e.solved;
        p.attempts += Math.max(0, e.attempts | 0);
        p.wrong += Math.max(0, e.wrong | 0);
        p.last = [p.last, e.last].filter(Boolean).sort().pop() || null;
      });
      Object.entries(data.errors || {}).forEach(([t, c]) => { this.state.pending.err[t] = (this.state.pending.err[t] || 0) + Math.max(0, c | 0); });
      this.save();
      if (FT.Sync) FT.Sync.schedule();
    }
  };

  // ------------------------------------------------------------------ Supabase-Sync
  const Sync = {
    client: null,
    user: null,
    status: 'local', // unconfigured | local | offline | syncing | synced | pending | error
    detail: '',
    timer: null,
    busy: false,
    listeners: [],
    onStatus(fn) { this.listeners.push(fn); },
    setStatus(s, detail) { this.status = s; this.detail = detail || ''; this.listeners.forEach((fn) => fn(s)); },

    init(clientFactory) {
      const cfg = window.FT_CONFIG || {};
      const factory = clientFactory || (window.supabase && window.supabase.createClient);
      if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || !factory) {
        this.setStatus('unconfigured');
        return;
      }
      if (/service_role|sb_secret_/.test(cfg.SUPABASE_ANON_KEY)) {
        this.setStatus('error', 'In js/config.js steht ein geheimer Schlüssel! Bitte sofort durch den anon/publishable-Key ersetzen und den Secret-Key in Supabase neu erzeugen.');
        return;
      }
      this.client = factory(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      this.client.auth.onAuthStateChange((_ev, session) => {
        const u = session ? session.user : null;
        const changed = (u && u.id) !== (this.user && this.user.id);
        this.user = u;
        if (u && Store.state.userId && Store.state.userId !== u.id) {
          // anderes Konto: fremden Serverstand verwerfen (eigene lokale Deltas bleiben)
          Store.state.remote = { prog: {}, err: {} };
        }
        if (u) { Store.state.userId = u.id; Store.save(); }
        if (changed && u) this.syncNow();
        this.refreshStatus();
      });
      this.client.auth.getSession().then(({ data }) => {
        this.user = data && data.session ? data.session.user : null;
        if (this.user) this.syncNow(); else this.refreshStatus();
      });
      window.addEventListener('online', () => this.syncNow());
      window.addEventListener('offline', () => this.refreshStatus());
      setInterval(() => { if (this.user && navigator.onLine) this.syncNow(); }, 60000);
    },
    refreshStatus() {
      if (!this.client) return;
      if (!this.user) return this.setStatus('local');
      if (!navigator.onLine) return this.setStatus('offline');
      if (this.busy) return this.setStatus('syncing');
      this.setStatus(Store.hasPending() ? 'pending' : 'synced');
    },
    schedule() {
      if (!this.client) return;
      this.refreshStatus();
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.syncNow(), 1500);
    },
    async syncNow() {
      if (!this.client || !this.user || this.busy) return;
      if (!navigator.onLine) return this.setStatus('offline');
      this.busy = true;
      this.setStatus('syncing');
      const st = Store.state;
      // Ausstehendes „einfrieren“, damit neue Versuche während des Syncs nicht verloren gehen
      const sentProg = st.pending.prog, sentErr = st.pending.err;
      st.pending = { prog: {}, err: {} };
      const restore = () => {
        Object.entries(sentProg).forEach(([k, v]) => {
          const p = st.pending.prog[k];
          if (!p) st.pending.prog[k] = v;
          else { p.attempts += v.attempts; p.wrong += v.wrong; p.solved = p.solved || v.solved; p.last = [p.last, v.last].filter(Boolean).sort().pop(); }
        });
        Object.entries(sentErr).forEach(([t, c]) => { st.pending.err[t] = (st.pending.err[t] || 0) + c; });
      };
      try {
        const items = Object.entries(sentProg).map(([k, v]) => {
          const [task_id, mode] = k.split('|');
          return { task_id, mode, attempts: v.attempts, wrong: v.wrong, solved: v.solved, last_at: v.last };
        });
        const errs = Object.entries(sentErr).map(([error_type, count]) => ({ error_type, count }));
        if (items.length || errs.length) {
          const { error } = await this.client.rpc('sync_progress', { p_items: items, p_errors: errs });
          if (error) throw error;
        }
        // Einstellungen: lokal geändert → hochladen, sonst neueren Serverstand übernehmen
        if (st.settingsDirty) {
          const { error } = await this.client.from('settings').upsert({ user_id: this.user.id, data: st.settings, updated_at: st.settings.updatedAt || new Date().toISOString() });
          if (error) throw error;
          st.settingsDirty = false;
        } else {
          const { data, error } = await this.client.from('settings').select('data, updated_at').maybeSingle();
          if (error) throw error;
          if (data && data.data && (!st.settings.updatedAt || data.updated_at > st.settings.updatedAt)) {
            st.settings = Object.assign({}, st.settings, data.data, { updatedAt: data.updated_at });
            if (FT.App && FT.App.applyTheme) FT.App.applyTheme();
          }
        }
        const prog = await this.client.from('progress').select('task_id, mode, solved, attempts, wrong, last_at');
        if (prog.error) throw prog.error;
        const er = await this.client.from('error_stats').select('error_type, count');
        if (er.error) throw er.error;
        st.remote = { prog: {}, err: {} };
        (prog.data || []).forEach((r) => { st.remote.prog[r.task_id + '|' + r.mode] = { solved: r.solved, attempts: r.attempts, wrong: r.wrong, last: r.last_at }; });
        (er.data || []).forEach((r) => { st.remote.err[r.error_type] = r.count; });
        st.lastSync = new Date().toISOString();
        this.busy = false;
        Store.save();
        this.refreshStatus();
      } catch (e) {
        console.warn('Sync fehlgeschlagen', e);
        restore();
        this.busy = false;
        Store.save();
        this.setStatus(navigator.onLine ? 'error' : 'offline', e && e.message ? e.message : String(e));
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.syncNow(), 30000);
      }
    },
    // ---- Login mit Nutzername + Passwort ----
    // Supabase braucht intern eine E-Mail-Adresse. Aus dem Nutzernamen wird eine Pseudo-Adresse
    // mit der reservierten Endung .invalid gebaut, es werden also nie E-Mails verschickt.
    // Wer eine echte E-Mail-Adresse eingibt, kann sich auch damit anmelden.
    userDomain() { return (window.FT_CONFIG && window.FT_CONFIG.USERNAME_DOMAIN) || 'nutzer.formel-trainer.invalid'; },
    normalizeName(name) { return String(name || '').trim().toLowerCase(); },
    toEmail(name) {
      const n = this.normalizeName(name);
      if (n.includes('@')) return n;
      if (!/^[a-z0-9._-]{3,30}$/.test(n)) {
        throw new Error('Der Nutzername muss 3–30 Zeichen lang sein und darf nur Buchstaben a–z, Ziffern, Punkt, Minus und Unterstrich enthalten (keine Umlaute, keine Leerzeichen).');
      }
      return n + '@' + this.userDomain();
    },
    displayName() {
      if (!this.user) return '';
      const meta = this.user.user_metadata || {};
      if (meta.username) return meta.username;
      const em = this.user.email || '';
      return em.endsWith('@' + this.userDomain()) ? em.split('@')[0] : em;
    },
    translateAuthError(error) {
      const m = (error && error.message) || String(error);
      if (/invalid login credentials/i.test(m)) return new Error('Nutzername oder Passwort ist falsch.');
      if (/already registered|already exists/i.test(m)) return new Error('Diesen Nutzernamen gibt es schon. Wähle einen anderen oder melde dich an.');
      if (/email not confirmed/i.test(m)) return new Error('Supabase verlangt noch eine E-Mail-Bestätigung. Schalte in Supabase unter Authentication → Sign In / Providers → Email die Option „Confirm email“ aus (siehe README).');
      if (/password should be|weak password|at least/i.test(m)) return new Error('Das Passwort ist zu kurz oder zu schwach. Nimm mindestens 8 Zeichen.');
      if (/invalid.*email|email.*invalid/i.test(m)) return new Error('Supabase lehnt die interne Adresse ab (' + m + '). Bitte melde das, oder gib statt des Nutzernamens eine echte E-Mail-Adresse ein.');
      if (/rate limit|too many/i.test(m)) return new Error('Zu viele Versuche. Warte kurz und probiere es dann noch einmal.');
      if (/signups not allowed|signup.*disabled/i.test(m)) return new Error('Neue Konten sind in Supabase gerade deaktiviert (Authentication → Sign In / Providers → „Allow new users to sign up“).');
      return new Error(m);
    },
    async signUp(name, password) {
      const email = this.toEmail(name);
      const { data, error } = await this.client.auth.signUp({ email, password, options: { data: { username: this.normalizeName(name) } } });
      if (error) throw this.translateAuthError(error);
      if (!data || !data.session) {
        throw new Error('Das Konto wurde angelegt, aber Supabase verlangt noch eine E-Mail-Bestätigung. Schalte in Supabase unter Authentication → Sign In / Providers → Email die Option „Confirm email“ aus und melde dich dann einfach an.');
      }
    },
    async signInPassword(name, password) {
      const email = this.toEmail(name);
      const { error } = await this.client.auth.signInWithPassword({ email, password });
      if (error) throw this.translateAuthError(error);
    },
    async changePassword(password) {
      const { error } = await this.client.auth.updateUser({ password });
      if (error) throw this.translateAuthError(error);
    },
    async signOut() {
      await this.syncNow();
      await this.client.auth.signOut();
      this.user = null;
      // Der zuletzt bekannte Stand bleibt sichtbar. Meldet sich ein ANDERES Konto an,
      // wird er verworfen (siehe onAuthStateChange).
      Store.save();
      this.refreshStatus();
    }
  };

  FT.Store = Store;
  FT.Sync = Sync;
})(window.FT);
