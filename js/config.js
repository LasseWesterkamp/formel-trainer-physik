/* Supabase-Verbindung.
 * Trage hier die Werte aus deinem Supabase-Projekt ein (Project Settings → API / Data API):
 *   SUPABASE_URL      = "Project URL", z. B. https://abcdefghijkl.supabase.co
 *   SUPABASE_ANON_KEY = der öffentliche Schlüssel: "anon public" (Legacy) bzw. "Publishable key" (sb_publishable_…)
 *
 * WICHTIG: Hier NIEMALS den service_role- oder Secret-Key (sb_secret_…) eintragen!
 * Der anon/publishable-Key darf öffentlich sein: Er erlaubt nur, was die Row-Level-Security-Regeln
 * aus supabase/schema.sql zulassen (jeder sieht nur seine eigenen Daten).
 *
 * Bleiben die Felder leer, läuft die App einfach nur lokal (Fortschritt im Browser gespeichert).
 */
window.FT_CONFIG = {
  SUPABASE_URL: 'https://bxhadisosjjkcpbduurf.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_juk8uqhEq1AAYbmbyu9jHg_Fh88ItXn'
};
