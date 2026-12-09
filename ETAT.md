# État — assistant-investigateur

## Fait (v0.1.0, étape 1 : guide de l'interface)
- Fenêtre de recherche, catalogue (Foundry + modules campagne + Gardien), flèche/anneau/bulle, ouverture auto du groupe d'outils ou de l'onglet.
- Désigner un élément (Gardien) → repères du monde (`reperes`), suppression.
- Bouton flottant déplaçable, F1, outil dans la barre des jetons.

## À vérifier
- Sélecteurs v14 : mode de jet (`#roll-privacy`…), onglets de la colonne, outil règle (`ruler`).

## Étapes suivantes
- Étape 2 : mémoire de campagne (IA, filtre anti-spoiler par droits de lecture, relais pour la clé API).
- Étape 3 : règles CoC7.


## v0.6.0 (branche `dnd5e`, 7 décembre 2026) — Assistant de l'aventurier (D&D 5e)
- Un seul module pour les deux jeux : détection `game.system.id === "dnd5e"`.
- Habillage `ai-dnd5e` (grimoire, police Cinzel embarquée), titre « Assistant de l'aventurier », vocabulaire MJ / aventurier (fonction `T()` dans main.js, `MJ()`/`PJ()` dans memoire.js).
- Catalogue : champ `sys` ("coc7" / "dnd5e") ; 11 repères D&D + régie + remise de parchemin (MJ). « Pousser un jet » et « Bascule d'époque » réservés à CoC7.
- Règles D&D : réglages par défaut `dossierRegles` = « Règles (SRD-AideDD), LES REGLES » (plusieurs dossiers séparés par des virgules, sous-dossiers compris), `packsRegles` = `dnd5e.rules`, pas de filtre de langue ; pages de type `rule` lues ; l'aide-mémoire CoC7 n'est pas installé dans un monde D&D et le bouton « Réinstaller » est caché.
- Mémoire D&D : fiche `ficheDnd()` ; compagnons au droit « limité » → identité seule ; titres des résumés sans époque ; invites système propres à D&D (titre du monde dans l'invite).
- Recherche : un mot du titre pèse plus (×1,2 au lieu de ×0,5).
- Résumés texte du Cercle de Pierre (séances 101 à 109) écrits à partir des infographies, posés dans `worlds/dans-le-maelstrom-dassignes/resume/`.
- Tests FoundyTest : `s-assistant-dnd.mjs` (23 ✅, Ollama simulé), `s-assistant-coc.mjs` (non-régression CoC, 6 ✅).
- À faire : créer le dépôt GitHub privé `magisterphamtom/assistant-investigateur` ; tester avec le vrai Ollama dans le Cercle de Pierre ; Faerûn n'a pas encore de résumés texte.

## v0.6.1 (09/12/2026, branche `resumes-caches`)
- Les résumés que le Gardien cache aux joueurs dans coc7-resume-epoques (bouton « Cacher aux joueurs », réglage `hidden`, ou `"cache": true` dans index.json) ne servent plus à la mémoire des joueurs. Le Gardien (« tout ») les garde.
