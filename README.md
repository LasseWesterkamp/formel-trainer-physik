# Formel-Trainer Physik

Interaktive Web-App zum Üben von **Herleiten, Einsetzen & Kürzen, Umstellen und Einheitenprüfen** für den Physik-LK in Niedersachsen (Zentralabitur 2028, erhöhtes Anforderungsniveau).

- **59 Aufgaben** aus allen Abi-Themen, davon 32 zu Felder & Elektrik: E-Feld & Kondensator, Bewegung im E-Feld, Magnetfeld & Lorentzkraft, Induktion, Schwingungen & Wellen, Interferenz, Photoeffekt, Materiewellen, Atomhülle, Atomkern
- **8 Übungsmodi:** Ansatz finden · Schritte selbst tippen · Schritte auswählen · Schritte sortieren · Nur Endformel · Einheiten-Check · Endlos-Umstellen · Schwächen-Training
- **Formeleingabe** mit Symbolleiste, Größen-Buttons und Live-Vorschau
- **Mathematische Prüfung** direkt im Browser: Jede gleichwertige Schreibweise wird erkannt, typische Fehler werden benannt (Kehrwert, Wurzel vergessen, Faktor 2, Vorzeichen …)
- **Lernstand** wird lokal gespeichert und nach dem Login (E-Mail-Link) mit **Supabase** synchronisiert, also auf PC und Handy gleich
- Läuft als statische Seite auf **GitHub Pages**, auch offline nutzbar

---

## Inhalt

