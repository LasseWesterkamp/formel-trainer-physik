/* Register aller physikalischen Größen: Formelzeichen (LaTeX), Eingabe-Aliase,
   SI-Dimension [m, kg, s, A], Einheit (LaTeX), Name und Zufallsbereich für die Prüfung. */
window.FT = window.FT || {};
(function (FT) {
  'use strict';
  // Dimensionen als Exponenten von [m, kg, s, A]
  const D = {
    one: [0, 0, 0, 0], m: [1, 0, 0, 0], m2: [2, 0, 0, 0], kg: [0, 1, 0, 0], s: [0, 0, 1, 0], A: [0, 0, 0, 1],
    N: [1, 1, -2, 0], J: [2, 1, -2, 0], W: [2, 1, -3, 0], V: [2, 1, -3, -1], C: [0, 0, 1, 1], F: [-2, -1, 4, 2],
    T: [0, 1, -2, -1], Wb: [2, 1, -2, -1], H: [2, 1, -2, -2], Ohm: [2, 1, -3, -2], Vpm: [1, 1, -3, -1],
    mps: [1, 0, -1, 0], mps2: [1, 0, -2, 0], Js: [2, 1, -1, 0], Npm: [0, 1, -2, 0], Hz: [0, 0, -1, 0],
    ps: [0, 0, -1, 0], pm3: [-3, 0, 0, 0], eps: [-3, -1, 4, 2], mu: [1, 1, -2, -2], imp: [1, 1, -1, 0]
  };
  const R = (x) => '\\mathrm{' + x + '}';
  const fr = (a, b) => '\\frac{' + a + '}{' + b + '}';
  const U = {
    one: '1', m: R('m'), m2: R('m') + '^{2}', kg: R('kg'), s: R('s'), A: R('A'), N: R('N'), J: R('J'), W: R('W'),
    V: R('V'), C: R('C'), F: R('F'), T: R('T'), Wb: R('Wb'), H: R('H'), Ohm: '\\Omega',
    Vpm: fr(R('V'), R('m')), mps: fr(R('m'), R('s')), mps2: fr(R('m'), R('s') + '^{2}'),
    Js: R('J') + '\\cdot ' + R('s'), Npm: fr(R('N'), R('m')), Hz: R('Hz'), ps: fr('1', R('s')),
    pm3: fr('1', R('m') + '^{3}'), eps: fr(R('A') + '\\cdot ' + R('s'), R('V') + '\\cdot ' + R('m')),
    mu: fr(R('V') + '\\cdot ' + R('s'), R('A') + '\\cdot ' + R('m')), imp: fr(R('kg') + '\\cdot ' + R('m'), R('s'))
  };

  const SYM = {};
  function def(id, tex, aliases, unit, name, range) {
    SYM[id] = { id, tex, aliases, dim: D[unit], utex: U[unit], unitKey: unit, name, range: range || null };
  }

  // --- Kräfte, Ladungen, Felder ---
  def('F', 'F', ['F'], 'N', 'Kraft');
  def('F_L', 'F_L', ['F_L', 'FL'], 'N', 'Lorentzkraft');
  def('F_Z', 'F_Z', ['F_Z', 'FZ'], 'N', 'Zentripetalkraft');
  def('F_el', 'F_{el}', ['F_el', 'Fel'], 'N', 'elektrische Kraft');
  def('F_G', 'F_G', ['F_G', 'FG'], 'N', 'Gewichtskraft');
  def('q', 'q', ['q'], 'C', 'Ladung');
  def('Q', 'Q', ['Q'], 'C', 'Ladung');
  def('Q_0', 'Q_0', ['Q_0', 'Q0'], 'C', 'Anfangsladung');
  def('Q_1', 'Q_1', ['Q_1', 'Q1'], 'C', 'Ladung 1');
  def('Q_2', 'Q_2', ['Q_2', 'Q2'], 'C', 'Ladung 2');
  def('e', 'e', ['e'], 'C', 'Elementarladung');
  def('E', 'E', ['E'], 'Vpm', 'elektrische Feldstärke');
  def('E_H', 'E_H', ['E_H', 'EH'], 'Vpm', 'Hall-Feldstärke');
  def('U', 'U', ['U'], 'V', 'Spannung');
  def('U_B', 'U_B', ['U_B'], 'V', 'Beschleunigungsspannung');
  def('U_A', 'U_A', ['U_A'], 'V', 'Ablenkspannung');
  def('U_H', 'U_H', ['U_H'], 'V', 'Hall-Spannung');
  def('U_G', 'U_G', ['U_G'], 'V', 'Gegenspannung');
  def('U_0', 'U_0', ['U_0', 'U0'], 'V', 'Anfangs-/Scheitelspannung');
  def('U_1', 'U_1', ['U_1', 'U1'], 'V', 'Gegenspannung bei f₁');
  def('U_2', 'U_2', ['U_2', 'U2'], 'V', 'Gegenspannung bei f₂');
  def('U_ind', 'U_{ind}', ['U_ind', 'U_i', 'Uind'], 'V', 'Induktionsspannung');
  def('d', 'd', ['d'], 'm', 'Abstand / Dicke');
  def('C', 'C', ['C'], 'F', 'Kapazität');
  def('eps0', '\\varepsilon_0', ['ε_0', 'ε0', 'eps_0', 'eps0', 'epsilon_0', 'epsilon0'], 'eps', 'elektrische Feldkonstante');
  def('epsr', '\\varepsilon_r', ['ε_r', 'εr', 'eps_r', 'epsr', 'epsilon_r'], 'one', 'Permittivitätszahl');
  def('A', 'A', ['A'], 'm2', 'Fläche');
  def('W', 'W', ['W'], 'J', 'Energie');
  def('W_el', 'W_{el}', ['W_el', 'Wel'], 'J', 'elektrische Feldenergie');
  def('W_mag', 'W_{mag}', ['W_mag', 'Wmag'], 'J', 'magnetische Feldenergie');
  def('r', 'r', ['r'], 'm', 'Radius / Abstand');
  def('m', 'm', ['m'], 'kg', 'Masse');
  def('v', 'v', ['v'], 'mps', 'Geschwindigkeit');
  def('v_0', 'v_0', ['v_0', 'v0'], 'mps', 'Eintrittsgeschwindigkeit');
  def('v_y', 'v_y', ['v_y', 'vy'], 'mps', 'Geschwindigkeit in y-Richtung');
  def('x', 'x', ['x'], 'm', 'Weg in x-Richtung');
  def('y', 'y', ['y'], 'm', 'Ablenkung in y-Richtung');
  def('l', 'l', ['l'], 'm', 'Länge');
  def('b', 'b', ['b'], 'm', 'Breite');
  def('acc', 'a', ['a'], 'mps2', 'Beschleunigung');
  def('t', 't', ['t'], 's', 'Zeit');
  def('T_h', 'T_{1/2}', ['T_h', 'T_12', 'T_halb'], 's', 'Halbwertszeit');
  def('g', 'g', ['g'], 'mps2', 'Fallbeschleunigung');
  def('B', 'B', ['B'], 'T', 'magnetische Flussdichte');
  def('B_1', 'B_1', ['B_1', 'B1'], 'T', 'Flussdichte im Wien-Filter');
  def('B_2', 'B_2', ['B_2', 'B2'], 'T', 'Flussdichte im Ablenkfeld');
  def('dB', '\\Delta B', ['ΔB', 'DeltaB', 'dB'], 'T', 'Änderung der Flussdichte');
  def('I', 'I', ['I'], 'A', 'Stromstärke');
  def('I_0', 'I_0', ['I_0', 'I0'], 'A', 'Anfangs-/Scheitelstromstärke');
  def('dI', '\\Delta I', ['ΔI', 'DeltaI', 'dI'], 'A', 'Änderung der Stromstärke');
  def('n', 'n', ['n'], 'one', 'Windungszahl');
  def('n_V', 'n', ['n'], 'pm3', 'Ladungsträgerdichte');
  def('n_1', 'n_1', ['n_1', 'n1'], 'one', 'Quantenzahl des unteren Niveaus', [1, 2]);
  def('n_2', 'n_2', ['n_2', 'n2'], 'one', 'Quantenzahl des oberen Niveaus', [2.5, 5]);
  def('mu0', '\\mu_0', ['μ_0', 'μ0', 'mu_0', 'mu0'], 'mu', 'magnetische Feldkonstante');
  def('mur', '\\mu_r', ['μ_r', 'μr', 'mu_r', 'mur'], 'one', 'Permeabilitätszahl');
  def('Phi', '\\Phi', ['Φ', 'Phi'], 'Wb', 'magnetischer Fluss');
  def('dPhi', '\\Delta\\Phi', ['ΔΦ', 'DeltaPhi', 'dPhi'], 'Wb', 'Änderung des magnetischen Flusses');
  def('dt', '\\Delta t', ['Δt', 'Deltat', 'dt'], 's', 'Zeitspanne');
  def('L', 'L', ['L'], 'H', 'Induktivität');
  def('L_T', 'L', ['L'], 'm', 'Breite des Potentialtopfs');
  def('R', 'R', ['R'], 'Ohm', 'Widerstand');
  def('omega', '\\omega', ['ω', 'omega'], 'ps', 'Kreisfrequenz');
  def('f', 'f', ['f'], 'Hz', 'Frequenz');
  def('f_1', 'f_1', ['f_1', 'f1'], 'Hz', 'Frequenz 1');
  def('f_2', 'f_2', ['f_2', 'f2'], 'Hz', 'Frequenz 2');
  def('f_G', 'f_G', ['f_G', 'fG'], 'Hz', 'Grenzfrequenz');
  def('T', 'T', ['T'], 's', 'Periodendauer');
  def('D', 'D', ['D'], 'Npm', 'Federkonstante');
  def('lambda', '\\lambda', ['λ', 'lambda'], 'm', 'Wellenlänge');
  def('lamZ', '\\lambda', ['λ', 'lambda'], 'ps', 'Zerfallskonstante');
  def('c', 'c', ['c'], 'mps', 'Ausbreitungs-/Lichtgeschwindigkeit');
  def('k', 'k', ['k'], 'one', 'Ordnung des Maximums', [1, 3]);
  def('a', 'a', ['a'], 'm', 'Abstand Spalt–Schirm');
  def('s_k', 's_k', ['s_k', 'sk'], 'm', 'Abstand des k-ten Maximums von der Mitte');
  def('alpha', '\\alpha', ['α', 'alpha'], 'one', 'Winkel (Bogenmaß)', [0.05, 0.6]);
  def('dx', '\\Delta x', ['Δx', 'Deltax', 'dx'], 'm', 'Verschiebung des Spiegels');
  def('N', 'N', ['N'], 'one', 'Anzahl');
  def('N_0', 'N_0', ['N_0', 'N0'], 'one', 'Anfangsanzahl');
  def('h', 'h', ['h'], 'Js', 'Planck-Konstante');
  def('W_A', 'W_A', ['W_A', 'WA'], 'J', 'Austrittsarbeit');
  def('E_kin', 'E_{kin}', ['E_kin', 'Ekin'], 'J', 'kinetische Energie');
  def('E_Ph', 'E_{Ph}', ['E_Ph', 'EPh', 'E'], 'J', 'Photonenenergie');
  def('E_n', 'E_n', ['E_n', 'En'], 'J', 'Energie des n-ten Zustands');
  def('E_1', 'E_1', ['E_1', 'E1'], 'J', 'Energie des Grundzustands (negativ)', [-3, -0.5]);
  def('dE', '\\Delta E', ['ΔE', 'DeltaE', 'dE'], 'J', 'Energiedifferenz');
  def('p', 'p', ['p'], 'imp', 'Impuls');
  def('Akt', 'A', ['A'], 'ps', 'Aktivität');

  // Benannte Einheiten für die Ergebnisanzeige
  const NAMED = [
    ['N', D.N, R('N')], ['J', D.J, R('J')], ['W', D.W, R('W')], ['V', D.V, R('V')], ['C', D.C, R('C')],
    ['F', D.F, R('F')], ['T', D.T, R('T')], ['Wb', D.Wb, R('Wb')], ['H', D.H, R('H')], ['Ω', D.Ohm, '\\Omega'],
    ['1/s', D.Hz, fr('1', R('s'))], ['m', D.m, R('m')], ['m²', D.m2, R('m') + '^{2}'], ['kg', D.kg, R('kg')],
    ['s', D.s, R('s')], ['A', D.A, R('A')], ['m/s', D.mps, U.mps], ['m/s²', D.mps2, U.mps2],
    ['V/m', D.Vpm, U.Vpm], ['N/m', D.Npm, U.Npm], ['J·s', D.Js, U.Js], ['kg·m/s', D.imp, U.imp],
    ['C/kg', [0, -1, 1, 1], fr(R('C'), R('kg'))], ['1/m³', D.pm3, U.pm3], ['1 (ohne Einheit)', D.one, '1'],
    ['T/s', [0, 1, -3, -1], fr(R('T'), R('s'))], ['A/s', [0, 0, -1, 1], fr(R('A'), R('s'))]
  ];

  FT.D = D;
  FT.SYM = SYM;
  FT.NAMED_UNITS = NAMED;
})(window.FT);
