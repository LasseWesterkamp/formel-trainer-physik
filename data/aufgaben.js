/* Aufgabensammlung Formel-Trainer Physik (Niedersachsen, ZA 2028, eA)
 *
 * So ist eine Aufgabe aufgebaut (siehe README → „Neue Aufgaben ergänzen“):
 *   id       eindeutige Kennung (nie wieder ändern, daran hängt der gespeicherte Fortschritt)
 *   area/sub Themenbereich und Unterthema (siehe FT.AREAS)
 *   diff     1 = leicht (Umstellen), 2 = mittel (Einsetzen + Umstellen), 3 = schwer (mehrstufige Herleitung)
 *   syms     alle Größen der Aufgabe (IDs aus js/symbols.js)
 *   derive   physikalisches Modell: Größen, die sich aus den anderen ergeben (für die numerische Prüfung)
 *   given    Ausgangsformeln (werden angezeigt und automatisch geprüft)
 *   info     weitere angezeigte Formeln mit Größen aus extra (werden nicht geprüft)
 *   target   lhs = was am Ende links stehen soll, text = Beschreibung
 *   steps    Lösungsweg: [Gleichung, Begründung, optional eigene Fehler-Optionen [[Gleichung, Erklärung], …]]
 *   hints    zwei gestufte Tipps (der dritte Tipp „nächster Schritt“ wird automatisch erzeugt)
 *   why      Physik-Erklärung, warum man so ansetzt
 *   ansatz   für den Modus „Ansatz finden“: richtige Option, Begründung und falsche Optionen mit Erklärung
 * Schreibweise der Formeln: wie in der App-Eingabe, z. B. sqrt(2*e*U_B/m), eps0, mu0, lambda, omega, dt, U_ind.
 */