1. [App benutzen](#1-app-benutzen)
2. [Supabase einrichten (Lernstand speichern)](#2-supabase-einrichten)
3. [Auf GitHub Pages veröffentlichen](#3-auf-github-pages-veröffentlichen)
4. [Neue Aufgaben ergänzen](#4-neue-aufgaben-ergänzen)
5. [Testen](#5-testen)
6. [Sicherheit: Warum der anon-Key öffentlich sein darf](#6-sicherheit)
7. [Aufbau des Projekts](#7-aufbau-des-projekts)

---

## 1. App benutzen

1. Wähle auf der Startseite **Themenbereich → Unterthema → Schwierigkeit → Übungsmodus** und tippe auf **„Los geht’s“**.
2. Formeln gibst du so ein, wie du sie schreiben würdest:

   | Eingabe | bedeutet |
   |---|---|
   | `v = sqrt(2*e*U_B/m)` oder `v = √(2eU_B/m)` | Wurzel |
   | `B^2` oder `B²` | Hochzahl |
   | `e/m = 2U/(B^2 r^2)` | Malpunkt darf fehlen |
   | `ε_0`, `eps0`, `μ_0`, `mu0`, `λ`, `lambda`, `ω`, `Δt`, `dt` | griechische Buchstaben |
   | `U_B`, `v_0`, `E_kin`, `W_A` | Indizes mit Unterstrich |
   | `ln(Q/Q_0)`, `exp(-t/(R*C))` oder `e^(-t/(R*C))` | Logarithmus, e-Funktion |

   **Achtung:** `a/bc` bedeutet `(a/b)·c`. Den Nenner also in Klammern setzen: `a/(b*c)`. Die Vorschau unter dem Eingabefeld zeigt dir immer, wie die App deine Eingabe versteht.
3. Unter dem Eingabefeld findest du alle Größen der Aufgabe als Buttons. Am Handy musst du dann kaum tippen.
4. **💡 Tipps** kommen gestuft: erst ein kleiner Hinweis, dann ein konkreter, dann der komplette nächste Schritt.
5. Unter **📊 Fortschritt** siehst du, wie viel du pro Thema gelöst hast und welche Fehlertypen du am häufigsten machst. Dort kannst du den Lernstand auch als JSON-Datei sichern.
6. **Am Handy wie eine App:** Öffne die Seite im Browser und wähle „Zum Home-Bildschirm hinzufügen“ (iPhone: Teilen-Symbol, Android: Menü ⋮).

---

## 2. Supabase einrichten

Ohne Supabase funktioniert die App auch, sie speichert dann nur im jeweiligen Browser. Für denselben Stand auf PC und Handy brauchst du ein (kostenloses) Supabase-Projekt. Das dauert etwa 10 Minuten.

### 2.1 Projekt anlegen
1. Geh auf **https://supabase.com** → **Start your project** → mit GitHub oder E-Mail anmelden.
2. **New project** anklicken.
   - *Name:* z. B. `formel-trainer`
   - *Database Password:* auf **Generate a password** klicken und das Passwort an einem sicheren Ort speichern. Du brauchst es für die App nicht, aber vielleicht später.
   - *Region:* **Central EU (Frankfurt)**
   - **Create new project** klicken und 1–2 Minuten warten, bis das Projekt fertig ist.

### 2.2 Datenbank-Tabellen anlegen (SQL ausführen)
1. Links in der Seitenleiste auf **SQL Editor** klicken (Symbol `>_`).
2. Oben auf **+ New query** (bzw. „New SQL snippet“) klicken.
3. Die Datei [`supabase/schema.sql`](supabase/schema.sql) aus diesem Projekt öffnen, **alles markieren (Strg+A), kopieren (Strg+C)** und im SQL Editor **einfügen (Strg+V)**.
4. Unten rechts auf **Run** klicken (oder Strg+Enter).
5. Unten erscheint eine kleine Tabelle mit `progress`, `error_stats`, `settings` und jeweils **`rls_aktiv = true`**. Dann hat alles geklappt.
   Falls Supabase vor „destruktiven Operationen“ warnt (wegen `drop policy if exists`): Das ist harmlos, bestätige mit **Run this query**.

### 2.3 Schlüssel in die App eintragen
1. Links unten auf **Project Settings** (Zahnrad) klicken, dann auf **API Keys** bzw. **Data API**.
2. Du brauchst zwei Werte:
   - **Project URL**, z. B. `https://abcdefghijkl.supabase.co` (unter *Data API* bzw. ganz oben auf der Projektseite)
   - den **öffentlichen Schlüssel**: entweder **Publishable key** (beginnt mit `sb_publishable_…`) oder im Reiter *Legacy API Keys* der Schlüssel **`anon` `public`** (beginnt mit `eyJ…`)
3. Öffne [`js/config.js`](js/config.js) und trage beide Werte ein:
   ```js
   window.FT_CONFIG = {
     SUPABASE_URL: 'https://abcdefghijkl.supabase.co',
     SUPABASE_ANON_KEY: 'sb_publishable_…'
   };
   ```
4. ⚠️ **Niemals** den `service_role`-Key oder einen **Secret key** (`sb_secret_…`) eintragen! Die App weigert sich zwar, damit zu starten, aber der Schlüssel wäre dann schon öffentlich auf GitHub. Sollte das doch passieren: In Supabase sofort einen neuen Secret Key erzeugen und den alten löschen.

### 2.4 Login per E-Mail-Link einstellen (Redirect-URL)
Der Login-Link in der E-Mail muss wieder zu deiner App führen.
1. Links auf **Authentication** klicken, dann auf **URL Configuration** (unter *Configuration*).
2. **Site URL:** deine GitHub-Pages-Adresse eintragen, z. B. `https://DEIN-GITHUB-NAME.github.io/formel-trainer-physik/` → **Save**.
3. **Redirect URLs** → **Add URL** und dieselbe Adresse noch einmal eintragen, am besten mit Stern am Ende:
   `https://DEIN-GITHUB-NAME.github.io/formel-trainer-physik/**` → **Save URLs**.
4. Zum lokalen Testen kannst du zusätzlich `http://127.0.0.1:8321/**` hinzufügen.
5. Unter **Authentication → Sign In / Providers → Email** sollte **Enable Email provider** an sein (Standard).

**Optional: Code statt Link.** Wenn sich die App am Handy als „Home-Bildschirm-App“ in einem eigenen Fenster öffnet, landet der Link manchmal im normalen Browser. Dann hilft ein 6-stelliger Code:
**Authentication → Emails (Templates) → Magic Link** öffnen und in den Text der E-Mail zusätzlich `Dein Code: {{ .Token }}` einfügen → **Save**. Den Code kannst du in der App unter **Konto** eingeben.

> Hinweis: Der eingebaute E-Mail-Versand von Supabase ist für kleine Projekte gedacht und auf wenige Mails pro Stunde begrenzt. Für eine einzelne Person reicht das völlig. Kommt keine Mail an, schau im Spam-Ordner nach und warte ein paar Minuten.

### 2.5 Login mit Nutzername + Passwort (wichtig!)
Die App meldet dich mit **Nutzername und Passwort** an. Intern wird daraus eine Pseudo-Adresse wie `name@nutzer.formel-trainer.invalid`, es werden nie E-Mails verschickt. Damit das klappt:
1. In Supabase links auf **Authentication** → **Sign In / Providers** → **Email** klicken.
2. **Enable Email provider** muss an sein.
3. **Confirm email** AUS schalten → **Save**.
4. Optional: **Minimum password length** auf 8 setzen.

Abschnitt 2.4 (Login-Link / Redirect-URL) brauchst du damit nicht mehr. Achtung: Ohne echte E-Mail kann ein vergessenes Passwort nicht per Mail zurückgesetzt werden. Speichere es also im Passwort-Manager. Wer mag, kann statt des Nutzernamens auch eine echte E-Mail-Adresse eingeben.

### 2.6 Ausprobieren
1. App öffnen → **👤 Konto** → **Neues Konto** → Nutzername + Passwort → **Konto anlegen**. Oben rechts steht danach **✅ gespeichert**.
2. Eine Aufgabe lösen, dann am Handy unter **👤 Konto** → **Anmelden** mit denselben Daten einloggen: Unter **📊 Fortschritt** steht derselbe Stand.

**Was die Statusanzeige oben rechts bedeutet:**
| Anzeige | Bedeutung |
|---|---|
| 💾 nur lokal | Supabase ist (noch) nicht eingerichtet |
| 👤 nicht angemeldet | Supabase ist eingerichtet, du bist nicht eingeloggt, gespeichert wird lokal |
| ⏳ wird gespeichert / 🔄 synchronisiere… | Änderungen werden gerade hochgeladen |
| ✅ gespeichert | Alles liegt in Supabase |
| 📴 offline | Kein Internet: Es wird lokal weitergespeichert und später automatisch synchronisiert |
| ⚠️ Sync-Fehler | Fehler (Details beim Darüberfahren). Neuer Versuch alle 30 s, nichts geht verloren |

---

## 3. Auf GitHub Pages veröffentlichen

> **Öffentlich oder privat?** Mit einem kostenlosen GitHub-Konto funktioniert GitHub Pages nur bei **öffentlichen** Repositories. Für private Repos mit Pages braucht man GitHub Pro (für Schüler kostenlos über das [GitHub Student Developer Pack](https://education.github.com/pack)). Die *Webseite* selbst ist bei GitHub Pages immer öffentlich erreichbar. Dein Lernstand ist trotzdem privat: Er liegt in Supabase und ist durch Login und RLS geschützt.

### 3.1 Repository hochladen
Wenn Claude das für dich erledigt hat, kannst du zu 3.2 springen. Sonst in diesem Ordner im Terminal:
```bash
gh repo create formel-trainer-physik --public --source=. --push
```
(ohne GitHub-CLI: auf github.com **New repository** → Name `formel-trainer-physik` → **Create repository**, dann die dort angezeigten Befehle „…or push an existing repository from the command line“ ausführen)

### 3.2 GitHub Pages einschalten
1. Auf github.com dein Repository `formel-trainer-physik` öffnen.
2. Oben auf **⚙️ Settings** klicken.
3. Links in der Seitenleiste unter *Code and automation* auf **Pages** klicken.
4. Bei **Build and deployment → Source** die Option **Deploy from a branch** wählen.
5. Bei **Branch** `main` und Ordner **`/ (root)`** auswählen → **Save**.
6. Nach 1–2 Minuten oben auf der Seite neu laden. Dort steht *„Your site is live at https://DEIN-GITHUB-NAME.github.io/formel-trainer-physik/“*. Das ist deine App-Adresse.
7. Diese Adresse in Supabase als Site URL und Redirect URL eintragen (siehe 2.4).

**Änderungen veröffentlichen:** Einfach committen und pushen (`git push`). GitHub Pages aktualisiert sich nach ein bis zwei Minuten. Danach einmal neu laden. Die App lädt ihre eigenen Dateien immer zuerst aus dem Netz und nutzt den Offline-Cache nur ohne Internet.

---

## 4. Neue Aufgaben ergänzen

Alle Aufgaben stehen in [`data/aufgaben.js`](data/aufgaben.js). Kopiere eine bestehende Aufgabe und passe sie an:

```js
{
  id: 'fe13',                         // eindeutig, später nie wieder ändern!
  area: 'felder', sub: 'efeld',       // Themenbereich / Unterthema (siehe FT.AREAS oben in der Datei)
  diff: 2,                            // 1 leicht, 2 mittel, 3 schwer
  title: 'Kurzer Titel',
  context: 'Situation in 1–2 Sätzen. Was ist gegeben, was gesucht?',
  syms: ['Q', 'C', 'U'],              // ALLE Größen der Aufgabe (IDs aus js/symbols.js)
  derive: [['Q', 'C*U']],             // physikalisches Modell: welche Größe ergibt sich woraus?
  given: ['Q = C*U'],                 // Ausgangsformeln (werden angezeigt und geprüft)
  target: { lhs: 'U', text: 'Spannung U' },
  steps: [                            // Lösungsweg: [Gleichung, Begründung]
    ['U = Q/C', 'beide Seiten : C']
  ],
  hints: ['Kleiner Hinweis', 'Konkreter Hinweis'],
  why: 'Physik-Erklärung: Warum setzt man so an?',
  ansatz: {                           // optional, für den Modus „Ansatz finden“
    ok: 'Richtiger Ansatz', okWhy: 'Warum er stimmt',
    wrong: [['Falscher Ansatz 1', 'Warum er falsch ist'], ['Falscher Ansatz 2', 'Warum …']]
  }
}
```

**Regeln:**
- `derive` beschreibt, welche Größen sich aus den anderen ergeben. Alle anderen Größen in `syms` werden für die Prüfung zufällig gewählt. Jede Gleichung in `given` und `steps` muss mit diesem Modell stimmen.
- Der letzte Schritt muss die Form `Ziel = Ausdruck` haben. Rechts dürfen nur noch die Größen stehen, die am Ende erlaubt sein sollen.
- Gibt es ein Formelzeichen noch nicht, ergänze es in [`js/symbols.js`](js/symbols.js) mit `def(id, LaTeX, [Eingabe-Aliase], Einheit, Name)`.
- Fehler-Optionen für „Schritte auswählen“ werden automatisch erzeugt (Kehrwert, Wurzel vergessen, falsche Bruchseite, Vorzeichen …). Eigene kannst du als drittes Element eines Schritts angeben: `['U = Q/C', 'beide Seiten : C', [['U = C/Q', 'Kehrwert!']]]`.
- **Danach immer den Selbsttest laufen lassen** (siehe 5.). Er findet Tipp- und Rechenfehler in neuen Aufgaben sofort.

---

## 5. Testen

**Selbsttest:** Öffne `test.html` (Link unten auf der Startseite: „Selbsttest“). Er prüft automatisch:
- jede Aufgabe: Ausgangsformeln, jeder Lösungsschritt (mathematisch und Einheiten), Endformel, Ablehnung falscher Endformeln, mindestens zwei echte Fehler-Optionen pro Schritt, Ansatz-Daten
- Formel-Parser und Fehlerdiagnose an Beispielen
- den Endlos-Modus: jede automatisch umgestellte Formel
- die Sync-Logik mit einem simulierten Supabase-Server (zwei Geräte, offline üben, Netzfehler, Einstellungen, Export/Import)

**Lokal starten** (Python ist auf den meisten Rechnern vorhanden):
```bash
python -m http.server 8321
```
Dann im Browser http://127.0.0.1:8321 öffnen. Den Offline-Cache aktivierst du lokal mit `?sw=1` hinten an der Adresse.

**Mit echtem Supabase testen (Checkliste für dich):**
1. Am PC anmelden, eine Aufgabe lösen. Oben rechts steht **✅ gespeichert**.
2. In Supabase → **Table Editor** → `progress`: Dort steht eine Zeile mit deiner Aufgabe.
3. Seite neu laden: Der Fortschritt ist noch da.
4. Am Handy mit derselben E-Mail anmelden: Unter **📊 Fortschritt** steht derselbe Stand.
5. Am Handy den Flugmodus einschalten, eine Aufgabe üben (Status **📴 offline**), Flugmodus aus. Nach ein paar Sekunden steht dort **✅ gespeichert**, und am PC ist der Versuch nach dem Neuladen sichtbar.
6. RLS-Test: In Supabase → **SQL Editor** ausführen: `select count(*) from progress;`. Als Admin siehst du alle Zeilen, in der App sieht jedes Konto nur seine eigenen. Ein zweites Test-Konto (andere E-Mail) startet in der App bei 0.

---

## 6. Sicherheit

- Der **anon/publishable-Key** ist dafür gedacht, im Browser zu stehen. Jeder, der die Webseite öffnet, kann ihn sehen. Er ist wie die Adresse eines Hauses: Damit kommt man zur Tür, aber nicht hinein.
- Die eigentliche Sicherung ist **Row Level Security (RLS)**: Die Regeln in `supabase/schema.sql` erlauben jedem angemeldeten Konto nur die Zeilen mit der eigenen `user_id`. Nicht angemeldete Besucher bekommen gar keinen Zugriff.
- Der **service_role- bzw. Secret-Key** umgeht RLS komplett. Er darf **nie** ins Repository, in den Browser oder in einen Chat.
- `.gitignore` schließt `.env`-Dateien aus. Vor jedem Push prüfen: `git grep -n "service_role\|sb_secret_"` darf nichts finden.

---

## 7. Aufbau des Projekts

```
index.html              Startseite der App
css/style.css           Gestaltung (hell/dunkel, Handy/PC)
js/config.js            Supabase-URL und öffentlicher Schlüssel
js/symbols.js           alle Formelzeichen mit Eingabe-Aliasen und Einheiten
js/mathcore.js          Formel-Engine: Parser, numerische Prüfung, Fehlerdiagnose, Einheiten, Umstell-Löser
js/storage.js           Lernstand lokal + Synchronisation mit Supabase
js/app.js               Oberfläche und die 8 Übungsmodi
data/aufgaben.js        die Aufgabensammlung
supabase/schema.sql     Datenbank-Tabellen, RLS-Regeln, Sync-Funktion
sw.js, manifest.webmanifest, icon.svg   Offline-Betrieb und „App“ am Home-Bildschirm
test.html, js/selftest.js               automatischer Selbsttest
```

**Wie die Prüfung funktioniert:** Für jede Aufgabe gibt es ein kleines physikalisches Modell (`derive`). Die App setzt mehrmals zufällige, passende Zahlen für alle Größen ein und prüft, ob deine Gleichung bei allen Stichproben stimmt. So wird jede gleichwertige Umformung akzeptiert. Zusätzlich prüft sie mit *unpassenden* Zufallszahlen, dass deine Gleichung nicht trivial immer wahr ist (wie `0 = 0`). Stimmt etwas nicht, vergleicht sie dein Ergebnis mit typischen Fehlervarianten (Faktor, Kehrwert, Quadrat, Vorzeichen, falsche Größe) und sagt dir, was wahrscheinlich schiefgelaufen ist.

*Die Aufgaben orientieren sich am niedersächsischen Kerncurriculum Physik (eA). Maßgeblich für das Abitur sind die offiziellen Hinweise zum Zentralabitur 2028.*
