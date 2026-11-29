# Formel-Trainer Physik – Anforderungen

## Ziel
Baue mir einen interaktiven „Formel-Trainer Physik“ als Web-App in einem GitHub-Repository. Mit der App kann ich das Herleiten, Einsetzen & Kürzen, Umstellen und Einheitenprüfen von Physikformeln üben. Sie läuft über GitHub Pages, und mein Lernstand wird über Supabase gespeichert, damit ich nahtlos zwischen PC und Handy wechseln kann. Die App soll alle Themen des niedersächsischen Zentralabiturs 2028 im Physik-LK (erhöhtes Anforderungsniveau) abdecken. Schwerpunkt ist „Felder & Elektrik“, dort soll es die meisten Aufgaben geben.

## Über mich
- 12. Klasse, Physik-LK, Niedersachsen, Abitur 2028
- Am meisten hakt es beim Herleiten (welche Grundformeln setze ich gleich oder ineinander ein?) und beim Einsetzen & Kürzen. Umstellen und Einheiten prüfen fallen mir auch schwer.
- Ich übe am PC und am Handy.
- Mit GitHub und Supabase kenne ich mich kaum aus: Erkläre mir jeden Schritt, den ich selbst machen muss, ganz konkret (wo klicken, was kopieren).

## Inhalte (mindestens 40 Aufgaben, davon mindestens 20 zu Felder & Elektrik)
Orientiere dich am niedersächsischen Kerncurriculum Physik für die gymnasiale Oberstufe und an den Hinweisen zum Zentralabitur 2028 (wenn möglich recherchieren). Nimm auch Themen auf, die wir im Unterricht noch nicht hatten. Verwende Formelzeichen wie in niedersächsischen Schulbüchern (z. B. D für Federkonstante, W_A für Austrittsarbeit, Φ für magnetischen Fluss).

1. **Felder & Elektrik (Schwerpunkt)**
   - E-Feld & Kondensator: E = F/q, E = U/d, Coulomb-Gesetz, Feldstärke einer Punktladung, C = ε0·εr·A/d, Q = C·U, Energie im Kondensator, Millikan-Versuch (Schwebemethode), Auf- und Entladung (Q(t), I(t), Halbwertszeit, nach t umstellen mit ln)
   - Bewegung im E-Feld: e·U_B = ½·m·v² → v, Ablenkung im Querfeld (Bahnkurve y(x), Einsetzen von v0 bis y = U_A·x²/(4·d·U_B)), Braunsche Röhre
   - Magnetfeld & Lorentzkraft: Feld einer langen Spule, F = I·l·B (Stromwaage), F = q·v·B, Fadenstrahlrohr (Lorentzkraft = Zentripetalkraft, bis e/m = 2U/(B²r²)), Wien-Filter (v = E/B = U/(B·d)), Massenspektrometer, Hall-Effekt (bis U_H)
   - Induktion: Φ = B·A, Induktionsgesetz, bewegter Leiter U = B·l·v, rotierende Spule, Lenz'sche Regel (Vorzeichen), Induktivität einer Spule, Selbstinduktion, Energie im Magnetfeld
2. **Schwingungen & Wellen:** Federpendel, Fadenpendel (Kleinwinkel), elektromagnetischer Schwingkreis (Thomson-Gleichung), c = λ·f, Doppelspalt und Gitter (Gangunterschied, Kleinwinkelnäherung, nach λ, d oder Abstand umstellen), stehende Wellen, Interferometer
3. **Quantenobjekte:** Photoeffekt (h·f = W_A + E_kin, Gegenfeldmethode, Gerade U_G(f) mit Steigung h/e), Photonenimpuls, De-Broglie-Wellenlänge (Einsetzen bis λ = h/√(2·m·e·U)), Elektronenbeugung
4. **Atomhülle & Atomkern:** Energieniveaus des Wasserstoffatoms, Übergänge (ΔE = h·f = h·c/λ), linearer Potentialtopf (E_n, nach L umstellen), Franck-Hertz-Versuch, Zerfallsgesetz, Halbwertszeit, Altersbestimmung

Jede Aufgabe enthält:
- Ausgangssituation (kurzer physikalischer Kontext) und Ausgangsformeln
- Zielgröße bzw. Zielformel
- den vollständigen Lösungsweg in einzelnen, kleinen Schritten, jeweils mit Begründung („beide Seiten · r“, „v aus Teil 1 einsetzen“, „m kürzt sich raus“)
- 3 gestufte Tipps (kleiner Hinweis → konkreter Hinweis → kompletter nächster Schritt)
- eine Physik-Erklärung, WARUM man so ansetzt (z. B. warum Lorentzkraft = Zentripetalkraft)
- Einheitenprüfung des Ergebnisses
- Schwierigkeit: leicht (einfaches Umstellen), mittel (einsetzen + umstellen), schwer (mehrstufige Herleitung)

