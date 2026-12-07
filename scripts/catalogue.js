/**
 * Repères livrés avec le module.
 * cible   : sélecteurs CSS essayés dans l'ordre (le premier élément visible est montré).
 * prep    : ce qu'il faut ouvrir avant de chercher la cible ("controls:tokens", "sidebar:chat"…).
 * module  : le repère n'apparaît que si ce module est actif.
 * gm      : réservé au Gardien.
 * action  : "fiche" ouvre la fiche du personnage du joueur au lieu de montrer un bouton.
 * Sans cible : simple astuce affichée au centre de l'écran.
 */
const outil = (tool) => [`#scene-controls [data-tool="${tool}"]`, `#scene-controls-tools [data-tool="${tool}"]`];
const onglet = (tab) => [`#sidebar-tabs [data-tab="${tab}"]`, `#sidebar nav [data-tab="${tab}"]`, `#sidebar [data-action="tab"][data-tab="${tab}"]`];

export const CATALOGUE = [
  /* ---------- Foundry ---------- */
  { id: "chat", cat: "Foundry", titre: "Le chat", mots: "chat tchat discussion messages historique jets résultats",
    texte: "L'onglet du chat, dans la colonne de droite : les jets de dés, les messages et les cartes de résultat s'affichent ici.", cible: onglet("chat") },
  { id: "ecrire", cat: "Foundry", titre: "Écrire dans le chat", mots: "écrire taper parler message commande /r roll dés lancer",
    texte: "La zone de saisie en bas du chat. Entrée pour envoyer. « /r 1d100 » lance un dé à la main.", cible: ["#chat-message", "textarea[name='content']", ".chat-form textarea"], prep: ["sidebar:chat"] },
  { id: "modejet", cat: "Foundry", titre: "Jet public, privé ou caché", mots: "mode jet privé public secret caché gardien aveugle visibilité",
    texte: "Choisis ici qui voit ton prochain jet : tout le monde, toi et le Gardien, ou le Gardien seul.", cible: ["#roll-privacy", ".roll-privacy", "select[name='rollMode']", "[data-action='rollMode']", ".chat-control-icon"], prep: ["sidebar:chat"] },
  { id: "pousser", cat: "Foundry", titre: "Pousser un jet ou dépenser de la Chance", mots: "pousser relancer chance dépenser points échec carte jet",
    texte: "Après un jet raté, la carte du jet dans le chat propose « Pousser » ou « Dépenser de la Chance » (si tu en as assez). Le Gardien te dira les conséquences avant que tu pousses.", cible: ["#chat-log", ".chat-log", "#chat .chat-scroll"], prep: ["sidebar:chat"] },
  { id: "journaux", cat: "Foundry", titre: "Les journaux", mots: "journal journaux notes documents carnet aides jeu lire wiki handout",
    texte: "L'onglet des journaux : ton carnet de bord, les aides de jeu que le Gardien t'a remises et le wiki des joueurs.", cible: onglet("journal") },
  { id: "fiche", cat: "Foundry", titre: "Ma fiche de personnage", mots: "fiche personnage investigateur caractéristiques compétences inventaire équipement sac",
    texte: "Ta fiche s'ouvre. Tu la retrouves aussi dans l'onglet des personnages (colonne de droite).", action: "fiche", cible: onglet("actors") },
  { id: "acteurs", cat: "Foundry", titre: "Les personnages", mots: "acteurs personnages pnj fiches liste",
    texte: "L'onglet des personnages : ta fiche et les personnages que le Gardien te laisse voir.", cible: onglet("actors") },
  { id: "objets", cat: "Foundry", titre: "Les objets", mots: "objets items armes matériel équipement",
    texte: "L'onglet des objets.", cible: onglet("items") },
  { id: "compendiums", cat: "Foundry", titre: "Les compendiums", mots: "compendium compendiums bibliothèque règles base données",
    texte: "Les compendiums : les bibliothèques de contenu (compétences, armes, règles…).", cible: onglet("compendium") },
  { id: "musique", cat: "Foundry", titre: "Le volume de la musique", mots: "musique son volume sonore ambiance audio bruitages trop fort baisser",
    texte: "L'onglet de la musique : en bas, les curseurs règlent le volume de la musique, de l'ambiance et de l'interface, pour toi seul.", cible: onglet("playlists") },
  { id: "reglages", cat: "Foundry", titre: "Les réglages", mots: "réglages paramètres options configuration langue touches raccourcis",
    texte: "L'onglet des réglages : configurer Foundry pour toi (affichage, raccourcis clavier, modules côté joueur).", cible: onglet("settings") },
  { id: "macros", cat: "Foundry", titre: "La barre de macros", mots: "macros barre raccourcis boutons hotbar",
    texte: "La barre de macros en bas de l'écran : glisse une compétence ou une macro dessus pour l'avoir sous la main.", cible: ["#hotbar"] },
  { id: "joueurs", cat: "Foundry", titre: "La liste des joueurs", mots: "joueurs connectés liste couleur",
    texte: "Les joueurs connectés et leur couleur.", cible: ["#players"] },
  { id: "cameras", cat: "Foundry", titre: "Les caméras", mots: "caméra caméras vidéo webcam micro audio",
    texte: "Les caméras et micros de la table.", cible: ["#camera-views"] },
  { id: "outils", cat: "Foundry", titre: "La barre d'outils", mots: "outils barre gauche contrôles boutons icônes",
    texte: "La barre d'outils à gauche. La plupart des boutons des modules de la campagne sont dans le premier groupe (les jetons).", cible: ["#scene-controls"] },
  { id: "regle", cat: "Foundry", titre: "Mesurer une distance", mots: "mesurer distance règle mètres portée",
    texte: "L'outil de mesure : clique-glisse sur la carte pour mesurer une distance.", cible: outil("ruler"), prep: ["controls:tokens"] },
  { id: "ping", cat: "Foundry", titre: "Montrer un endroit sur la carte (ping)", mots: "ping montrer endroit carte signaler pointer",
    texte: "Sur une scène : laisse le clic gauche appuyé une seconde à l'endroit voulu, un ping apparaît chez tout le monde. Dans les cartes de l'écran d'accueil : un simple clic." },

  /* ---------- Modules de la campagne ---------- */
  { id: "msg", cat: "Campagne", module: "messages-secrets", titre: "Envoyer un message secret au Gardien", mots: "message secret gardien privé mp chuchoter écrire discret",
    texte: "Ouvre la fenêtre des messages secrets : ce que tu écris, seul le Gardien le lit (ou les joueurs que tu coches).", cible: outil("messagesSecrets"), prep: ["controls:tokens"] },
  { id: "resumes", cat: "Campagne", module: "coc7-resume-epoques", titre: "Les résumés des séances", mots: "résumé résumés séance précédente dernière fois rappel souvenir oublié histoire",
    texte: "Les résumés des séances déjà jouées, pour te rafraîchir la mémoire.", cible: outil("resumeEpoques"), prep: ["controls:tokens"] },
  { id: "accueil", cat: "Campagne", module: "coc7-accueil-une", titre: "L'écran d'accueil « À la une »", mots: "accueil une journal arkham advertiser cartes expédition carnet dramatis",
    texte: "L'écran d'accueil : la une du journal, ton carnet, les cartes de l'expédition, le Dramatis personae.", cible: outil("cau-accueil"), prep: ["controls:tokens"] },
  { id: "cartes", cat: "Campagne", module: "coc7-accueil-une", titre: "Les cartes (New York, métro…)", mots: "carte cartes plan new york métro quartier adresse où trouver lieu",
    texte: "Ouvre l'écran d'accueil avec ce bouton, puis l'étiquette « Les cartes de l'expédition ». Un clic sur la carte fait un ping que tout le monde voit.", cible: outil("cau-accueil"), prep: ["controls:tokens"] },
  { id: "calendrier", cat: "Campagne", module: "calendrier-epoques", titre: "La date du jour (calendrier)", mots: "date jour calendrier quand heure aujourd'hui",
    texte: "La date du jour dans la campagne.", cible: ["#calendrier-epoques-mini", ...outil("calendrierEpoques")], prep: ["controls:tokens"] },
  { id: "canva", cat: "Campagne", module: "lecteur-canva", titre: "Le tableau Canva", mots: "canva tableau enquête liens",
    texte: "Ouvre le tableau Canva.", cible: outil("lecteur-canva"), prep: ["controls:tokens"] },
  { id: "groupe", cat: "Campagne", module: "roll-ensemble-coc7", titre: "Faire un jet en groupe", mots: "jet groupe ensemble tous plusieurs commun",
    texte: "Le bouton au-dessus de la saisie du chat prépare un jet que plusieurs investigateurs font ensemble.", cible: [".re-open-config"], prep: ["sidebar:chat"] },
  { id: "poursuite", cat: "Campagne", module: "coc7-suivi-groupe", titre: "La jauge de poursuite", mots: "poursuite course fuite chase jauge",
    texte: "La jauge de poursuite, pendant une course-poursuite.", cible: outil("chaseGauge"), prep: ["controls:tokens"] },
  { id: "hudcombat", cat: "Campagne", module: "combatcthud", titre: "Le HUD de combat", mots: "combat hud attaque arme esquive",
    texte: "Affiche ou cache le HUD de combat (attaques, esquive, armes).", cible: outil("combatcthud"), prep: ["controls:tokens"] },
  { id: "barres", cat: "Campagne", module: "barres-macros-libres", titre: "Les barres de macros libres", mots: "barres macros libres flottantes déplacer",
    texte: "Les barres de macros flottantes : tu peux les déplacer où tu veux.", cible: ["#bml-root"] },
  { id: "aides", cat: "Campagne", module: "distribution-aides-de-jeu", titre: "Retrouver une aide de jeu", mots: "aide jeu document lettre télégramme photo reçu ranger retrouver",
    texte: "Les aides de jeu que tu as rangées sont dans ton journal de bord, onglet des journaux.", cible: onglet("journal") },

  /* ---------- Gardien ---------- */
  { id: "g-aides", cat: "Gardien", gm: true, module: "distribution-aides-de-jeu", titre: "Remettre une aide de jeu", mots: "remettre distribuer aide jeu handout",
    texte: "Remettre une aide de jeu aux joueurs.", cible: outil("distributionAides"), prep: ["controls:tokens"] },
  { id: "g-conv", cat: "Gardien", gm: true, module: "conversations-pnj", titre: "Conversation (portraits des PNJ)", mots: "conversation portraits pnj dialogue",
    texte: "Afficher les portraits des PNJ d'une conversation.", cible: outil("conversationsPnj"), prep: ["controls:tokens"] },
  { id: "g-bascule", cat: "Gardien", gm: true, module: "coc7-bascule-epoque", titre: "Bascule d'époque", mots: "bascule époque 1933 2026",
    texte: "Basculer la table entre 1933 et 2026.", cible: outil("basculeEpoque"), prep: ["controls:tokens"] },
  { id: "g-suivi", cat: "Gardien", gm: true, module: "coc7-suivi-groupe", titre: "Suivi du groupe", mots: "suivi groupe santé pv san",
    texte: "Le suivi du groupe.", cible: outil("csgSuivi"), prep: ["controls:tokens"] }
];
