# Le laboratoire des balances (WebXR, A-Frame 1.5)

## Lancer
Dans ce dossier : `python3 -m http.server 8000` puis ouvrir http://localhost:8000
(A-Frame est chargé depuis un CDN : connexion internet requise.)

## Jouer (bureau)
Glisser un poids de l'étagère vers un plateau. Glisser un poids déjà posé pour le retirer ou le déplacer.
Un poids lâché hors de la table disparaît. Souris pour regarder autour (hors poids), WASD pour se déplacer.

## Tester la VR
Le casque autonome (Quest) exige HTTPS : `npx localtunnel --port 8000` (ou hébergement statique type GitHub Pages),
puis ouvrir l'adresse https dans le navigateur du casque et appuyer sur le bouton VR.
Gâchette ou grip = attraper / relâcher. Navigateur de bureau : extension « WebXR API Emulator ».

## Tests
Ouvrir `tests/balance.test.html` : chaque ligne doit afficher OK.
# Chocolate_Lab