## Lernmodus-Auswahl
Auf dem Startbildschirm wähle ich: Themenbereich → Unterthema (oder „alle“) → Schwierigkeit → Übungsmodus.

## Übungsmodi
1. **Ansatz finden:** Ich wähle, welche Grundformeln ich gleichsetzen oder einsetzen muss (mit Erklärung bei falscher Wahl). Das ist für mich der wichtigste Modus.
2. **Schritte selbst tippen:** Ich gebe jeden Umformungsschritt ein, die App prüft ihn sofort mathematisch und sagt mir, ob er richtig ist und wo der Fehler liegt.
3. **Schritte auswählen:** Pro Schritt wähle ich aus 3–4 Möglichkeiten. Die falschen Optionen sind typische Schülerfehler (Quadrat beim Wurzelziehen vergessen, Kehrwert falsch, Vorzeichenfehler, falsch gekürzt), und jeder Fehler wird erklärt.
4. **Schritte sortieren:** Durcheinander gewürfelte Herleitungsschritte in die richtige Reihenfolge bringen (Drag & Drop am PC, Antippen in Reihenfolge am Handy).
5. **Nur Endformel:** Ich gebe nur das Ergebnis ein. Bei Fehlern gibt es Tipps und am Ende den kompletten Lösungsweg.
6. **Einheiten-Check:** Prüfen, ob die Einheit einer Formel oder eines Ergebnisses stimmt, Schritt für Schritt (z. B. V·s/m² = T).
7. **Endlos-Umstellen:** Zufällig erzeugte Aufgaben aus allen Formeln der App („Stelle C = ε0·εr·A/d nach d um“), für jede Variable.
8. **Schwächen-Training:** Wiederholt gezielt die Aufgaben und Fehlertypen, bei denen ich am häufigsten falsch lag. Die Daten dafür kommen aus meinem gespeicherten Lernstand.

## Formeleingabe
- Normal tippen, z. B. v = sqrt(2*e*U_B/m), dazu eine Symbolleiste mit Buttons für √, Bruch, ², ^, ·, π, ε0, μ0, Δ, Φ, ω, λ, α, Indizes und ln/e^x
- Live-Vorschau der getippten Formel in schöner mathematischer Darstellung (z. B. mit KaTeX)
- Großzügige Toleranz: 2*e*U/m und (2eU)/m sollen beide als gleich erkannt werden

## Mathematische Prüfung (wichtig, muss robust sein)
- Gleichwertigkeit numerisch prüfen: mehrere zufällige, physikalisch sinnvolle (positive) Werte für alle Größen erzeugen, die die Ausgangsgleichungen erfüllen, und testen, ob meine eingegebene Gleichung bei allen Stichproben gilt.
- Zusätzlich prüfen, dass meine Gleichung nicht trivial immer wahr ist (z. B. 0 = 0 oder a = a). Sie muss bei inkonsistenten Werten falsch werden.
- Bei Fehlern möglichst konkret sagen, was falsch ist (z. B. „Faktor 2 zu viel“, „Kehrwert“, „Quadrat fehlt“), indem typische Fehlervarianten mitgeprüft werden.
- Die Prüfung läuft komplett im Browser, ohne Server-Anfrage, damit sie sofort reagiert.

## Technik & Hosting
- Statische Web-App (HTML, CSS, JavaScript), sauber auf mehrere Dateien aufgeteilt (z. B. index.html, css/, js/, data/aufgaben.js). Möglichst ohne Build-Schritt, damit GitHub Pages sie direkt ausliefern kann. Falls ein Build-Tool wie Vite deutlich besser ist, begründe das und richte einen GitHub-Actions-Workflow ein, der automatisch baut und deployt.
- Bibliotheken per CDN oder als lokale Kopie sind okay (z. B. KaTeX zur Darstellung, supabase-js für die Datenbank)
- Aufgaben als klar strukturierte Daten in einer eigenen Datei, damit man später leicht neue Aufgaben ergänzen kann
- Hell-/Dunkelmodus, responsives Layout, große Touch-Buttons am Handy