window.FT = window.FT || {};
(function (FT) {
  'use strict';

  FT.AREAS = [
    { id: 'felder', name: 'Felder & Elektrik', icon: '⚡', subs: { efeld: 'E-Feld & Kondensator', bewegung: 'Bewegung im E-Feld', magnet: 'Magnetfeld & Lorentzkraft', induktion: 'Induktion' } },
    { id: 'wellen', name: 'Schwingungen & Wellen', icon: '〰️', subs: { mech: 'Mechanische Schwingungen', em: 'Elektromagnetischer Schwingkreis', wellen: 'Wellen', interferenz: 'Interferenz' } },
    { id: 'quanten', name: 'Quantenobjekte', icon: '💡', subs: { photon: 'Photonen & Photoeffekt', materie: 'Materiewellen' } },
    { id: 'atom', name: 'Atomhülle & Atomkern', icon: '⚛️', subs: { huelle: 'Atomhülle', kern: 'Atomkern' } }
  ];

  FT.TASKS = [
    // =====================================================================================
    // FELDER & ELEKTRIK – E-Feld & Kondensator
    // =====================================================================================
    {
      id: 'fe01', area: 'felder', sub: 'efeld', diff: 1,
      title: 'Plattenabstand aus der Feldstärke',
      context: 'In einem Plattenkondensator liegt die Spannung U an, die Feldstärke E wurde gemessen. Wie groß ist der Plattenabstand d?',
      syms: ['E', 'U', 'd'], derive: [['E', 'U/d']],
      given: ['E = U/d'],
      target: { lhs: 'd', text: 'Plattenabstand d' },
      steps: [['E*d = U', 'beide Seiten · d (d steht im Nenner, also zuerst damit multiplizieren)'], ['d = U/E', 'beide Seiten : E']],
      hints: ['d steht im Nenner. Hol es zuerst nach oben.', 'Multipliziere beide Seiten mit d und teile danach durch E.'],
      why: 'Im homogenen Feld des Plattenkondensators ist die Feldstärke überall gleich: E = U/d. Je kleiner der Abstand, desto stärker das Feld.'
    },
    {
      id: 'fe02', area: 'felder', sub: 'efeld', diff: 1,
      title: 'Plattenfläche eines Kondensators',
      context: 'Ein Plattenkondensator soll die Kapazität C haben. Welche Plattenfläche A braucht man bei gegebenem Abstand d und Dielektrikum εr?',
      syms: ['C', 'eps0', 'epsr', 'A', 'd'], derive: [['C', 'eps0*epsr*A/d']],
      given: ['C = eps0*epsr*A/d'],
      target: { lhs: 'A', text: 'Plattenfläche A' },
      steps: [['C*d = eps0*epsr*A', 'beide Seiten · d'], ['A = C*d/(eps0*epsr)', 'beide Seiten : (ε0·εr)']],
      hints: ['A steht schon im Zähler. Störend ist nur das d im Nenner.', 'Erst · d, dann durch ε0·εr teilen.'],
      why: 'Die Kapazität wächst mit der Fläche (mehr Platz für Ladung) und sinkt mit dem Abstand. ε0 ist eine Naturkonstante, εr beschreibt das Material zwischen den Platten.'
    },
    {
      id: 'fe03', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Spannung aus Ladung und Geometrie',
      context: 'Auf einem Plattenkondensator (Fläche A, Abstand d, Dielektrikum εr) sitzt die Ladung Q. Bestimme die Spannung U nur aus Q und den Bauteildaten.',
      syms: ['Q', 'C', 'U', 'eps0', 'epsr', 'A', 'd'], derive: [['C', 'eps0*epsr*A/d'], ['Q', 'C*U']],
      given: ['Q = C*U', 'C = eps0*epsr*A/d'],
      target: { lhs: 'U', text: 'Spannung U (ohne C)' },
      steps: [
        ['Q = eps0*epsr*A/d*U', 'C = ε0·εr·A/d in Q = C·U einsetzen'],
        ['Q*d = eps0*epsr*A*U', 'beide Seiten · d'],
        ['U = Q*d/(eps0*epsr*A)', 'beide Seiten : (ε0·εr·A)']
      ],
      hints: ['C ist nicht bekannt, aber du hast eine Formel dafür. Setze sie ein.', 'Nach dem Einsetzen: mit d multiplizieren und durch ε0·εr·A teilen.'],
      why: 'Q = C·U gilt für jeden Kondensator. Die Bauform steckt komplett in C. Durch Einsetzen verbindet man die elektrische Größe U mit der Geometrie.',
      ansatz: { ok: 'Q = C·U verwenden und C = ε0·εr·A/d einsetzen', okWhy: 'Beide Formeln enthalten C. Durch Einsetzen verschwindet die unbekannte Kapazität.', wrong: [['E = U/d nach U umstellen', 'Dafür bräuchte man die Feldstärke E, die ist aber nicht gegeben.'], ['W = ½·C·U² nach U umstellen', 'Die Energie W ist nicht gegeben, und C bliebe trotzdem unbekannt.']] }
    },
    {
      id: 'fe04', area: 'felder', sub: 'efeld', diff: 3,
      title: 'Feldstärke hängt nicht vom Abstand ab',
      context: 'Ein geladener Kondensator (Ladung Q) wird von der Quelle getrennt und die Platten werden auseinandergezogen. Zeige, dass die Feldstärke E nur von Q, A und εr abhängt.',
      syms: ['E', 'U', 'd', 'Q', 'C', 'eps0', 'epsr', 'A'], derive: [['C', 'eps0*epsr*A/d'], ['U', 'Q/C'], ['E', 'U/d']],
      given: ['E = U/d', 'Q = C*U', 'C = eps0*epsr*A/d'],
      target: { lhs: 'E', text: 'Feldstärke E (ohne U, C und d)' },
      steps: [
        ['U = Q/C', 'Q = C·U nach U umstellen'],
        ['E = Q/(C*d)', 'U in E = U/d einsetzen'],
        ['E = Q/(eps0*epsr*A/d*d)', 'C = ε0·εr·A/d einsetzen'],
        ['E = Q/(eps0*epsr*A)', 'd kürzt sich heraus']
      ],
      hints: ['Starte bei E = U/d und ersetze nacheinander U und dann C.', 'Nach dem Einsetzen steht im Nenner (ε0·εr·A/d)·d. Was passiert mit d?'],
      why: 'Wird der Kondensator abgetrennt, bleibt die Ladung Q konstant. Die Ladungsdichte Q/A bestimmt die Feldstärke. Deshalb ändert sich E beim Auseinanderziehen nicht, nur U wächst.',
      ansatz: { ok: 'Bei E = U/d starten, U = Q/C und C = ε0·εr·A/d einsetzen', okWhy: 'Q bleibt konstant, also muss alles auf Q zurückgeführt werden. Dafür braucht man alle drei Formeln.', wrong: [['F = q·E mit einer Probeladung q', 'Es gibt keine Probeladung in der Aufgabe, die Kraft ist unbekannt.'], ['W = ½·Q·U verwenden', 'Die Energie ist nicht gefragt und bringt d nicht zum Verschwinden.']] }
    },
    {
      id: 'fe05', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Abstand zweier Ladungen (Coulomb)',
      context: 'Zwei Punktladungen Q₁ und Q₂ stoßen sich mit der Kraft F ab. Wie weit sind sie voneinander entfernt?',
      syms: ['F', 'Q_1', 'Q_2', 'eps0', 'r'], derive: [['F', '1/(4*pi*eps0)*Q_1*Q_2/r^2']],
      given: ['F = 1/(4*pi*eps0)*Q_1*Q_2/r^2'],
      target: { lhs: 'r', text: 'Abstand r' },
      steps: [
        ['F*r^2 = Q_1*Q_2/(4*pi*eps0)', 'beide Seiten · r²'],
        ['r^2 = Q_1*Q_2/(4*pi*eps0*F)', 'beide Seiten : F'],
        ['r = sqrt(Q_1*Q_2/(4*pi*eps0*F))', 'Wurzel ziehen (r > 0)']
      ],
      hints: ['r² steht im Nenner. Multipliziere zuerst mit r².', 'Am Ende hast du r² = …, also musst du die Wurzel aus der ganzen rechten Seite ziehen.'],
      why: 'Das Coulomb-Gesetz: Die Kraft nimmt mit 1/r² ab, also ist der doppelte Abstand ein Viertel der Kraft.'
    },
    {
      id: 'fe06', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Feldstärke einer Punktladung herleiten',
      context: 'Eine kleine Probeladung q befindet sich im Abstand r von einer Ladung Q. Leite die Feldstärke E von Q her.',
      syms: ['E', 'F', 'q', 'Q', 'eps0', 'r'], derive: [['F', '1/(4*pi*eps0)*Q*q/r^2'], ['E', 'F/q']],
      given: ['E = F/q', 'F = 1/(4*pi*eps0)*Q*q/r^2'],
      target: { lhs: 'E', text: 'Feldstärke E (ohne F und q)' },
      steps: [
        ['E = 1/(4*pi*eps0)*Q*q/r^2/q', 'Coulombkraft F in E = F/q einsetzen'],
        ['E = Q/(4*pi*eps0*r^2)', 'die Probeladung q kürzt sich']
      ],
      hints: ['Die Feldstärke ist definiert als Kraft pro Probeladung.', 'Setze F ein. Danach kommt q im Zähler und im Nenner vor.'],
      why: 'Die Feldstärke soll nur das Feld der Ladung Q beschreiben, nicht die Probeladung. Deshalb teilt man durch q. Dass q sich herauskürzt, zeigt: E ist eine Eigenschaft des Feldes.',
      ansatz: { ok: 'E = F/q und die Coulombkraft F = 1/(4πε0)·Q·q/r² einsetzen', okWhy: 'Die Definition der Feldstärke plus die Kraft zwischen zwei Punktladungen ergibt sofort E(r).', wrong: [['E = U/d', 'Das gilt nur im homogenen Feld eines Plattenkondensators, nicht im radialen Feld einer Punktladung.'], ['E = Q/(C·d)', 'Das ist wieder der Plattenkondensator. Eine Punktladung hat keine Platten.']] }
    },
    {
      id: 'fe07', area: 'felder', sub: 'efeld', diff: 1,
      title: 'Ladespannung aus der Energie',
      context: 'Ein Kondensator mit der Kapazität C soll die Energie W speichern. Auf welche Spannung muss er geladen werden?',
      syms: ['W', 'C', 'U'], derive: [['W', '1/2*C*U^2']],
      given: ['W = 1/2*C*U^2'],
      target: { lhs: 'U', text: 'Spannung U' },
      steps: [['2*W = C*U^2', 'beide Seiten · 2'], ['U^2 = 2*W/C', 'beide Seiten : C'], ['U = sqrt(2*W/C)', 'Wurzel ziehen']],
      hints: ['Werde zuerst das ½ los.', 'U kommt quadriert vor. Am Ende Wurzel aus der ganzen Seite ziehen.'],
      why: 'Beim Laden muss gegen die schon vorhandene Ladung Arbeit verrichtet werden. Daher wächst die Energie mit U² und nicht linear.'
    },
    {
      id: 'fe08', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Kondensatorenergie mit Ladung',
      context: 'Von einem abgetrennten Kondensator kennt man Ladung Q und Kapazität C. Drücke die gespeicherte Energie W ohne U aus.',
      syms: ['W', 'C', 'U', 'Q'], derive: [['Q', 'C*U'], ['W', '1/2*C*U^2']],
      given: ['W = 1/2*C*U^2', 'Q = C*U'],
      target: { lhs: 'W', text: 'Energie W (ohne U)' },
      steps: [
        ['U = Q/C', 'Q = C·U nach U umstellen'],
        ['W = 1/2*C*(Q/C)^2', 'U in die Energieformel einsetzen'],
        ['W = Q^2/(2*C)', 'quadrieren: Q²/C², dann kürzt sich ein C']
      ],
      hints: ['U soll verschwinden. Woher bekommst du einen Ausdruck für U?', 'Beim Quadrieren von Q/C wird auch C quadriert: (Q/C)² = Q²/C².'],
      why: 'Bei abgetrennten Kondensatoren bleibt Q konstant. Deshalb ist die Form W = Q²/(2C) praktisch: Man sieht sofort, dass kleineres C mehr Energie bedeutet.',
      ansatz: { ok: 'U aus Q = C·U ausdrücken und in W = ½·C·U² einsetzen', okWhy: 'So wird U durch die bekannten Größen Q und C ersetzt.', wrong: [['W = Q·U', 'Das ist die Energie beim Verschieben von Q bei konstanter Spannung. Beim Kondensator wächst U während des Ladens, daher kommt der Faktor ½.'], ['W = ½·m·v²', 'Hier bewegt sich keine Masse.']] }
    },
    {
      id: 'fe09', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Millikan: Ladung eines schwebenden Öltröpfchens',
      context: 'Ein Öltröpfchen der Masse m schwebt im Plattenkondensator (Spannung U, Abstand d). Bestimme seine Ladung q.',
      syms: ['q', 'E', 'U', 'd', 'm', 'g'], derive: [['E', 'U/d'], ['q', 'm*g/E']],
      given: ['E = U/d'],
      target: { lhs: 'q', text: 'Ladung q' },
      steps: [
        ['q*E = m*g', 'Schweben: elektrische Kraft = Gewichtskraft'],
        ['q*U/d = m*g', 'E = U/d einsetzen'],
        ['q*U = m*g*d', 'beide Seiten · d'],
        ['q = m*g*d/U', 'beide Seiten : U']
      ],
      hints: ['„Schweben“ heißt: Die Kräfte heben sich auf. Welche zwei Kräfte wirken?', 'F_el = q·E und F_G = m·g. Gleichsetzen und E = U/d einsetzen.'],
      why: 'Das Tröpfchen ruht, also ist die Summe der Kräfte null (Kräftegleichgewicht). Millikan fand so heraus, dass Ladungen immer Vielfache von e sind.',
      ansatz: { ok: 'Kräftegleichgewicht: q·E = m·g', okWhy: 'Ein schwebendes Teilchen ist in Ruhe, also gleichen sich elektrische Kraft und Gewichtskraft aus.', wrong: [['q·U = ½·m·v²', 'Das Tröpfchen ruht, es gibt keine kinetische Energie, die man ansetzen könnte.'], ['q·U = m·g', 'Einheiten passen nicht: q·U ist eine Energie (J), m·g eine Kraft (N). Die elektrische Kraft ist q·E.']] }
    },
    {
      id: 'fe10', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Entladezeit eines Kondensators',
      context: 'Ein Kondensator (Kapazität C) entlädt sich über den Widerstand R. Nach welcher Zeit t ist nur noch die Ladung Q übrig?',
      syms: ['Q', 'Q_0', 't', 'R', 'C'], derive: [['Q', 'Q_0*exp(-t/(R*C))']],
      given: ['Q = Q_0*exp(-t/(R*C))'],
      target: { lhs: 't', text: 'Zeit t' },
      steps: [
        ['Q/Q_0 = exp(-t/(R*C))', 'beide Seiten : Q₀'],
        ['ln(Q/Q_0) = -t/(R*C)', 'ln auf beiden Seiten (ln ist die Umkehrung von e^x)'],
        ['t = -R*C*ln(Q/Q_0)', 'beide Seiten · (−R·C)']
      ],
      hints: ['Die e-Funktion muss allein stehen, bevor du den ln anwendest.', 'ln(e^x) = x. Danach mit −R·C multiplizieren. Tipp: −ln(Q/Q₀) = ln(Q₀/Q).'],
      why: 'Der Entladestrom ist proportional zur Restladung. Je weniger Ladung, desto langsamer die Entladung. Daraus folgt der exponentielle Verlauf mit der Zeitkonstanten τ = R·C.'
    },
    {
      id: 'fe11', area: 'felder', sub: 'efeld', diff: 3,
      title: 'Halbwertszeit der Kondensatorentladung',
      context: 'Leite her, nach welcher Zeit T½ ein Kondensator bei der Entladung über R genau die Hälfte seiner Ladung verloren hat.',
      syms: ['Q_0', 'T_h', 'R', 'C'], derive: [['T_h', 'R*C*ln(2)']],
      info: ['Q = Q_0*exp(-t/(R*C))'], extra: ['Q', 't'],
      target: { lhs: 'T_h', text: 'Halbwertszeit T½' },
      steps: [
        ['Q_0/2 = Q_0*exp(-T_h/(R*C))', 'Bedingung: Q(T½) = Q₀/2 einsetzen'],
        ['1/2 = exp(-T_h/(R*C))', 'beide Seiten : Q₀'],
        ['ln(1/2) = -T_h/(R*C)', 'ln auf beiden Seiten'],
        ['-ln(2) = -T_h/(R*C)', 'Logarithmusgesetz: ln(½) = −ln 2'],
        ['T_h = R*C*ln(2)', 'beide Seiten · (−R·C)']
      ],
      hints: ['Was bedeutet „Halbwertszeit“ für Q(t)? Schreib das als Gleichung.', 'Q₀ kürzt sich heraus. Dann ln anwenden und ln(½) = −ln 2 benutzen.'],
      why: 'Bei jedem exponentiellen Zerfall ist die Halbwertszeit konstant, egal wie viel Ladung noch da ist. Hier ist T½ = τ·ln 2 ≈ 0,69·R·C.',
      ansatz: { ok: 'In Q(t) = Q₀·e^(−t/(RC)) die Bedingung Q(T½) = Q₀/2 einsetzen', okWhy: 'Die Halbwertszeit ist genau der Zeitpunkt, an dem die Hälfte übrig ist.', wrong: [['T½ = R·C', 'Das ist die Zeitkonstante τ. Nach τ sind noch 1/e ≈ 37 % übrig, nicht 50 %.'], ['Q₀/2 = Q₀ − t/(R·C)', 'Die Entladung verläuft nicht linear, sondern exponentiell.']] }
    },
    {
      id: 'fe12', area: 'felder', sub: 'efeld', diff: 2,
      title: 'Anfangs-Entladestrom',
      context: 'Ein Kondensator mit der Ladung Q₀ wird über den Widerstand R entladen. Wie groß ist der Strom I₀ im ersten Moment, ausgedrückt durch Q₀?',
      syms: ['I_0', 'U_0', 'R', 'Q_0', 'C'], derive: [['U_0', 'Q_0/C'], ['I_0', 'U_0/R']],
      given: ['I_0 = U_0/R', 'Q_0 = C*U_0'],
      target: { lhs: 'I_0', text: 'Anfangsstrom I₀ (ohne U₀)' },
      steps: [['U_0 = Q_0/C', 'Q₀ = C·U₀ nach U₀ umstellen'], ['I_0 = Q_0/(R*C)', 'U₀ in I₀ = U₀/R einsetzen']],
      hints: ['Ersetze U₀ durch Q₀ und C.', 'Doppelbruch: (Q₀/C)/R = Q₀/(R·C).'],
      why: 'Im ersten Moment liegt die volle Kondensatorspannung U₀ am Widerstand, also gilt das Ohmsche Gesetz I₀ = U₀/R.',
      ansatz: { ok: 'Ohmsches Gesetz I₀ = U₀/R mit U₀ = Q₀/C kombinieren', okWhy: 'Am Anfang wirkt der Kondensator wie eine Spannungsquelle mit U₀.', wrong: [['I₀ = Q₀/t', 'Der Strom ist nicht konstant, es gibt keine feste Zeit t.'], ['I₀ = C·U₀', 'C·U₀ ist die Ladung, kein Strom.']] }
    },
    // ---------------------------------------------------------------- Bewegung im E-Feld
    {
      id: 'fb01', area: 'felder', sub: 'bewegung', diff: 2,
      title: 'Geschwindigkeit nach der Elektronenkanone',
      context: 'Ein Elektron (Ladung e, Masse m) startet aus der Ruhe und durchläuft die Beschleunigungsspannung U_B. Wie schnell ist es danach?',
      syms: ['e', 'U_B', 'm', 'v'], derive: [['v', 'sqrt(2*e*U_B/m)']],
      info: ['W = e*U_B', 'E_kin = 1/2*m*v^2'], extra: ['W', 'E_kin'],
      target: { lhs: 'v', text: 'Geschwindigkeit v' },
      steps: [
        ['e*U_B = 1/2*m*v^2', 'Energieerhaltung: elektrische Arbeit = kinetische Energie'],
        ['2*e*U_B = m*v^2', 'beide Seiten · 2'],
        ['v^2 = 2*e*U_B/m', 'beide Seiten : m'],
        ['v = sqrt(2*e*U_B/m)', 'Wurzel ziehen']
      ],
      hints: ['Hier hilft kein Kraftansatz, sondern ein Energieansatz.', 'Die elektrische Arbeit e·U_B wird komplett zu kinetischer Energie ½·m·v².'],
      why: 'Das Feld verrichtet am Elektron die Arbeit W = e·U_B. Da es aus der Ruhe startet, steckt diese Arbeit danach vollständig in der Bewegungsenergie.',
      ansatz: { ok: 'Energieerhaltung: e·U_B = ½·m·v²', okWhy: 'Nur die Spannung ist bekannt, nicht die Feldstärke oder die Zeit. Die Energie hängt direkt von U ab.', wrong: [['e·v·B = m·v²/r', 'Das ist der Ansatz für die Kreisbahn im Magnetfeld. Hier gibt es kein Magnetfeld.'], ['F = m·a mit a = v/t', 'Die Beschleunigungszeit ist unbekannt, so kommt man nicht ans Ziel.']] }
    },
    {
      id: 'fb02', area: 'felder', sub: 'bewegung', diff: 3,
      title: 'Bahnkurve im Querfeld herleiten',
      context: 'Ein Elektron fliegt mit v₀ in x-Richtung in einen Plattenkondensator (Ablenkspannung U_A, Abstand d). Leite die Bahnkurve y(x) her.',
      syms: ['x', 'v_0', 't', 'y', 'acc', 'e', 'E', 'm', 'U_A', 'd'],
      derive: [['x', 'v_0*t'], ['E', 'U_A/d'], ['acc', 'e*E/m'], ['y', '1/2*a*t^2']],
      given: ['x = v_0*t', 'y = 1/2*a*t^2', 'a = e*E/m', 'E = U_A/d'],
      target: { lhs: 'y', text: 'Ablenkung y als Funktion von x' },
      steps: [
        ['t = x/v_0', 'x = v₀·t nach t umstellen'],
        ['y = 1/2*a*(x/v_0)^2', 't in y = ½·a·t² einsetzen'],
        ['y = 1/2*e*E/m*(x/v_0)^2', 'a = e·E/m einsetzen'],
        ['y = e*U_A*x^2/(2*m*d*v_0^2)', 'E = U_A/d einsetzen und zusammenfassen']
      ],
      hints: ['Die Bewegung zerfällt in x (gleichförmig) und y (gleichmäßig beschleunigt). Die Zeit verbindet beide.', 'Löse x = v₀·t nach t auf und setze in y = ½·a·t² ein, danach a und E ersetzen.'],
      why: 'Wie beim waagerechten Wurf: In x-Richtung wirkt keine Kraft, in y-Richtung die konstante Kraft e·E. Das Ergebnis ist eine Parabel y ~ x².',
      ansatz: { ok: 'Bewegung zerlegen: x = v₀·t und y = ½·a·t², dann t eliminieren', okWhy: 'Beide Richtungen sind unabhängig voneinander, nur die Zeit ist gemeinsam.', wrong: [['Energieerhaltung e·U_A = ½·m·v²', 'Das Elektron durchläuft nicht die ganze Spannung U_A, und man bekommt so keine Bahnkurve y(x).'], ['Kraft = Zentripetalkraft', 'Die Kraft im E-Feld zeigt immer in dieselbe Richtung. Das ergibt eine Parabel, keine Kreisbahn.']] },
      sortGroups: []
    },
    {
      id: 'fb03', area: 'felder', sub: 'bewegung', diff: 3,
      title: 'Ablenkung unabhängig von Ladung und Masse',
      context: 'Die Elektronen wurden vorher mit U_B beschleunigt. Zeige, dass die Ablenkung y im Querfeld nicht von e und m abhängt.',
      syms: ['y', 'e', 'U_A', 'x', 'm', 'd', 'v_0', 'U_B'], derive: [['v_0', 'sqrt(2*e*U_B/m)'], ['y', 'e*U_A*x^2/(2*m*d*v_0^2)']],
      given: ['y = e*U_A*x^2/(2*m*d*v_0^2)', 'e*U_B = 1/2*m*v_0^2'],
      target: { lhs: 'y', text: 'Ablenkung y (ohne e, m, v₀)' },
      steps: [
        ['m*v_0^2 = 2*e*U_B', 'Energiesatz · 2'],
        ['y = e*U_A*x^2/(2*d*m*v_0^2)', 'im Nenner steht das Produkt m·v₀²'],
        ['y = e*U_A*x^2/(2*d*2*e*U_B)', 'm·v₀² = 2·e·U_B einsetzen'],
        ['y = U_A*x^2/(4*d*U_B)', 'e kürzt sich, 2·2 = 4']
      ],
      hints: ['Im Nenner der Bahnkurve steht m·v₀². Genau dieses Produkt liefert dir der Energiesatz.', 'Ersetze m·v₀² durch 2·e·U_B. Dann kürzt sich e.'],
      why: 'Schwerere Teilchen sind langsamer, werden aber auch träger abgelenkt. Beide Effekte heben sich genau auf. Deshalb funktioniert die Braunsche Röhre unabhängig von der Teilchenart.',
      ansatz: { ok: 'm·v₀² aus dem Energiesatz e·U_B = ½·m·v₀² ersetzen', okWhy: 'So verschwinden m und v₀ auf einmal, und e kürzt sich danach.', wrong: [['v₀ = √(2·e·U_B/m) einzeln einsetzen und nicht vereinfachen', 'Das geht auch, ist aber umständlicher. Das Produkt m·v₀² direkt zu ersetzen spart viel Rechnung.'], ['e·E = m·g ansetzen', 'Die Gewichtskraft ist bei Elektronen völlig vernachlässigbar.']] }
    },
    {
      id: 'fb04', area: 'felder', sub: 'bewegung', diff: 3,
      title: 'Ablenkwinkel beim Austritt',
      context: 'Ein Elektron (Eintrittsgeschwindigkeit v₀) durchfliegt Ablenkplatten der Länge l (Spannung U_A, Abstand d). Bestimme den Austrittswinkel α.',
      syms: ['alpha', 'v_y', 'v_0', 'acc', 't', 'l', 'e', 'U_A', 'm', 'd'],
      derive: [['t', 'l/v_0'], ['acc', 'e*U_A/(m*d)'], ['v_y', 'a*t'], ['alpha', 'arctan(v_y/v_0)']],
      given: ['v_y = a*t', 't = l/v_0', 'a = e*U_A/(m*d)'],
      target: { lhs: 'tan(alpha)', text: 'tan α (ohne v_y, a, t)' },
      steps: [
        ['tan(alpha) = v_y/v_0', 'Geschwindigkeitsdreieck am Plattenende'],
        ['tan(alpha) = a*t/v_0', 'v_y = a·t einsetzen'],
        ['tan(alpha) = a*l/v_0^2', 't = l/v₀ einsetzen'],
        ['tan(alpha) = e*U_A*l/(m*d*v_0^2)', 'a = e·U_A/(m·d) einsetzen']
      ],
      hints: ['Die Richtung der Geschwindigkeit ergibt sich aus v_y und v₀ (rechtwinkliges Dreieck).', 'tan α = Gegenkathete/Ankathete = v_y/v₀. Dann v_y, t und a nacheinander ersetzen.'],
      why: 'Nach dem Kondensator fliegt das Elektron geradlinig weiter, und zwar in der Richtung der Geschwindigkeit am Plattenende. Den Winkel liefert das Verhältnis der Geschwindigkeitskomponenten.',
      ansatz: { ok: 'tan α = v_y/v₀ aus dem Geschwindigkeitsdreieck', okWhy: 'Der Winkel beschreibt die Flugrichtung, also das Verhältnis der beiden Geschwindigkeitskomponenten.', wrong: [['tan α = y/x mit der Bahnkurve', 'y/x ist die Steigung der Sehne, nicht die der Bahn am Ende. Bei einer Parabel ist die Tangente doppelt so steil.'], ['sin α = v_y/v₀', 'v_y und v₀ sind die beiden Katheten. Ihr Verhältnis ist der Tangens.']] }
    },
    {
      id: 'fb05', area: 'felder', sub: 'bewegung', diff: 1,
      title: 'Beschleunigung im homogenen Feld',
      context: 'Ein Elektron befindet sich zwischen zwei Platten (Spannung U, Abstand d). Wie groß ist seine Beschleunigung?',
      syms: ['acc', 'F', 'e', 'E', 'm', 'U', 'd'], derive: [['E', 'U/d'], ['F', 'e*E'], ['acc', 'F/m']],
      given: ['a = F/m', 'F = e*E', 'E = U/d'],
      target: { lhs: 'a', text: 'Beschleunigung a' },
      steps: [['a = e*E/m', 'F = e·E einsetzen'], ['a = e*U/(m*d)', 'E = U/d einsetzen']],
      hints: ['Newton: a = F/m. Welche Kraft wirkt im E-Feld?', 'F = e·E, und im Plattenkondensator ist E = U/d.'],
      why: 'Im homogenen Feld ist die Kraft überall gleich, also ist die Bewegung gleichmäßig beschleunigt.'
    },
    // ---------------------------------------------------------------- Magnetfeld & Lorentzkraft
    {
      id: 'fm01', area: 'felder', sub: 'magnet', diff: 1,
      title: 'Spulenstrom für ein gewünschtes Magnetfeld',
      context: 'Eine lange Spule (Windungszahl n, Länge l) soll im Inneren die Flussdichte B erzeugen. Welcher Strom ist nötig?',
      syms: ['B', 'mu0', 'mur', 'n', 'I', 'l'], derive: [['B', 'mu0*mur*n*I/l']],
      given: ['B = mu0*mur*n*I/l'],
      target: { lhs: 'I', text: 'Stromstärke I' },
      steps: [['B*l = mu0*mur*n*I', 'beide Seiten · l'], ['I = B*l/(mu0*mur*n)', 'beide Seiten : (μ0·μr·n)']],
      hints: ['I steht im Zähler. Erst das l aus dem Nenner holen.', 'Danach durch alles teilen, was noch bei I steht.'],
      why: 'Das Feld einer langen Spule ist innen nahezu homogen und hängt nur von der Windungsdichte n/l und vom Strom ab, nicht vom Querschnitt.'
    },
    {
      id: 'fm02', area: 'felder', sub: 'magnet', diff: 1,
      title: 'Stromwaage: Flussdichte bestimmen',
      context: 'Ein Leiterstück der Länge l, durch das der Strom I fließt, erfährt im Magnetfeld die Kraft F. Bestimme B.',
      syms: ['F', 'I', 'l', 'B'], derive: [['F', 'I*l*B']],
      given: ['F = I*l*B'],
      target: { lhs: 'B', text: 'Flussdichte B' },
      steps: [['F/I = l*B', 'beide Seiten : I'], ['B = F/(I*l)', 'beide Seiten : l']],
      hints: ['B ist mit I und l multipliziert.', 'Teile durch I·l.'],
      why: 'Mit der Stromwaage definiert man die magnetische Flussdichte: B = F/(I·l) ist die Kraft pro Stromstärke und Leiterlänge. Daher die Einheit T = N/(A·m).'
    },
    {
      id: 'fm03', area: 'felder', sub: 'magnet', diff: 3,
      title: 'Fadenstrahlrohr: spezifische Ladung e/m',
      context: 'Im Fadenstrahlrohr werden Elektronen mit U beschleunigt und laufen im Magnetfeld B auf einer Kreisbahn mit Radius r. Leite e/m her.',
      syms: ['e', 'v', 'B', 'm', 'r', 'U'], derive: [['v', 'sqrt(2*e*U/m)'], ['r', 'm*v/(e*B)']],
      info: ['F_L = e*v*B', 'F_Z = m*v^2/r', 'W = e*U', 'E_kin = 1/2*m*v^2'], extra: ['F_L', 'F_Z', 'W', 'E_kin'],
      target: { lhs: 'e/m', text: 'spezifische Ladung e/m (nur aus U, B, r)' },
      steps: [
        ['e*v*B = m*v^2/r', 'Lorentzkraft wirkt als Zentripetalkraft'],
        ['e*B = m*v/r', 'beide Seiten : v'],
        ['v = e*B*r/m', 'nach v umstellen'],
        ['e*U = 1/2*m*(e*B*r/m)^2', 'v in den Energiesatz e·U = ½·m·v² einsetzen'],
        ['e*U = 1/2*e^2*B^2*r^2/m', 'ausquadrieren, ein m kürzt sich'],
        ['U = 1/2*e*B^2*r^2/m', 'beide Seiten : e'],
        ['e/m = 2*U/(B^2*r^2)', 'nach e/m auflösen: · 2, : (B²·r²)']
      ],
      hints: ['Du brauchst zwei Ansätze: einen für die Kreisbahn und einen für die Beschleunigung.', 'Aus F_L = F_Z bekommst du v = e·B·r/m. Setze das in e·U = ½·m·v² ein.'],
      why: 'Die Lorentzkraft steht immer senkrecht zur Geschwindigkeit. Sie ändert nur die Richtung, nicht den Betrag, und zwingt das Elektron so auf eine Kreisbahn. Sie ist also die Zentripetalkraft. Die Geschwindigkeit kommt aus der Beschleunigung durch U.',
      ansatz: { ok: 'Lorentzkraft = Zentripetalkraft (e·v·B = m·v²/r) und Energiesatz e·U = ½·m·v²', okWhy: 'Die Kreisbahn liefert eine Beziehung zwischen v und r, der Energiesatz eine zwischen v und U. Kombiniert fällt v heraus.', wrong: [['Nur Lorentzkraft = Zentripetalkraft', 'Dann bleibt die unbekannte Geschwindigkeit v übrig. Man braucht noch den Energiesatz.'], ['Lorentzkraft = Gewichtskraft', 'Die Elektronen schweben nicht. Die Gewichtskraft ist winzig und spielt keine Rolle.']] }
    },
    {
      id: 'fm04', area: 'felder', sub: 'magnet', diff: 2,
      title: 'Bahnradius im Magnetfeld',
      context: 'Ein geladenes Teilchen (Ladung q, Masse m) fliegt mit v senkrecht in ein homogenes Magnetfeld B. Bestimme den Bahnradius r.',
      syms: ['q', 'v', 'B', 'm', 'r', 'F_L', 'F_Z'], derive: [['r', 'm*v/(q*B)'], ['F_L', 'q*v*B'], ['F_Z', 'm*v^2/r']],
      given: ['F_L = q*v*B', 'F_Z = m*v^2/r'],
      target: { lhs: 'r', text: 'Radius r' },
      steps: [['q*v*B = m*v^2/r', 'F_L = F_Z'], ['q*B = m*v/r', 'beide Seiten : v'], ['r = m*v/(q*B)', 'beide Seiten · r, dann : (q·B)']],
      hints: ['Welche Kraft hält das Teilchen auf der Kreisbahn?', 'Setze q·v·B = m·v²/r. Ein v kürzt sich, dann nach r umstellen.'],
      why: 'Schnellere oder schwerere Teilchen fliegen größere Kreise, stärkere Felder oder größere Ladungen machen den Kreis enger. Das nutzt man im Massenspektrometer.',
      ansatz: { ok: 'F_L = F_Z: q·v·B = m·v²/r', okWhy: 'Die Lorentzkraft wirkt senkrecht zur Bewegung und ist deshalb die Zentripetalkraft.', wrong: [['q·E = q·v·B', 'Das ist die Bedingung für den Wien-Filter. Hier gibt es kein E-Feld.'], ['q·U = ½·m·v²', 'Das beschreibt die Beschleunigung, nicht die Kreisbahn im Magnetfeld.']] }
    },
    {
      id: 'fm05', area: 'felder', sub: 'magnet', diff: 2,
      title: 'Wien-Filter: Geschwindigkeit der durchgelassenen Teilchen',
      context: 'Im Wien-Filter überlagern sich ein E-Feld (Kondensator mit U und d) und ein Magnetfeld B. Welche Teilchen fliegen gerade durch?',
      syms: ['q', 'E', 'v', 'B', 'U', 'd', 'F_el', 'F_L'], derive: [['E', 'U/d'], ['v', 'E/B'], ['F_el', 'q*E'], ['F_L', 'q*v*B']],
      given: ['F_el = q*E', 'F_L = q*v*B', 'E = U/d'],
      target: { lhs: 'v', text: 'Geschwindigkeit v' },
      steps: [['q*E = q*v*B', 'unabgelenkt: F_el = F_L'], ['E = v*B', 'q kürzt sich'], ['v = E/B', 'beide Seiten : B'], ['v = U/(B*d)', 'E = U/d einsetzen']],
      hints: ['„Gerade durch“ heißt: Die beiden Kräfte heben sich auf.', 'q·E = q·v·B. Die Ladung kürzt sich, also ist der Filter für alle Ladungen gleich.'],
      why: 'Die elektrische Kraft ist für alle Teilchen gleich, die Lorentzkraft wächst mit v. Nur bei genau einer Geschwindigkeit heben sich beide auf. So sortiert der Filter nach Geschwindigkeit.',
      ansatz: { ok: 'Kräftegleichgewicht: F_el = F_L', okWhy: 'Ein Teilchen, das nicht abgelenkt wird, erfährt keine resultierende Kraft quer zur Flugrichtung.', wrong: [['F_L = F_Z', 'Im Wien-Filter gibt es keine Kreisbahn, die Teilchen fliegen gerade.'], ['F_el = F_G', 'Die Gewichtskraft ist vernachlässigbar. Es geht um elektrische und magnetische Kraft.']] }
    },
    {
      id: 'fm06', area: 'felder', sub: 'magnet', diff: 3,
      title: 'Massenspektrometer',
      context: 'Ionen (Ladung q) passieren erst einen Wien-Filter (E, B₁) und laufen dann im Ablenkfeld B₂ auf einem Halbkreis mit Radius r. Bestimme die Ionenmasse m.',
      syms: ['q', 'v', 'B_1', 'B_2', 'E', 'm', 'r'], derive: [['v', 'E/B_1'], ['r', 'm*v/(q*B_2)']],
      given: ['v = E/B_1'],
      target: { lhs: 'm', text: 'Masse m (ohne v)' },
      steps: [
        ['q*v*B_2 = m*v^2/r', 'im Ablenkfeld: F_L = F_Z'],
        ['m = q*B_2*r/v', 'nach m umstellen (ein v kürzt sich)'],
        ['m = q*B_2*r/(E/B_1)', 'v = E/B₁ aus dem Wien-Filter einsetzen'],
        ['m = q*B_1*B_2*r/E', 'Doppelbruch auflösen: durch E/B₁ teilen = mit B₁/E multiplizieren']
      ],
      hints: ['Das Ablenkfeld zwingt die Ionen auf eine Kreisbahn. Welcher Ansatz gehört dazu?', 'Aus F_L = F_Z folgt m = q·B₂·r/v. v kennst du aus dem Wien-Filter.'],
      why: 'Der Wien-Filter sorgt dafür, dass alle Ionen gleich schnell sind. Dann hängt der Radius nur noch von m/q ab, und man kann Isotope trennen.',
      ansatz: { ok: 'F_L = F_Z im Ablenkfeld und v aus dem Wien-Filter (v = E/B₁)', okWhy: 'Die Kreisbahn verbindet m mit r, der Wien-Filter liefert die unbekannte Geschwindigkeit.', wrong: [['Energiesatz q·U = ½·m·v²', 'Eine Beschleunigungsspannung ist nicht gegeben. Die Geschwindigkeit legt hier der Wien-Filter fest.'], ['q·E = m·g', 'Die Gewichtskraft spielt bei Ionen keine Rolle.']] }
    },
    {
      id: 'fm07', area: 'felder', sub: 'magnet', diff: 3,
      title: 'Hall-Spannung herleiten',
      context: 'Durch ein Leiterplättchen (Breite b, Dicke d, Ladungsträgerdichte n) fließt der Strom I, senkrecht dazu wirkt das Magnetfeld B. Leite die Hall-Spannung U_H her.',
      syms: ['e', 'E_H', 'v', 'B', 'U_H', 'b', 'I', 'n_V', 'A', 'd'],
      derive: [['A', 'b*d'], ['I', 'n*e*A*v'], ['E_H', 'v*B'], ['U_H', 'E_H*b']],
      given: ['E_H = U_H/b', 'I = n*e*A*v', 'A = b*d'],
      target: { lhs: 'U_H', text: 'Hall-Spannung U_H (ohne v)' },
      steps: [
        ['e*U_H/b = e*v*B', 'Gleichgewicht: e·E_H = e·v·B mit E_H = U_H/b'],
        ['U_H = v*B*b', 'e kürzt sich, beide Seiten · b'],
        ['v = I/(n*e*b*d)', 'I = n·e·A·v mit A = b·d nach v umstellen'],
        ['U_H = I/(n*e*b*d)*B*b', 'v einsetzen'],
        ['U_H = B*I/(n*e*d)', 'b kürzt sich']
      ],
      hints: ['Die Ladungsträger werden so lange zur Seite gedrückt, bis das entstehende Hall-Feld die Lorentzkraft ausgleicht.', 'e·E_H = e·v·B liefert U_H = v·B·b. Die Driftgeschwindigkeit v bekommst du aus I = n·e·A·v.'],
      why: 'Im Gleichgewicht heben sich elektrische Kraft (Hall-Feld) und Lorentzkraft auf. Weil U_H ~ B ist, nutzt man Hall-Sonden zum Messen von Magnetfeldern.',
      ansatz: { ok: 'Kräftegleichgewicht e·E_H = e·v·B und Strom I = n·e·A·v', okWhy: 'Das Gleichgewicht liefert U_H mit v, der Strom-Ansatz ersetzt die unbekannte Driftgeschwindigkeit.', wrong: [['F_L = F_Z', 'Die Elektronen kreisen nicht, sie driften gleichmäßig durch den Leiter.'], ['U_H = R·I', 'Das Ohmsche Gesetz beschreibt den Längswiderstand, nicht die Querspannung durch das Magnetfeld.']] }
    },
    {
      id: 'fm08', area: 'felder', sub: 'magnet', diff: 1,
      title: 'Geschwindigkeit aus der Lorentzkraft',
      context: 'Auf ein Teilchen (Ladung q) wirkt im Magnetfeld B die Lorentzkraft F_L. Wie schnell ist es (v ⟂ B)?',
      syms: ['F_L', 'q', 'v', 'B'], derive: [['F_L', 'q*v*B']],
      given: ['F_L = q*v*B'],
      target: { lhs: 'v', text: 'Geschwindigkeit v' },
      steps: [['F_L/q = v*B', 'beide Seiten : q'], ['v = F_L/(q*B)', 'beide Seiten : B']],
      hints: ['v ist ein Faktor in einem Produkt.', 'Teile durch alle anderen Faktoren: q und B.'],
      why: 'Die Lorentzkraft wirkt nur auf bewegte Ladungen. Ruhende Ladungen spüren im Magnetfeld keine Kraft.'
    },
    // ---------------------------------------------------------------- Induktion
    {
      id: 'fi01', area: 'felder', sub: 'induktion', diff: 2,
      title: 'Nötige Änderung der Flussdichte',
      context: 'In einer Spule (n Windungen, Querschnitt A) soll in der Zeit Δt die Spannung U_ind induziert werden. Um wie viel muss sich B ändern?',
      syms: ['U_ind', 'n', 'dPhi', 'dt', 'A', 'dB'], derive: [['dPhi', 'A*dB'], ['U_ind', '-n*dPhi/dt']],
      given: ['U_ind = -n*dPhi/dt', 'dPhi = A*dB'],
      target: { lhs: 'dB', text: 'Änderung ΔB' },
      steps: [
        ['U_ind = -n*A*dB/dt', 'ΔΦ = A·ΔB einsetzen (Fläche konstant)'],
        ['U_ind*dt = -n*A*dB', 'beide Seiten · Δt'],
        ['dB = -U_ind*dt/(n*A)', 'beide Seiten : (−n·A)']
      ],
      hints: ['Der Fluss ändert sich hier nur, weil sich B ändert. Die Fläche bleibt gleich.', 'Ersetze ΔΦ durch A·ΔB, dann mit Δt multiplizieren und durch −n·A teilen. Das Minus nicht vergessen!'],
      why: 'Induktion entsteht durch eine Änderung des magnetischen Flusses Φ = B·A. Das Minuszeichen ist die Lenz’sche Regel: Die Induktionsspannung wirkt ihrer Ursache entgegen.',
      ansatz: { ok: 'Induktionsgesetz U_ind = −n·ΔΦ/Δt mit ΔΦ = A·ΔB', okWhy: 'Nur B ändert sich, A bleibt konstant. Also ist die Flussänderung A·ΔB.', wrong: [['ΔΦ = B·ΔA', 'Die Fläche der Spule ändert sich nicht, sondern das Magnetfeld.'], ['U = B·l·v', 'Das gilt für einen bewegten Leiter. Hier bewegt sich nichts.']] }
    },
    {
      id: 'fi02', area: 'felder', sub: 'induktion', diff: 2,
      title: 'Induktion im bewegten Leiter',
      context: 'Ein Leiterstab der Länge l bewegt sich mit v senkrecht durch ein Magnetfeld B. Leite die Spannung U zwischen seinen Enden her.',
      syms: ['e', 'E', 'v', 'B', 'U', 'l'], derive: [['E', 'v*B'], ['U', 'E*l']],
      given: ['E = U/l'],
      target: { lhs: 'U', text: 'Spannung U' },
      steps: [['e*E = e*v*B', 'Gleichgewicht: elektrische Kraft = Lorentzkraft'], ['E = v*B', 'e kürzt sich'], ['U/l = v*B', 'E = U/l einsetzen'], ['U = B*l*v', 'beide Seiten · l']],
      hints: ['Die Elektronen im Stab bewegen sich mit. Welche Kraft wirkt auf sie im Magnetfeld?', 'Die Lorentzkraft trennt Ladungen, bis das entstehende E-Feld sie ausgleicht: e·E = e·v·B.'],
      why: 'Die Lorentzkraft schiebt die Elektronen an ein Ende des Stabs. Dadurch entsteht ein elektrisches Feld, bis Gleichgewicht herrscht. Das ist dieselbe Physik wie beim Hall-Effekt.',
      ansatz: { ok: 'Kräftegleichgewicht im Leiter: e·E = e·v·B', okWhy: 'Ladungen werden getrennt, bis die elektrische Kraft die Lorentzkraft kompensiert.', wrong: [['e·v·B = m·v²/r', 'Die Elektronen kreisen nicht, sie werden nur im Stab verschoben.'], ['U = R·I', 'Es fließt (im offenen Stab) kein Strom. Die Spannung entsteht durch Ladungstrennung.']] }
    },
    {
      id: 'fi03', area: 'felder', sub: 'induktion', diff: 2,
      title: 'Generator: nötige Drehfrequenz',
      context: 'Eine Spule (n Windungen, Fläche A) rotiert im Magnetfeld B. Welche Drehfrequenz f braucht man für die Scheitelspannung U₀?',
      syms: ['U_0', 'n', 'B', 'A', 'omega', 'f'], derive: [['omega', '2*pi*f'], ['U_0', 'n*B*A*omega']],
      given: ['U_0 = n*B*A*omega', 'omega = 2*pi*f'],
      target: { lhs: 'f', text: 'Frequenz f' },
      steps: [['U_0 = n*B*A*2*pi*f', 'ω = 2π·f einsetzen'], ['f = U_0/(2*pi*n*B*A)', 'beide Seiten : (2π·n·B·A)']],
      hints: ['Gesucht ist f, in der Formel steht aber ω. Wie hängen beide zusammen?', 'Ersetze ω durch 2π·f und teile durch alle anderen Faktoren.'],
      why: 'Bei gleichmäßiger Drehung ändert sich der Fluss sinusförmig: Φ = B·A·cos(ωt). Ableiten ergibt U = n·B·A·ω·sin(ωt). Der Scheitelwert ist n·B·A·ω.',
      ansatz: { ok: 'U₀ = n·B·A·ω mit ω = 2π·f kombinieren', okWhy: 'Die Scheitelspannung hängt von ω ab, gesucht ist f.', wrong: [['U₀ = B·l·v', 'Das ist der bewegte gerade Leiter, nicht die rotierende Spule.'], ['f = 1/T mit T = 2π·√(L·C)', 'Das ist die Thomson-Formel des Schwingkreises, hier rotiert eine Spule im Generator.']] }
    },
    {
      id: 'fi04', area: 'felder', sub: 'induktion', diff: 2,
      title: 'Windungszahl einer Spule',
      context: 'Eine lange Spule (Länge l, Querschnitt A, Kern μr) soll die Induktivität L haben. Wie viele Windungen braucht sie?',
      syms: ['L', 'mu0', 'mur', 'n', 'A', 'l'], derive: [['L', 'mu0*mur*n^2*A/l']],
      given: ['L = mu0*mur*n^2*A/l'],
      target: { lhs: 'n', text: 'Windungszahl n' },
      steps: [['L*l = mu0*mur*n^2*A', 'beide Seiten · l'], ['n^2 = L*l/(mu0*mur*A)', 'beide Seiten : (μ0·μr·A)'], ['n = sqrt(L*l/(mu0*mur*A))', 'Wurzel ziehen']],
      hints: ['n kommt quadriert vor. Zuerst n² isolieren.', 'Erst · l, dann durch μ0·μr·A teilen, zum Schluss die Wurzel.'],
      why: 'n geht quadratisch ein: Mehr Windungen erzeugen ein stärkeres Feld (Faktor n), und jede Windung erfährt dessen Flussänderung (noch einmal Faktor n).'
    },
    {
      id: 'fi05', area: 'felder', sub: 'induktion', diff: 1,
      title: 'Induktivität aus einer Messung',
      context: 'Beim Abschalten ändert sich die Stromstärke in einer Spule in der Zeit Δt um ΔI, dabei misst man U_ind. Bestimme L.',
      syms: ['U_ind', 'L', 'dI', 'dt'], derive: [['U_ind', '-L*dI/dt']],
      given: ['U_ind = -L*dI/dt'],
      target: { lhs: 'L', text: 'Induktivität L' },
      steps: [['U_ind*dt = -L*dI', 'beide Seiten · Δt'], ['L = -U_ind*dt/dI', 'beide Seiten : (−ΔI)']],
      hints: ['Hol Δt aus dem Nenner.', 'Dann durch −ΔI teilen. Beim Abschalten ist ΔI negativ, so wird L positiv.'],
      why: 'Selbstinduktion: Die Spule erzeugt bei jeder Stromänderung eine Spannung, die dieser Änderung entgegenwirkt (Lenz). L misst, wie stark dieser Effekt ist.'
    },
    {
      id: 'fi06', area: 'felder', sub: 'induktion', diff: 3,
      title: 'Strom für eine gespeicherte Feldenergie',
      context: 'Eine lange Spule (n, A, l, μr) soll die Energie W in ihrem Magnetfeld speichern. Welcher Strom I ist nötig?',
      syms: ['W', 'L', 'I', 'mu0', 'mur', 'n', 'A', 'l'], derive: [['L', 'mu0*mur*n^2*A/l'], ['W', '1/2*L*I^2']],
      given: ['W = 1/2*L*I^2', 'L = mu0*mur*n^2*A/l'],
      target: { lhs: 'I', text: 'Stromstärke I (ohne L)' },
      steps: [
        ['W = 1/2*mu0*mur*n^2*A/l*I^2', 'L einsetzen'],
        ['2*W*l = mu0*mur*n^2*A*I^2', 'beide Seiten · 2 und · l'],
        ['I^2 = 2*W*l/(mu0*mur*n^2*A)', 'beide Seiten : (μ0·μr·n²·A)'],
        ['I = sqrt(2*W*l/(mu0*mur*n^2*A))', 'Wurzel ziehen']
      ],
      hints: ['L ist nicht gegeben, aber du kennst die Formel der langen Spule.', 'Nach dem Einsetzen: ½ und l aus den Nennern holen, I² isolieren, Wurzel ziehen.'],
      why: 'Wie beim Kondensator (½·C·U²) steckt die Energie im Feld. Bei der Spule ist es das Magnetfeld, und die Energie wächst mit I².',
      ansatz: { ok: 'W = ½·L·I² und L = μ0·μr·n²·A/l einsetzen', okWhy: 'Die Energieformel enthält I, die Spulenformel ersetzt das unbekannte L.', wrong: [['W = ½·C·U²', 'Das ist die Energie eines Kondensators, nicht einer Spule.'], ['U_ind = −L·ΔI/Δt', 'Eine Induktionsspannung ist nicht gegeben, es geht um die gespeicherte Energie.']] }
    },
    {
      id: 'fi07', area: 'felder', sub: 'induktion', diff: 2,
      title: 'Leiterschleife wird ins Feld geschoben',
      context: 'Eine Spule mit n Windungen (Breite l) wird mit konstanter Geschwindigkeit v in ein homogenes Magnetfeld B geschoben. Bestimme U_ind.',
      syms: ['U_ind', 'n', 'dPhi', 'dt', 'B', 'l', 'v'], derive: [['dPhi', 'B*l*v*dt'], ['U_ind', '-n*dPhi/dt']],
      given: ['U_ind = -n*dPhi/dt', 'dPhi = B*l*v*dt'],
      target: { lhs: 'U_ind', text: 'Induktionsspannung U_ind (ohne ΔΦ und Δt)' },
      steps: [['U_ind = -n*B*l*v*dt/dt', 'ΔΦ einsetzen'], ['U_ind = -n*B*l*v', 'Δt kürzt sich']],
      hints: ['Jetzt ändert sich die Fläche im Feld: In der Zeit Δt kommt der Streifen ΔA = l·v·Δt dazu.', 'Setze ΔΦ = B·l·v·Δt ins Induktionsgesetz ein. Δt kürzt sich.'],
      why: 'Diesmal ändert sich nicht B, sondern die vom Feld durchsetzte Fläche. Das Ergebnis passt zum bewegten Leiter (U = B·l·v), nur n-mal so groß.',
      ansatz: { ok: 'U_ind = −n·ΔΦ/Δt mit ΔΦ = B·ΔA und ΔA = l·v·Δt', okWhy: 'Die Fläche im Feld wächst gleichmäßig, B bleibt konstant.', wrong: [['ΔΦ = A·ΔB', 'Das Magnetfeld ist konstant. Es ändert sich die Fläche, die im Feld liegt.'], ['U = −L·ΔI/Δt', 'Das ist Selbstinduktion. Hier wird die Spannung durch die Bewegung im äußeren Feld erzeugt.']] }
    },

    // =====================================================================================
    // SCHWINGUNGEN & WELLEN
    // =====================================================================================
    {
      id: 'sw01', area: 'wellen', sub: 'mech', diff: 1,
      title: 'Federkonstante aus der Schwingungsdauer',
      context: 'Ein Federpendel mit der Masse m schwingt mit der Periodendauer T. Bestimme die Federkonstante D.',
      syms: ['T', 'm', 'D'], derive: [['T', '2*pi*sqrt(m/D)']],
      given: ['T = 2*pi*sqrt(m/D)'],
      target: { lhs: 'D', text: 'Federkonstante D' },
      steps: [['T/(2*pi) = sqrt(m/D)', 'beide Seiten : 2π'], ['T^2/(4*pi^2) = m/D', 'beide Seiten quadrieren'], ['D = 4*pi^2*m/T^2', 'nach D umstellen']],
      hints: ['Die Wurzel muss weg. Isoliere sie erst und quadriere dann.', 'Beim Quadrieren wird aus 2π ein 4π². D steht danach im Nenner.'],
      why: 'Eine härtere Feder (größeres D) zieht stärker zurück, das Pendel schwingt schneller. Eine größere Masse ist träger, das Pendel schwingt langsamer.'
    },
    {
      id: 'sw02', area: 'wellen', sub: 'mech', diff: 1,
      title: 'Fallbeschleunigung mit dem Fadenpendel',
      context: 'Ein Fadenpendel der Länge l hat (bei kleinen Auslenkungen) die Periodendauer T. Bestimme g.',
      syms: ['T', 'l', 'g'], derive: [['T', '2*pi*sqrt(l/g)']],
      given: ['T = 2*pi*sqrt(l/g)'],
      target: { lhs: 'g', text: 'Fallbeschleunigung g' },
      steps: [['T/(2*pi) = sqrt(l/g)', 'beide Seiten : 2π'], ['T^2/(4*pi^2) = l/g', 'quadrieren'], ['g = 4*pi^2*l/T^2', 'nach g umstellen']],
      hints: ['Gleiches Vorgehen wie beim Federpendel: Wurzel isolieren, quadrieren.', 'g steht im Nenner, also über Kreuz nach oben holen.'],
      why: 'Für kleine Winkel ist die Rückstellkraft proportional zur Auslenkung (sin α ≈ α), deshalb schwingt das Pendel harmonisch. Die Masse fällt dabei heraus.'
    },
    {
      id: 'sw03', area: 'wellen', sub: 'mech', diff: 2,
      title: 'Masse aus der Frequenz eines Federpendels',
      context: 'Ein Federpendel (Federkonstante D) schwingt mit der Frequenz f. Wie groß ist die Masse m?',
      syms: ['f', 'D', 'm', 'T'], derive: [['T', '2*pi*sqrt(m/D)'], ['f', '1/T']],
      given: ['T = 2*pi*sqrt(m/D)', 'f = 1/T'],
      target: { lhs: 'm', text: 'Masse m (ohne T)' },
      steps: [['1/f = 2*pi*sqrt(m/D)', 'T = 1/f einsetzen'], ['1/f^2 = 4*pi^2*m/D', 'beide Seiten quadrieren'], ['m = D/(4*pi^2*f^2)', 'beide Seiten · D und : (4π²)']],
      hints: ['Gegeben ist f, die Formel enthält T. Ersetze T = 1/f.', 'Quadrieren: (1/f)² = 1/f² und (2π·√(m/D))² = 4π²·m/D.'],
      why: 'Frequenz und Periodendauer sind Kehrwerte. Doppelte Frequenz heißt also ein Viertel der Masse.',
      ansatz: { ok: 'T = 2π·√(m/D) mit T = 1/f kombinieren', okWhy: 'Die Pendelformel enthält m, gegeben ist aber die Frequenz.', wrong: [['f = D·m', 'Die Schwingungsfrequenz hängt nicht linear von m ab, sondern über eine Wurzel.'], ['T = 2π·√(l/g)', 'Das ist das Fadenpendel. Beim Federpendel zählen D und m.']] }
    },
    {
      id: 'sw04', area: 'wellen', sub: 'em', diff: 2,
      title: 'Kapazität im Schwingkreis',
      context: 'Ein Schwingkreis mit der Spule L soll mit der Frequenz f schwingen. Welche Kapazität C braucht man?',
      syms: ['T', 'L', 'C', 'f'], derive: [['T', '2*pi*sqrt(L*C)'], ['f', '1/T']],
      given: ['T = 2*pi*sqrt(L*C)', 'f = 1/T'],
      target: { lhs: 'C', text: 'Kapazität C' },
      steps: [['1/f = 2*pi*sqrt(L*C)', 'T = 1/f einsetzen'], ['1/f^2 = 4*pi^2*L*C', 'quadrieren'], ['C = 1/(4*pi^2*f^2*L)', 'beide Seiten : (4π²·L)']],
      hints: ['Ersetze T durch 1/f.', 'Quadrieren, dann durch alles teilen, was bei C steht.'],
      why: 'Die Thomson-Formel: Im Schwingkreis pendelt die Energie zwischen dem E-Feld des Kondensators und dem B-Feld der Spule hin und her.',
      ansatz: { ok: 'Thomson-Formel T = 2π·√(L·C) mit T = 1/f', okWhy: 'Die Thomson-Formel verbindet L und C mit der Periodendauer.', wrong: [['W = ½·C·U²', 'Eine Spannung oder Energie ist nicht gegeben.'], ['f = 1/(R·C)', 'Das ist keine Schwingungsformel. R·C ist die Zeitkonstante beim Entladen.']] }
    },
    {
      id: 'sw05', area: 'wellen', sub: 'em', diff: 3,
      title: 'Thomson-Formel über die Energie herleiten',
      context: 'In einem ungedämpften Schwingkreis pendelt die Energie zwischen Kondensator und Spule. Leite die Kreisfrequenz ω her (Tipp: I₀ = ω·Q₀).',
      syms: ['L', 'I_0', 'Q_0', 'C', 'omega'], derive: [['omega', '1/sqrt(L*C)'], ['I_0', 'omega*Q_0']],
      given: ['I_0 = omega*Q_0'],
      info: ['W_el = Q_0^2/(2*C)', 'W_mag = 1/2*L*I_0^2'], extra: ['W_el', 'W_mag'],
      target: { lhs: 'omega', text: 'Kreisfrequenz ω' },
      steps: [
        ['1/2*L*I_0^2 = 1/2*Q_0^2/C', 'Energieerhaltung: maximale magnetische = maximale elektrische Energie'],
        ['L*omega^2*Q_0^2 = Q_0^2/C', 'I₀ = ω·Q₀ einsetzen, beide Seiten · 2'],
        ['omega^2 = 1/(L*C)', 'Q₀² kürzt sich, beide Seiten : L'],
        ['omega = 1/sqrt(L*C)', 'Wurzel ziehen']
      ],
      hints: ['Wenn der Kondensator voll ist, fließt kein Strom. Wenn der Strom maximal ist, ist der Kondensator leer.', 'Setze ½·L·I₀² = Q₀²/(2C) und ersetze I₀ = ω·Q₀.'],
      why: 'Ohne Widerstand geht keine Energie verloren. Die ganze Energie steckt abwechselnd im Kondensator und in der Spule. Das ist genau wie beim Federpendel (½·D·s² ↔ ½·m·v²), mit L als „Masse“ und 1/C als „Federkonstante“.',
      ansatz: { ok: 'Energieerhaltung: ½·L·I₀² = Q₀²/(2C) mit I₀ = ω·Q₀', okWhy: 'Die Maximalwerte beider Energieformen müssen gleich sein. I₀ = ω·Q₀ bringt ω ins Spiel.', wrong: [['Kräftegleichgewicht wie beim Wien-Filter', 'Im Schwingkreis gibt es keine Kräfte auf ein Teilchen, es geht um Energie.'], ['U = R·I', 'Ein idealer Schwingkreis hat keinen Widerstand.']] }
    },
    {
      id: 'sw06', area: 'wellen', sub: 'wellen', diff: 1,
      title: 'Wellenlänge aus Periodendauer',
      context: 'Eine Welle breitet sich mit der Geschwindigkeit c aus und hat die Periodendauer T. Wie groß ist ihre Wellenlänge?',
      syms: ['c', 'lambda', 'f', 'T'], derive: [['f', '1/T'], ['c', 'lambda*f']],
      given: ['c = lambda*f', 'f = 1/T'],
      target: { lhs: 'lambda', text: 'Wellenlänge λ (ohne f)' },
      steps: [['lambda = c/f', 'c = λ·f nach λ umstellen'], ['lambda = c*T', 'f = 1/T einsetzen: durch 1/T teilen = mit T multiplizieren']],
      hints: ['Löse c = λ·f nach λ auf.', 'Ersetze f durch 1/T. Durch einen Bruch teilen heißt mit dem Kehrwert multiplizieren.'],
      why: 'In einer Periodendauer T läuft die Welle genau eine Wellenlänge λ weiter. Daher λ = c·T.'
    },
    {
      id: 'sw07', area: 'wellen', sub: 'wellen', diff: 2,
      title: 'Eigenfrequenzen einer Saite',
      context: 'Eine beidseitig eingespannte Saite der Länge l schwingt in ihrer k-ten Eigenschwingung, die Welle läuft mit c. Bestimme die Frequenz f.',
      syms: ['l', 'k', 'lambda', 'c', 'f'], derive: [['lambda', '2*l/k'], ['f', 'c/lambda']], ranges: { k: [1, 4] },
      given: ['l = k*lambda/2', 'c = lambda*f'],
      target: { lhs: 'f', text: 'Frequenz f (ohne λ)' },
      steps: [['lambda = 2*l/k', 'l = k·λ/2 nach λ umstellen'], ['f = c/lambda', 'c = λ·f nach f umstellen'], ['f = k*c/(2*l)', 'λ einsetzen']],
      hints: ['Bei einer stehenden Welle mit zwei festen Enden passen genau k halbe Wellenlängen auf die Saite.', 'λ = 2l/k in f = c/λ einsetzen. Durch einen Bruch teilen = mit dem Kehrwert multiplizieren.'],
      why: 'An festen Enden muss ein Knoten sein. Deshalb sind nur Wellenlängen möglich, bei denen ein ganzzahliges Vielfaches von λ/2 genau auf die Saite passt.',
      ansatz: { ok: 'Eigenschwingungsbedingung l = k·λ/2 und c = λ·f', okWhy: 'Die Randbedingung legt λ fest, die Ausbreitungsgeschwindigkeit verbindet λ mit f.', wrong: [['l = k·λ', 'Zwischen zwei Knoten liegt nur eine halbe Wellenlänge. Die Grundschwingung hat λ = 2l.'], ['l = (2k − 1)·λ/4', 'Das gilt für ein offenes Ende (Knoten und Bauch). Bei einer beidseitig festen Saite sind beide Enden Knoten.']] }
    },
    {
      id: 'sw08', area: 'wellen', sub: 'interferenz', diff: 2,
      title: 'Wellenlänge am Doppelspalt (Kleinwinkelnäherung)',
      context: 'Laserlicht fällt auf einen Doppelspalt (Spaltabstand d). Auf dem Schirm im Abstand a hat das k-te Maximum den Abstand s_k von der Mitte. Bestimme λ.',
      syms: ['d', 'alpha', 'k', 'lambda', 's_k', 'a'], derive: [['alpha', 'arcsin(k*lambda/d)'], ['s_k', 'a*tan(alpha)']],
      ranges: { lambda: [1e-5, 5e-5] },
      given: ['d*sin(alpha) = k*lambda', 'tan(alpha) = s_k/a'],
      target: { lhs: 'lambda', text: 'Wellenlänge λ (ohne α)' },
      steps: [['sin(alpha) = s_k/a', 'Kleinwinkelnäherung: sin α ≈ tan α'], ['d*s_k/a = k*lambda', 'in die Maximumbedingung einsetzen'], ['lambda = d*s_k/(k*a)', 'beide Seiten : k']],
      hints: ['Du hast zwei Gleichungen mit α. Bei kleinen Winkeln darf man sin α und tan α gleichsetzen.', 'Ersetze sin α durch s_k/a und löse nach λ auf.'],
      why: 'Ein Maximum entsteht, wo der Gangunterschied Δs = d·sin α ein Vielfaches von λ ist. Weil s_k ≪ a ist, sind die Winkel winzig und sin α ≈ tan α ≈ α.',
      ansatz: { ok: 'Maximumbedingung d·sin α = k·λ, Geometrie tan α = s_k/a, Kleinwinkelnäherung', okWhy: 'Die Interferenzbedingung enthält λ, die Geometrie verbindet α mit den Messgrößen.', wrong: [['d·sin α = (2k + 1)·λ/2', 'Das ist die Bedingung für Minima (destruktive Interferenz).'], ['c = λ·f', 'Die Frequenz ist unbekannt, so kommt man nicht weiter.']] }
    },
    {
      id: 'sw09', area: 'wellen', sub: 'interferenz', diff: 2,
      title: 'Gitterkonstante aus einer Messung',
      context: 'Licht der Wellenlänge λ fällt auf ein Gitter. Das k-te Maximum liegt auf dem Schirm (Abstand a) bei s_k. Bestimme die Gitterkonstante d (ohne Näherung).',
      syms: ['d', 'alpha', 'k', 'lambda', 's_k', 'a'], derive: [['s_k', 'a*tan(alpha)'], ['d', 'k*lambda/sin(alpha)']],
      given: ['d*sin(alpha) = k*lambda', 'tan(alpha) = s_k/a'],
      target: { lhs: 'd', text: 'Gitterkonstante d (mit α)' },
      steps: [['alpha = arctan(s_k/a)', 'Winkel aus der Schirmgeometrie'], ['d = k*lambda/sin(alpha)', 'Maximumbedingung : sin α']],
      hints: ['Bei großen Winkeln (Gitter!) darf man nicht nähern. Bestimme α exakt.', 'α = arctan(s_k/a), dann d·sin α = k·λ nach d auflösen.'],
      why: 'Beim Gitter liegen die Maxima weit außen, die Kleinwinkelnäherung wäre ungenau. Man rechnet deshalb zuerst den Winkel aus.',
      ansatz: { ok: 'Erst α = arctan(s_k/a), dann d·sin α = k·λ', okWhy: 'Ohne Näherung braucht man den echten Winkel.', wrong: [['d = k·λ·a/s_k', 'Das ist die Kleinwinkelnäherung. Beim Gitter sind die Winkel dafür meist zu groß.'], ['d = k·λ', 'Dann wäre sin α = 1, das Maximum läge bei 90°.']] }
    },
    {
      id: 'sw10', area: 'wellen', sub: 'interferenz', diff: 1,
      title: 'Michelson-Interferometer',
      context: 'Ein Spiegel im Michelson-Interferometer wird um Δx verschoben. Dabei zählt man N Maxima, die durch die Mitte laufen. Bestimme λ.',
      syms: ['dx', 'N', 'lambda'], derive: [['dx', 'N*lambda/2']],
      target: { lhs: 'lambda', text: 'Wellenlänge λ' },
      steps: [['2*dx = N*lambda', 'Gangunterschied ändert sich um 2Δx, pro λ ein Maximum'], ['lambda = 2*dx/N', 'beide Seiten : N']],
      hints: ['Das Licht läuft den Weg zum Spiegel hin UND zurück.', 'Die Gangunterschiedsänderung ist 2·Δx, und jedes Maximum entspricht einer Wellenlänge.'],
      why: 'Verschiebt man den Spiegel um Δx, wird der Lichtweg um 2·Δx länger. Jedes Mal, wenn sich der Gangunterschied um λ ändert, erscheint wieder ein Maximum.',
      ansatz: { ok: '2·Δx = N·λ', okWhy: 'Hin- und Rückweg: Der Gangunterschied ändert sich um das Doppelte der Spiegelverschiebung.', wrong: [['Δx = N·λ', 'Der Rückweg fehlt: Der Lichtweg ändert sich um 2·Δx.'], ['Δx = N·λ/4', 'Das wäre nur ein Viertel der Wegänderung pro Maximum, hier stimmt die Geometrie nicht.']] }
    },

    // =====================================================================================
    // QUANTENOBJEKTE
    // =====================================================================================
    {
      id: 'qp01', area: 'quanten', sub: 'photon', diff: 1,
      title: 'Photonenenergie aus der Wellenlänge',
      context: 'Licht hat die Wellenlänge λ. Wie viel Energie trägt ein Photon?',
      syms: ['E_Ph', 'h', 'f', 'c', 'lambda'], derive: [['f', 'c/lambda'], ['E_Ph', 'h*f']],
      given: ['E = h*f', 'c = lambda*f'],
      target: { lhs: 'E', text: 'Photonenenergie E (ohne f)' },
      steps: [['f = c/lambda', 'c = λ·f nach f umstellen'], ['E = h*c/lambda', 'in E = h·f einsetzen']],
      hints: ['Gegeben ist λ, die Formel braucht f.', 'f = c/λ einsetzen.'],
      why: 'Licht besteht aus Photonen mit der Energie h·f. Kürzere Wellenlänge bedeutet energiereichere Photonen. Blau hat mehr Energie als Rot.'
    },
    {
      id: 'qp02', area: 'quanten', sub: 'photon', diff: 2,
      title: 'Photoeffekt: Gegenspannung',
      context: 'Licht der Frequenz f löst aus einer Kathode (Austrittsarbeit W_A) Elektronen aus. Bestimme die Gegenspannung U_G, bei der der Strom gerade null wird.',
      syms: ['h', 'f', 'W_A', 'E_kin', 'e', 'U_G'], derive: [['E_kin', 'h*f - W_A'], ['U_G', 'E_kin/e']],
      given: ['h*f = W_A + E_kin', 'E_kin = e*U_G'],
      target: { lhs: 'U_G', text: 'Gegenspannung U_G (ohne E_kin)' },
      steps: [['h*f = W_A + e*U_G', 'E_kin = e·U_G einsetzen'], ['e*U_G = h*f - W_A', 'beide Seiten − W_A'], ['U_G = h*f/e - W_A/e', 'beide Seiten : e (jeden Summanden!)']],
      hints: ['Die schnellsten Elektronen werden genau dann gestoppt, wenn ihre kinetische Energie gleich e·U_G ist.', 'Setze ein, bring W_A auf die andere Seite und teile JEDEN Summanden durch e.'],
      why: 'Einstein: Ein Photon gibt seine ganze Energie an ein Elektron ab. Ein Teil (W_A) wird zum Herauslösen gebraucht, der Rest ist Bewegungsenergie. U_G(f) ist eine Gerade mit Steigung h/e.',
      ansatz: { ok: 'Energiebilanz h·f = W_A + E_kin mit E_kin = e·U_G', okWhy: 'Die Gegenspannung bremst die schnellsten Elektronen genau ab, wenn e·U_G = E_kin,max.', wrong: [['h·f = e·U_G', 'Die Austrittsarbeit fehlt. Ein Teil der Photonenenergie wird zum Herauslösen gebraucht.'], ['e·U_G = ½·m·v² mit v = c', 'Elektronen fliegen nicht mit Lichtgeschwindigkeit.']] }
    },
    {
      id: 'qp03', area: 'quanten', sub: 'photon', diff: 1,
      title: 'Grenzfrequenz beim Photoeffekt',
      context: 'Ab welcher Frequenz f_G löst Licht aus einem Metall mit der Austrittsarbeit W_A überhaupt Elektronen aus?',
      syms: ['h', 'f_G', 'W_A'], derive: [['f_G', 'W_A/h']],
      info: ['h*f = W_A + E_kin'], extra: ['f', 'E_kin'],
      target: { lhs: 'f_G', text: 'Grenzfrequenz f_G' },
      steps: [['h*f_G = W_A', 'an der Grenzfrequenz ist E_kin = 0'], ['f_G = W_A/h', 'beide Seiten : h']],
      hints: ['Bei der Grenzfrequenz reicht die Energie gerade so zum Herauslösen.', 'Setze E_kin = 0 in die Einstein-Gleichung.'],
      why: 'Unterhalb von f_G passiert nichts, egal wie hell das Licht ist. Das war ein entscheidender Hinweis auf Photonen.',
      ansatz: { ok: 'Einstein-Gleichung mit E_kin = 0', okWhy: 'Grenzfall: Die Photonenenergie reicht gerade für die Austrittsarbeit.', wrong: [['E_kin = W_A', 'An der Grenze haben die Elektronen keine Bewegungsenergie.'], ['f_G = c/λ mit λ = W_A', 'W_A ist eine Energie, keine Wellenlänge. Die Einheiten passen nicht.']] }
    },
    {
      id: 'qp04', area: 'quanten', sub: 'photon', diff: 2,
      title: 'Impuls eines Photons',
      context: 'Zeige, dass der Impuls eines Photons gleich seiner Energie geteilt durch c ist.',
      syms: ['p', 'h', 'lambda', 'E_Ph', 'f', 'c'], derive: [['lambda', 'c/f'], ['p', 'h/lambda'], ['E_Ph', 'h*f']],
      given: ['p = h/lambda', 'E = h*f', 'c = lambda*f'],
      target: { lhs: 'p', text: 'Impuls p (mit E und c)' },
      steps: [['p = h*f/c', 'λ = c/f einsetzen'], ['p = E/c', 'h·f = E ersetzen']],
      hints: ['Ersetze λ, sodass f in der Impulsformel auftaucht.', 'h·f kennst du schon: Das ist die Photonenenergie.'],
      why: 'Photonen haben keine Ruhemasse, tragen aber Impuls. Das zeigt sich zum Beispiel beim Strahlungsdruck oder beim Compton-Effekt.',
      ansatz: { ok: 'p = h/λ mit λ = c/f und E = h·f', okWhy: 'Alle drei Formeln verbinden p, λ, f und E.', wrong: [['p = m·v', 'Ein Photon hat keine Ruhemasse, p = m·v gilt hier nicht.'], ['E = ½·m·v²', 'Das ist die klassische kinetische Energie und gilt nicht für Photonen.']] }
    },
    {
      id: 'qm01', area: 'quanten', sub: 'materie', diff: 3,
      title: 'De-Broglie-Wellenlänge beschleunigter Elektronen',
      context: 'Elektronen werden mit der Spannung U beschleunigt. Leite ihre De-Broglie-Wellenlänge λ in Abhängigkeit von U her.',
      syms: ['lambda', 'h', 'p', 'm', 'v', 'e', 'U'], derive: [['v', 'sqrt(2*e*U/m)'], ['p', 'm*v'], ['lambda', 'h/p']],
      given: ['lambda = h/p', 'p = m*v', 'e*U = 1/2*m*v^2'],
      target: { lhs: 'lambda', text: 'Wellenlänge λ (nur mit h, m, e, U)' },
      steps: [
        ['v = sqrt(2*e*U/m)', 'Energiesatz nach v umstellen'],
        ['p = m*sqrt(2*e*U/m)', 'v in p = m·v einsetzen'],
        ['p = sqrt(2*m*e*U)', 'm als √(m²) unter die Wurzel ziehen, ein m kürzt sich'],
        ['lambda = h/sqrt(2*m*e*U)', 'p in λ = h/p einsetzen']
      ],
      hints: ['Die Kette ist: U → v → p → λ.', 'Tipp für den Impuls: m·√(2eU/m) = √(m²·2eU/m) = √(2meU).'],
      why: 'Auch Teilchen haben Welleneigenschaften: λ = h/p. Weil die Elektronen bei der Beschleunigung schneller werden, wird ihre Wellenlänge kleiner. Das sieht man bei der Elektronenbeugung am Graphit.',
      ansatz: { ok: 'λ = h/p mit p = m·v und v aus dem Energiesatz e·U = ½·m·v²', okWhy: 'De Broglie verbindet λ mit p. Den Impuls bekommt man aus der Beschleunigungsenergie.', wrong: [['λ = c/f', 'Das gilt für Licht. Elektronen sind keine Photonen und nicht lichtschnell.'], ['λ = h·c/(e·U)', 'Das ist die Wellenlänge eines Photons mit der Energie e·U, nicht die eines Elektrons.']] }
    },
    {
      id: 'qm02', area: 'quanten', sub: 'materie', diff: 2,
      title: 'Spannung für eine gewünschte Elektronenwellenlänge',
      context: 'Für ein Beugungsexperiment sollen Elektronen die Wellenlänge λ haben. Welche Beschleunigungsspannung U braucht man?',
      syms: ['lambda', 'h', 'm', 'e', 'U'], derive: [['lambda', 'h/sqrt(2*m*e*U)']],
      given: ['lambda = h/sqrt(2*m*e*U)'],
      target: { lhs: 'U', text: 'Beschleunigungsspannung U' },
      steps: [['lambda^2 = h^2/(2*m*e*U)', 'beide Seiten quadrieren'], ['2*m*e*U*lambda^2 = h^2', 'beide Seiten · 2meU'], ['U = h^2/(2*m*e*lambda^2)', 'beide Seiten : (2·m·e·λ²)']],
      hints: ['Die Wurzel stört. Quadriere die ganze Gleichung.', 'Danach steht U im Nenner. Mit dem Nenner multiplizieren und durch den Rest teilen.'],
      why: 'Je kleiner die gewünschte Wellenlänge, desto größer muss der Impuls sein, also desto höher die Spannung (U ~ 1/λ²).'
    },
    {
      id: 'qm03', area: 'quanten', sub: 'photon', diff: 3,
      title: 'Planck-Konstante aus zwei Messpunkten',
      context: 'Beim Photoeffekt misst man bei f₁ die Gegenspannung U₁ und bei f₂ die Gegenspannung U₂. Bestimme h, ohne W_A zu kennen.',
      syms: ['h', 'e', 'W_A', 'f_1', 'f_2', 'U_1', 'U_2'], derive: [['U_1', '(h*f_1 - W_A)/e'], ['U_2', '(h*f_2 - W_A)/e']],
      info: ['e*U_G = h*f - W_A'], extra: ['U_G', 'f'],
      target: { lhs: 'h', text: 'Planck-Konstante h (ohne W_A)' },
      steps: [
        ['e*U_1 = h*f_1 - W_A', 'Einstein-Gleichung für Messpunkt 1'],
        ['e*U_2 = h*f_2 - W_A', 'Einstein-Gleichung für Messpunkt 2'],
        ['e*(U_2 - U_1) = h*(f_2 - f_1)', 'Gleichungen voneinander abziehen: W_A fällt weg'],
        ['h = e*(U_2 - U_1)/(f_2 - f_1)', 'beide Seiten : (f₂ − f₁)']
      ],
      sortGroups: [[0, 1]],
      hints: ['Zwei Gleichungen, zwei Unbekannte (h und W_A). Wie wirst du W_A los?', 'Ziehe die beiden Einstein-Gleichungen voneinander ab.'],
      why: 'U_G(f) ist eine Gerade: U_G = (h/e)·f − W_A/e. Aus zwei Punkten bekommt man die Steigung h/e, so hat Millikan h gemessen.',
      ansatz: { ok: 'Einstein-Gleichung für beide Messpunkte aufstellen und subtrahieren', okWhy: 'Durch die Differenz fällt die unbekannte Austrittsarbeit heraus.', wrong: [['h = e·U₁/f₁', 'Damit würde W_A vergessen. Die Gerade geht nicht durch den Ursprung.'], ['h = W_A/f₁', 'W_A ist unbekannt, und das gilt nur an der Grenzfrequenz.']] }
    },

    // =====================================================================================
    // ATOMHÜLLE & ATOMKERN
    // =====================================================================================
    {
      id: 'ah01', area: 'atom', sub: 'huelle', diff: 3,
      title: 'Wellenlänge einer Spektrallinie des Wasserstoffs',
      context: 'Ein Elektron im Wasserstoffatom springt vom Niveau n₂ auf das Niveau n₁ (n₂ > n₁). Leite die Wellenlänge des ausgesandten Photons her.',
      syms: ['dE', 'E_1', 'n_1', 'n_2', 'h', 'c', 'lambda'], derive: [['dE', 'E_1/n_2^2 - E_1/n_1^2'], ['lambda', 'h*c/dE']],
      given: ['dE = h*c/lambda'],
      info: ['E_n = E_1/n^2'], extra: ['E_n', 'n'],
      target: { lhs: 'lambda', text: 'Wellenlänge λ (ohne ΔE)' },
      steps: [
        ['dE = E_1/n_2^2 - E_1/n_1^2', 'Energiedifferenz: oberes minus unteres Niveau'],
        ['dE = E_1*(1/n_2^2 - 1/n_1^2)', 'E₁ ausklammern'],
        ['h*c/lambda = E_1*(1/n_2^2 - 1/n_1^2)', 'ΔE = h·c/λ einsetzen'],
        ['lambda = h*c/(E_1*(1/n_2^2 - 1/n_1^2))', 'nach λ auflösen']
      ],
      hints: ['Die Photonenenergie ist die Differenz der beiden Energieniveaus.', 'ΔE = E_{n₂} − E_{n₁} mit E_n = E₁/n². Dann ΔE = h·c/λ nach λ umstellen.'],
      why: 'Atome können nur bestimmte Energien haben. Beim Sprung nach unten wird genau die Differenz als Photon abgegeben, daher sieht man einzelne Linien statt eines kontinuierlichen Spektrums. E₁ ≈ −13,6 eV ist negativ, das Ergebnis also positiv.',
      ansatz: { ok: 'ΔE = E_{n₂} − E_{n₁} mit E_n = E₁/n², und ΔE = h·c/λ', okWhy: 'Energieerhaltung: Die Energie des Photons ist genau die Energiedifferenz der Niveaus.', wrong: [['ΔE = E₁/(n₂ − n₁)²', 'Man muss die Energien der Niveaus einzeln ausrechnen und dann subtrahieren, nicht die Quantenzahlen.'], ['λ = h/p', 'Das ist die De-Broglie-Wellenlänge eines Teilchens, nicht die Wellenlänge des Photons.']] }
    },
    {
      id: 'ah02', area: 'atom', sub: 'huelle', diff: 1,
      title: 'Wellenlänge aus einer Energiedifferenz',
      context: 'Bei einem Übergang wird die Energie ΔE frei. Welche Wellenlänge hat das Photon?',
      syms: ['dE', 'h', 'f', 'c', 'lambda'], derive: [['f', 'c/lambda'], ['dE', 'h*f']],
      given: ['dE = h*f', 'c = lambda*f'],
      target: { lhs: 'lambda', text: 'Wellenlänge λ' },
      steps: [['dE = h*c/lambda', 'f = c/λ einsetzen'], ['lambda = h*c/dE', 'nach λ umstellen']],
      hints: ['Ersetze f durch c/λ.', 'λ steht im Nenner: mit λ multiplizieren, durch ΔE teilen.'],
      why: 'Größere Energiesprünge erzeugen kürzere Wellenlängen. Linien im UV entsprechen großen, im Infrarot kleinen Sprüngen.'
    },
    {
      id: 'ah03', area: 'atom', sub: 'huelle', diff: 2,
      title: 'Breite eines Potentialtopfs',
      context: 'Ein Elektron (Masse m) in einem eindimensionalen, unendlich hohen Potentialtopf hat im Zustand n die Energie E_n. Wie breit ist der Topf?',
      syms: ['E_n', 'h', 'n', 'm', 'L_T'], derive: [['E_n', 'h^2*n^2/(8*m*L^2)']], ranges: { n: [1, 4] }, names: { n: 'Quantenzahl' },
      given: ['E_n = h^2*n^2/(8*m*L^2)'],
      target: { lhs: 'L', text: 'Topfbreite L' },
      steps: [['E_n*L^2 = h^2*n^2/(8*m)', 'beide Seiten · L²'], ['L^2 = h^2*n^2/(8*m*E_n)', 'beide Seiten : E_n'], ['L = sqrt(h^2*n^2/(8*m*E_n))', 'Wurzel ziehen']],
      hints: ['L² steht im Nenner. Erst damit multiplizieren.', 'Danach L² isolieren und die Wurzel ziehen. Ergebnis gleichwertig: L = n·h/√(8·m·E_n).'],
      why: 'Je enger ein Teilchen eingesperrt ist, desto größer ist seine Mindestenergie. Das erklärt zum Beispiel die Farben von Farbstoffmolekülen.'
    },
    {
      id: 'ah04', area: 'atom', sub: 'huelle', diff: 3,
      title: 'Energieniveaus im Potentialtopf herleiten',
      context: 'Im unendlich hohen Potentialtopf der Breite L bildet die Materiewelle eines Elektrons eine stehende Welle. Leite die Energien E_n her.',
      syms: ['L_T', 'n', 'lambda', 'h', 'p', 'm', 'E_n'], derive: [['lambda', '2*L/n'], ['p', 'h/lambda'], ['E_n', 'p^2/(2*m)']], ranges: { n: [1, 4] }, names: { n: 'Quantenzahl' },
      given: ['L = n*lambda/2', 'lambda = h/p', 'E_n = p^2/(2*m)'],
      target: { lhs: 'E_n', text: 'Energie E_n (nur mit h, n, m, L)' },
      steps: [
        ['lambda = 2*L/n', 'stehende Welle: L = n·λ/2 nach λ'],
        ['p = h*n/(2*L)', 'λ in p = h/λ einsetzen'],
        ['E_n = (h*n/(2*L))^2/(2*m)', 'p in E = p²/(2m) einsetzen'],
        ['E_n = h^2*n^2/(8*m*L^2)', 'ausquadrieren: 4·2 = 8']
      ],
      hints: ['An den Wänden muss die Welle Knoten haben, wie bei einer eingespannten Saite.', 'Kette: L → λ → p → E. Achtung beim Quadrieren: (2L)² = 4L².'],
      why: 'Weil nur stehende Wellen passen, sind nur bestimmte Wellenlängen erlaubt, und damit nur bestimmte Impulse und Energien. Daher kommt die Quantisierung der Energie.',
      ansatz: { ok: 'Stehende Welle L = n·λ/2, De Broglie λ = h/p und E = p²/(2m)', okWhy: 'Die Randbedingung quantisiert λ, und über p wird daraus eine quantisierte Energie.', wrong: [['E = h·f mit f = c/λ', 'Das ist die Energie eines Photons, das Elektron ist aber ein massebehaftetes Teilchen.'], ['L = n·λ', 'Zwischen zwei Knoten passt nur eine halbe Wellenlänge.']] }
    },
    {
      id: 'ah05', area: 'atom', sub: 'huelle', diff: 2,
      title: 'Franck-Hertz-Versuch: Wellenlänge des Leuchtens',
      context: 'Beim Franck-Hertz-Versuch fällt der Strom immer nach ΔU = U ab. Die angeregten Atome senden Licht aus. Welche Wellenlänge erwartet man?',
      syms: ['e', 'U', 'h', 'c', 'lambda'], derive: [['lambda', 'h*c/(e*U)']],
      info: ['dE = e*U', 'dE = h*c/lambda'], extra: ['dE'],
      target: { lhs: 'lambda', text: 'Wellenlänge λ' },
      steps: [['e*U = h*c/lambda', 'Anregungsenergie e·U = Photonenenergie'], ['lambda = h*c/(e*U)', 'nach λ umstellen']],
      hints: ['Die Elektronen geben bei einem Stoß die Energie e·U ab. Das Atom gibt sie später als Photon wieder her.', 'Setze e·U = h·c/λ und stelle nach λ um.'],
      why: 'Die Stromabfälle in gleichen Abständen zeigen: Atome nehmen nur bestimmte Energieportionen auf. Bei Quecksilber sind das 4,9 eV, das ergibt UV-Licht von etwa 254 nm.',
      ansatz: { ok: 'Energieerhaltung: e·U = h·c/λ', okWhy: 'Die beim Stoß übertragene Energie wird als Photon wieder abgegeben.', wrong: [['e·U = ½·m·v² und λ = h/(m·v)', 'Das wäre die Wellenlänge der Elektronen, gefragt ist aber das ausgesandte Licht.'], ['λ = c/U', 'U ist eine Spannung, keine Frequenz.']] }
    },
    {
      id: 'ah06', area: 'atom', sub: 'huelle', diff: 1,
      title: 'Quantenzahl aus der Energie',
      context: 'Ein Wasserstoffatom hat die Energie E_n. In welchem Zustand n befindet sich das Elektron? (E₁ = −13,6 eV)',
      syms: ['E_n', 'E_1', 'n'], derive: [['E_n', 'E_1/n^2']], ranges: { n: [1, 5], E_n: [-3, -0.1] }, names: { n: 'Hauptquantenzahl' },
      given: ['E_n = E_1/n^2'],
      target: { lhs: 'n', text: 'Quantenzahl n' },
      steps: [['E_n*n^2 = E_1', 'beide Seiten · n²'], ['n^2 = E_1/E_n', 'beide Seiten : E_n'], ['n = sqrt(E_1/E_n)', 'Wurzel ziehen']],
      hints: ['n² steht im Nenner.', 'Erst · n², dann : E_n, dann Wurzel. Beide Energien sind negativ, der Bruch ist also positiv.'],
      why: 'Die Energieniveaus rücken nach oben immer enger zusammen (~1/n²). Bei E = 0 ist das Elektron frei, das Atom ist ionisiert.'
    },
    {
      id: 'ak01', area: 'atom', sub: 'kern', diff: 2,
      title: 'Altersbestimmung mit dem Zerfallsgesetz',
      context: 'In einer Probe sind von ursprünglich N₀ Kernen noch N übrig (Zerfallskonstante λ). Wie alt ist die Probe?',
      syms: ['N', 'N_0', 'lamZ', 't'], derive: [['N', 'N_0*exp(-lambda*t)']],
      given: ['N = N_0*exp(-lambda*t)'],
      target: { lhs: 't', text: 'Zeit t' },
      steps: [['N/N_0 = exp(-lambda*t)', 'beide Seiten : N₀'], ['ln(N/N_0) = -lambda*t', 'ln auf beiden Seiten'], ['t = -ln(N/N_0)/lambda', 'beide Seiten : (−λ)']],
      hints: ['Die e-Funktion zuerst allein stellen.', 'ln anwenden, dann durch −λ teilen. Gleichwertig: t = ln(N₀/N)/λ.'],
      why: 'Jeder Kern zerfällt zufällig mit derselben Wahrscheinlichkeit pro Zeit. Deshalb nimmt die Anzahl exponentiell ab. Mit C-14 kann man so Funde bis etwa 50 000 Jahre datieren.'
    },
    {
      id: 'ak02', area: 'atom', sub: 'kern', diff: 2,
      title: 'Halbwertszeit und Zerfallskonstante',
      context: 'Leite den Zusammenhang zwischen Halbwertszeit T½ und Zerfallskonstante λ her.',
      syms: ['N_0', 'lamZ', 'T_h'], derive: [['T_h', 'ln(2)/lambda']],
      info: ['N = N_0*exp(-lambda*t)'], extra: ['N', 't'],
      target: { lhs: 'T_h', text: 'Halbwertszeit T½' },
      steps: [['N_0/2 = N_0*exp(-lambda*T_h)', 'nach T½ ist die Hälfte übrig'], ['1/2 = exp(-lambda*T_h)', 'beide Seiten : N₀'], ['-ln(2) = -lambda*T_h', 'ln, mit ln(½) = −ln 2'], ['T_h = ln(2)/lambda', 'beide Seiten : (−λ)']],
      hints: ['Setze N(T½) = N₀/2 ins Zerfallsgesetz ein.', 'N₀ kürzt sich, dann ln anwenden.'],
      why: 'Die Halbwertszeit ist für jedes Nuklid konstant und unabhängig davon, wie viele Kerne noch da sind.',
      ansatz: { ok: 'N(T½) = N₀/2 ins Zerfallsgesetz einsetzen', okWhy: 'Das ist genau die Definition der Halbwertszeit.', wrong: [['T½ = 1/λ', 'Das ist die mittlere Lebensdauer τ. Nach τ sind noch 37 % übrig.'], ['N₀/2 = N₀ − λ·T½', 'Der Zerfall verläuft exponentiell, nicht linear.']] }
    },
    {
      id: 'ak03', area: 'atom', sub: 'kern', diff: 3,
      title: 'Alter direkt aus der Halbwertszeit',
      context: 'Das Zerfallsgesetz kann man auch mit Halbwertszeiten schreiben. Bestimme das Alter t aus N, N₀ und T½.',
      syms: ['N', 'N_0', 't', 'T_h'], derive: [['N', 'N_0*(1/2)^(t/T_h)']],
      given: ['N = N_0*(1/2)^(t/T_h)'],
      target: { lhs: 't', text: 'Zeit t' },
      steps: [
        ['N/N_0 = (1/2)^(t/T_h)', 'beide Seiten : N₀'],
        ['ln(N/N_0) = t/T_h*ln(1/2)', 'ln anwenden, Exponent als Faktor nach vorn'],
        ['ln(N/N_0) = -t/T_h*ln(2)', 'ln(½) = −ln 2'],
        ['t = -T_h*ln(N/N_0)/ln(2)', 'nach t umstellen']
      ],
      hints: ['Logarithmusgesetz: ln(aˣ) = x·ln a.', 'Nach dem Logarithmieren mit T½ multiplizieren und durch −ln 2 teilen.'],
      why: 'Nach jeder Halbwertszeit halbiert sich die Anzahl: Nach t/T½ Halbwertszeiten ist der Faktor (½)^(t/T½) übrig. Das ist das gleiche Gesetz wie mit e^(−λt).',
      ansatz: { ok: 'N/N₀ = (½)^(t/T½) logarithmieren', okWhy: 'Die Unbekannte t steht im Exponenten. Nur der Logarithmus holt sie herunter.', wrong: [['t = (N₀ − N)·T½', 'Der Zerfall ist nicht linear.'], ['t = T½·N/N₀', 'Damit würde t mit mehr Restkernen wachsen, das ist physikalisch falsch herum.']] }
    },
    {
      id: 'ak04', area: 'atom', sub: 'kern', diff: 2,
      title: 'Anzahl der Kerne aus der Aktivität',
      context: 'Eine Probe hat die Aktivität A, die Halbwertszeit des Nuklids ist T½. Wie viele radioaktive Kerne enthält sie?',
      syms: ['N', 'Akt', 'lamZ', 'T_h'], derive: [['lamZ', 'ln(2)/T_h'], ['Akt', 'lambda*N']],
      given: ['A = lambda*N', 'lambda = ln(2)/T_h'],
      target: { lhs: 'N', text: 'Anzahl N (ohne λ)' },
      steps: [['N = A/lambda', 'A = λ·N nach N umstellen'], ['N = A*T_h/ln(2)', 'λ = ln 2/T½ einsetzen']],
      hints: ['Die Aktivität ist die Zahl der Zerfälle pro Sekunde: A = λ·N.', 'Nach N umstellen und λ durch ln 2/T½ ersetzen. Durch einen Bruch teilen = mit dem Kehrwert multiplizieren.'],
      why: 'Je mehr Kerne und je kürzer die Halbwertszeit, desto mehr Zerfälle pro Sekunde. Die Einheit von A ist Becquerel: 1 Bq = 1/s.',
      ansatz: { ok: 'A = λ·N mit λ = ln 2/T½', okWhy: 'Die Aktivität verbindet N mit λ, und λ folgt aus der Halbwertszeit.', wrong: [['N = N₀·e^(−λt)', 'N₀ und t sind nicht gegeben.'], ['A = N/T½', 'Der Faktor ln 2 fehlt: λ = ln 2/T½, nicht 1/T½.']] }
    }
  ];
})(window.FT);
