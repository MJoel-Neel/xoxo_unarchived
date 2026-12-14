# XOXO Unarchived

Un jeu de morpion moderne en HTML, CSS et JavaScript natifs. Il propose un duel local ou une partie contre une IA à trois niveaux.

## Fonctionnalités

- Deux modes : deux joueurs sur le même appareil ou contre l'ordinateur.
- Choix du symbole du joueur et du premier joueur.
- IA facile (choix aléatoire), intermédiaire (gagne ou bloque si possible) et difficile (minimax).
- Détection des victoires et des matchs nuls.
- Mise en évidence de la combinaison gagnante.
- Annulation d'un tour (en mode IA, le coup de l'IA et le coup humain correspondant sont retirés).
- Revanche, scores et historique conservés dans le stockage local du navigateur.
- Interface responsive, navigation au clavier et prise en compte de `prefers-reduced-motion`.

## Lancer le jeu

Aucune installation n'est nécessaire pour jouer. Ouvre `index.html` dans un navigateur récent.

Pour lancer un serveur local facultatif :

```bash
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000>.

## Tests

Node.js 18 ou supérieur est nécessaire pour les tests automatisés.

```bash
npm test
```

Le moteur est isolé dans `game-engine.js`, ce qui permet de tester les règles sans navigateur.

## Structure

```text
.
├── index.html
├── game.css
├── game.js
├── game-engine.js
├── game.png
├── favicon.svg
├── package.json
├── .gitignore
└── tests/
    └── game-engine.test.js
```

## Données locales

Les scores et les 12 derniers résultats sont enregistrés dans `localStorage` sur l'appareil utilisé. Ils ne sont ni envoyés à un serveur ni synchronisés entre appareils.

## Limites

- Le jeu est entièrement local : il n'y a pas de mode multijoueur en ligne.
- L'historique ne conserve pas le détail de chaque coup.
- Le stockage peut être effacé par les paramètres du navigateur.