## GitHub
- Lege ein Git-Repository mit sinnvoller Struktur an: README.md (was die App ist, wie man sie benutzt, wie man Aufgaben ergänzt, wie man Supabase einrichtet), .gitignore, Lizenzhinweis optional
- Frag mich, bevor du etwas auf GitHub anlegst oder pushst. Schlag einen Repo-Namen vor (z. B. „formel-trainer-physik“) und frag, ob das Repo öffentlich oder privat sein soll. Weise mich darauf hin, was das für GitHub Pages bedeutet.
- Richte GitHub Pages ein (oder erkläre mir genau, welche Einstellung ich klicken muss), sodass die App unter einer festen URL erreichbar ist
- Saubere, kleine Commits mit verständlichen Nachrichten

## Supabase (Lernstand speichern)
- Anmeldung über Supabase Auth: am besten per E-Mail-Magic-Link (kein Passwort nötig), damit ich am PC und am Handy denselben Lernstand habe. Schlag eine andere Methode vor, wenn sie für mich einfacher ist.
- Datenbankschema als SQL-Datei im Repo (z. B. supabase/schema.sql), die ich im Supabase-SQL-Editor nur einfügen und ausführen muss. Mindestens:
  - Fortschritt pro Aufgabe und Modus (gelöst ja/nein, Anzahl Versuche, Fehlversuche, zuletzt geübt)
  - Fehlertypen-Statistik (welche Fehler ich wie oft mache), als Grundlage für das Schwächen-Training
  - Einstellungen (z. B. Hell-/Dunkelmodus, zuletzt gewählter Modus)
- Row Level Security für alle Tabellen aktivieren, mit Policies, sodass jeder Nutzer nur seine eigenen Daten lesen und schreiben kann
- Im Frontend nur die öffentliche Projekt-URL und den „anon/publishable“-Key verwenden, in einer eigenen Konfigurationsdatei (z. B. js/config.js). Niemals den service_role- bzw. Secret-Key ins Repo oder in den Browser-Code. Erkläre mir, warum der anon-Key öffentlich sein darf und RLS die eigentliche Absicherung ist.
- Die Redirect-URL für den Magic-Link auf die GitHub-Pages-URL einstellen (erklär mir, wo ich das in Supabase eintrage)
- Offline und ohne Login soll die App trotzdem funktionieren: Fortschritt zuerst lokal speichern (localStorage) und nach dem Einloggen bzw. wenn wieder Internet da ist mit Supabase synchronisieren. Konflikte sinnvoll zusammenführen (z. B. Versuche addieren, „gelöst“ bleibt gelöst).
- Sichtbarer Sync-Status in der App (z. B. „gespeichert“, „offline – wird später synchronisiert“, „nicht angemeldet“)
- Fortschrittsübersicht pro Thema (wie viel gelöst, wo die meisten Fehler)
- Optional als Backup: Export des Lernstands als JSON-Datei

## Qualitätskontrolle, bevor du fertig bist
- Prüfe jede Aufgabe automatisch (z. B. mit einem Testskript oder einer eingebauten Selbsttest-Seite): Jeder Schritt im Lösungsweg muss mathematisch zur Ausgangsgleichung passen, die Endformel muss stimmen, jede richtige Option in „Schritte auswählen“ muss richtig und jede falsche wirklich falsch sein.
- Prüfe physikalische Korrektheit und Einheiten aller Formeln.
- Teste die App im Browser in jedem Modus, am Desktop und in Handygröße.
- Teste Login, Speichern, Neuladen, Sync zwischen zwei Sitzungen und den Offline-Fall. Wenn du das ohne mein Supabase-Projekt nicht testen kannst, sag mir genau, was ich selbst testen soll.
- Prüfe, dass keine geheimen Schlüssel im Repo landen.

## Fertig ist es, wenn
- alle 8 Modi funktionieren,
- mindestens 40 geprüfte Aufgaben aus allen ZA-2028-Themen drin sind (mindestens 20 zu Felder & Elektrik),
- Eingabe, Live-Vorschau und mathematische Prüfung zuverlässig funktionieren,
- die App über GitHub Pages erreichbar ist,
- mein Lernstand nach dem Einloggen in Supabase gespeichert ist und auf PC und Handy gleich angezeigt wird,
- RLS aktiv ist und nur ich meine Daten sehen kann,
- und du mir am Ende eine kurze Schritt-für-Schritt-Anleitung gibst: Supabase-Projekt anlegen, SQL ausführen, Keys eintragen, Redirect-URL setzen, App benutzen, neue Aufgaben ergänzen.
