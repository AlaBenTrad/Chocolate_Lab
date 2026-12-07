// Configuration : toutes les constantes au même endroit
window.CFG = {
  WEIGHTS: [100, 250, 500, 1000],          // grammes (entiers)
  TILT_PER_KG: 12,                          // degrés par kg d'écart
  MAX_TILT: 15,                             // degrés max
  COLORS: { 100: '#ffd166', 250: '#ef476f', 500: '#06d6a0', 1000: '#4cc9f0' },
  SIZE: { 100: [0.07, 0.07], 250: [0.09, 0.09], 500: [0.11, 0.11], 1000: [0.14, 0.13] }, // [rayon, hauteur]
  SNAP_RADIUS: 0.42
};
