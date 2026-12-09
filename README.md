<p align="center"><img src=".github/banner.png" alt="Assistant de l'investigateur" width="100%"></p>

# Assistant de l'investigateur

Module Foundry VTT (v13 / v14) pour la campagne *Par-delà les Montagnes Hallucinées* (CoC7) et pour les campagnes D&D 5e *Le Cercle de Pierre* et *Aventures en Faerûn*.

Dans un monde **D&D 5e**, il devient l'**Assistant de l'aventurier** : même fenêtre habillée en grimoire (nuit violette et or), « MJ » à la place de « Gardien », repères D&D (avantage, sorts, repos, points de vie, inventaire, écran d'accueil, résumés, calendrier, butin), règles de 2014 et mémoire de campagne.

Le joueur ouvre l'assistant (bouton rond « ? », touche **F1** ou bouton de la barre d'outils), tape ce qu'il cherche (« message au Gardien », « résumés », « volume de la musique »…) et clique : une **flèche clignotante** et un anneau montrent le bouton à l'écran, avec une explication. Si le bouton est dans un groupe d'outils ou un onglet fermé, l'assistant l'ouvre d'abord.

## Fonctionnalités
- Catalogue de repères : Foundry (chat, journaux, fiche, musique, réglages…) et modules de la campagne (messages secrets, résumés, écran d'accueil, cartes, calendrier, jet en groupe, HUD de combat…). Un repère n'apparaît que si son module est actif.
- Repères réservés au Gardien (remettre une aide de jeu, conversation, bascule d'époque…).
- **Désigner un élément** (Gardien) : clique sur n'importe quel bouton de l'interface, donne un titre, des mots-clés et une explication ; le repère est ajouté pour tous.
- Recherche tolérante (accents, pluriels, mots vides comme « où est le »).

## Onglets « Je me souviens… » et « Règles » (IA locale Ollama, sur le poste du MJ / Gardien)
- **Je me souviens…** : le joueur pose une question sur ce qu'il a vécu. L'assistant ne lit que ce que ce joueur a le droit de lire : journaux, sa fiche (en D&D : peuple, classe et niveau, historique, alignement, biographie, traits, langues, capacités, sorts et équipement), l'identité de ses compagnons, et les **résumés de séance** (fichier texte `.md` posé à côté de chaque image dans `worlds/<monde>/resume/`).
- **Règles** : CoC7 → aide-mémoire installé par le module + documentation CoC7. D&D 5e → les journaux des dossiers « Règles (SRD-AideDD) » et « LES REGLES » d'abord, puis le SRD du système (`dnd5e.rules`), règles de 2014.
- Les journaux de règles ne servent jamais à la mémoire de campagne.

## Réglages
- Bouton « ? » à l'écran (par joueur), déplaçable en le glissant.
- Durée de la flèche.
- Raccourci modifiable (F1 par défaut).

## API
`game.modules.get("assistant-investigateur").api` : `ouvrir()`, `montrer(id)`, `chercher(texte)`.
