# Assistant de l'investigateur

Module Foundry VTT (v13 / v14) pour la campagne *Par-delà les Montagnes Hallucinées* (CoC7).

Le joueur ouvre l'assistant (bouton rond « ? », touche **F1** ou bouton de la barre d'outils), tape ce qu'il cherche (« message au Gardien », « résumés », « volume de la musique »…) et clique : une **flèche clignotante** et un anneau montrent le bouton à l'écran, avec une explication. Si le bouton est dans un groupe d'outils ou un onglet fermé, l'assistant l'ouvre d'abord.

## Fonctionnalités
- Catalogue de repères : Foundry (chat, journaux, fiche, musique, réglages…) et modules de la campagne (messages secrets, résumés, écran d'accueil, cartes, calendrier, jet en groupe, HUD de combat…). Un repère n'apparaît que si son module est actif.
- Repères réservés au Gardien (remettre une aide de jeu, conversation, bascule d'époque…).
- **Désigner un élément** (Gardien) : clique sur n'importe quel bouton de l'interface, donne un titre, des mots-clés et une explication ; le repère est ajouté pour tous.
- Recherche tolérante (accents, pluriels, mots vides comme « où est le »).

## Réglages
- Bouton « ? » à l'écran (par joueur), déplaçable en le glissant.
- Durée de la flèche.
- Raccourci modifiable (F1 par défaut).

## API
`game.modules.get("assistant-investigateur").api` : `ouvrir()`, `montrer(id)`, `chercher(texte)`.
