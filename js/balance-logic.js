// Logique pure (sans A-Frame) : testable dans le navigateur ou Node
(function (root) {
  const BalanceLogic = {
    total: (list) => list.reduce((s, g) => s + g, 0),
    // > 0 : le plateau droit est plus lourd (il descend)
    tilt(left, right, perKg = 12, max = 15) {
      return Math.max(-max, Math.min(max, ((right - left) / 1000) * perKg));
    },
    format(g) {
      const n = String(g).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      return g > 0 && g % 1000 === 0 ? `${n} g = ${g / 1000} kg` : `${n} g`;
    },
    // Emplacement i sur un plateau (grille 2x2, puis on empile)
    slot(i) {
      return { x: ((i % 2) - 0.5) * 0.26, z: (Math.floor(i / 2) % 2 - 0.5) * 0.26, layer: Math.floor(i / 4) * 0.13 };
    }
  };
  if (typeof module !== 'undefined') module.exports = BalanceLogic;
  else root.BalanceLogic = BalanceLogic;
})(this);
