import { CATALOGUE } from "./catalogue.js";
import { demander, ecouter, testerOllama, installerRegles } from "./memoire.js";

const ID = "assistant-investigateur";
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norme = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9/ ]+/g, " ");
const VIDES = new Set("ou est le la les un une des du de d l au aux pour comment trouver bouton faire je j me mon ma mes on peut puis ce cette c qu que quoi quel quelle est-ce y a il ou sont dans sur avec et en se".split(" "));
const DND = () => game.system?.id === "dnd5e";
const epoque = () => { if (DND()) return "dnd5e"; try { return game.settings.get("coc7-bascule-epoque", "currentEra") === "modern" ? "2026" : "1933"; } catch (err) { return "1933"; } };
/** Vocabulaire du jeu : dans un monde D&D 5e, le Gardien devient le MJ et l'investigateur l'aventurier. */
const T = (t) => (!DND() ? t : String(t ?? "").replace(/Gardiens?/g, "MJ").replace(/investigateurs/g, "aventuriers").replace(/investigateur/g, "aventurier").replace(/Investigateur/g, "Aventurier").replace(/CoC7/g, "D&D 5e"));
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- Les repères ---------------- */

function reperes() {
  let perso = [];
  try { perso = game.settings.get(ID, "reperes") ?? []; } catch (err) { /* réglage pas encore prêt */ }
  const sys = DND() ? "dnd5e" : "coc7";
  return [...CATALOGUE.filter((r) => !r.sys || r.sys === sys).map((r) => ({ ...r, cat: T(r.cat), titre: T(r.titre), texte: T(r.texte), mots: `${r.mots} ${T(r.mots)}` })),
    ...perso.map((r) => ({ ...r, perso: true, cat: r.cat || T("Repères du Gardien") }))]
    .filter((r) => !r.module || game.modules.get(r.module)?.active)
    .filter((r) => !r.gm || game.user.isGM)
    .filter((r) => !game.settings.get(ID, "masques")?.includes(r.id));
}

function chercher(q) {
  const mots = norme(q).split(/\s+/).filter((m) => m && !VIDES.has(m));
  const liste = reperes();
  if (!mots.length) return liste;
  return liste.map((r) => {
    const t = norme(r.titre); const k = norme(r.mots); const x = norme(r.texte);
    let s = 0;
    for (const m of mots) {
      const rac = m.length > 4 ? m.slice(0, m.length - 1) : m; // « messages » trouve « message »
      if (t.includes(rac)) s += 3;
      if (k.split(" ").some((w) => w.startsWith(rac) || (w.length > 3 && rac.startsWith(w)))) s += 2;
      if (x.includes(rac)) s += 1;
    }
    return { r, s };
  }).filter((e) => e.s > 0).sort((a, b) => b.s - a.s).map((e) => e.r);
}

/* ---------------- Montrer un élément ---------------- */

function visible(el) {
  if (!el?.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const st = getComputedStyle(el);
  return st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0.05;
}

function trouver(cible) {
  for (const sel of [].concat(cible ?? [])) {
    let els = [];
    try { els = [...document.querySelectorAll(sel)]; } catch (err) { continue; }
    const el = els.find(visible);
    if (el) return el;
  }
  return null;
}

async function preparer(prep) {
  for (const p of [].concat(prep ?? [])) {
    const [type, val] = p.split(":");
    try {
      if (type === "controls" && ui.controls) {
        if (ui.controls.control?.name !== val) await ui.controls.activate({ control: val });
      } else if (type === "sidebar" && ui.sidebar) {
        if (ui.sidebar.expanded === false) (ui.sidebar.expand?.() ?? ui.sidebar.toggleExpanded?.(true));
        ui.sidebar.changeTab?.(val, "primary");
      }
    } catch (err) { console.warn(`${ID} | préparation ${p}`, err); }
  }
}

class Guide {
  static actif = null;

  static async montrer(r) {
    Guide.fermer();
    if (r.action === "fiche") {
      const a = game.user.character;
      if (a) { a.sheet.render(true); return Guide.bulle(null, r, "Ta fiche est ouverte."); }
    }
    let el = trouver(r.cible);
    if (!el && r.prep) { await preparer(r.prep); await attendre(350); el = trouver(r.cible); }
    if (r.cible && !el) return Guide.bulle(null, r, "Cet élément n'est pas affiché en ce moment (fenêtre fermée, scène sans carte ou module en pause).");
    el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    Guide.bulle(el, r);
  }

  static bulle(el, r, note = "") {
    Guide.fermer();
    const box = document.createElement("div");
    box.id = "ai-guide"; box.className = `ai-${epoque()}`;
    box.innerHTML = `${el ? `<div class="ai-anneau"></div><div class="ai-fleche"><i class="fa-solid fa-arrow-down"></i></div>` : ""}
      <div class="ai-bulle${el ? "" : " centre"}" role="dialog" aria-label="${esc(r.titre)}">
        <b>${esc(r.titre)}</b><p>${esc(r.texte)}</p>${note ? `<p class="ai-note">${esc(note)}</p>` : ""}
        <button type="button" class="ai-ok">Compris</button></div>`;
    document.body.appendChild(box);
    const bulle = box.querySelector(".ai-bulle"); const anneau = box.querySelector(".ai-anneau"); const fleche = box.querySelector(".ai-fleche");
    const W = () => window.innerWidth; const H = () => window.innerHeight;
    const placer = () => {
      if (!el) return;
      if (!el.isConnected) return Guide.fermer();
      const q = el.getBoundingClientRect(); const m = 6;
      Object.assign(anneau.style, { left: `${q.left - m}px`, top: `${q.top - m}px`, width: `${q.width + 2 * m}px`, height: `${q.height + 2 * m}px` });
      // La flèche vient du côté où il y a le plus de place.
      const place = { haut: q.top, bas: H() - q.bottom, gauche: q.left, droite: W() - q.right };
      const cote = Object.entries(place).sort((a, b) => b[1] - a[1])[0][0];
      const cx = q.left + q.width / 2; const cy = q.top + q.height / 2; const d = 58;
      const pos = { haut: [cx, q.top - d, 0], bas: [cx, q.bottom + d, 180], gauche: [q.left - d, cy, -90], droite: [q.right + d, cy, 90] }[cote];
      Object.assign(fleche.style, { left: `${pos[0]}px`, top: `${pos[1]}px`, "--ai-rot": `${pos[2]}deg` });
      const bw = bulle.offsetWidth; const bh = bulle.offsetHeight;
      let bx = { haut: cx - bw / 2, bas: cx - bw / 2, gauche: q.left - d - 40 - bw, droite: q.right + d + 40 }[cote];
      let by = { haut: q.top - d - 40 - bh, bas: q.bottom + d + 40, gauche: cy - bh / 2, droite: cy - bh / 2 }[cote];
      bx = Math.min(W() - bw - 10, Math.max(10, bx)); by = Math.min(H() - bh - 10, Math.max(10, by));
      Object.assign(bulle.style, { left: `${bx}px`, top: `${by}px` });
    };
    let raf = 0; const boucle = () => { placer(); raf = requestAnimationFrame(boucle); };
    boucle();
    const fin = () => Guide.fermer();
    const touche = (ev) => { if (ev.key === "Escape") fin(); };
    // Un clic ailleurs ferme le guide ; un clic sur l'élément montré marche normalement et ferme aussi le guide.
    const clic = (ev) => { if (!bulle.contains(ev.target)) setTimeout(fin, 0); };
    box.querySelector(".ai-ok").addEventListener("click", fin);
    setTimeout(() => { document.addEventListener("pointerdown", clic, true); document.addEventListener("keydown", touche, true); }, 50);
    const minuterie = setTimeout(fin, (game.settings.get(ID, "duree") || 12) * 1000);
    Guide.actif = { box, stop: () => { cancelAnimationFrame(raf); clearTimeout(minuterie); document.removeEventListener("pointerdown", clic, true); document.removeEventListener("keydown", touche, true); } };
  }

  static fermer() {
    const a = Guide.actif; if (!a) return;
    Guide.actif = null; a.stop(); a.box.remove();
  }
}

/* ---------------- Désigner un élément (Gardien) ---------------- */

function selecteur(el) {
  const attrs = ["data-tool", "data-tab", "data-action", "data-control", "data-cau", "data-cea", "aria-label", "name"];
  const echap = (v) => (window.CSS?.escape ? CSS.escape(v) : v);
  const unique = (s) => { try { return document.querySelectorAll(s).length === 1 && document.querySelector(s) === el; } catch (err) { return false; } };
  // On remonte jusqu'à un élément cliquable « parlant » (bouton, lien, onglet).
  let n = el.closest("button, a, [data-tool], [data-tab], [data-action], [role='button'], [id]") ?? el;
  el = n;
  if (n.id && unique(`#${echap(n.id)}`)) return `#${echap(n.id)}`;
  const parent = n.parentElement?.closest("[id]");
  const pre = parent ? `#${echap(parent.id)} ` : "";
  for (const a of attrs) {
    const v = n.getAttribute(a); if (!v) continue;
    const s = `${n.tagName.toLowerCase()}[${a}="${v.replace(/"/g, '\\"')}"]`;
    if (unique(s)) return s;
    if (pre && unique(pre + s)) return pre + s;
  }
  const cls = [...n.classList].filter((c) => !/^(active|on|hover|focus)$/.test(c)).map((c) => `.${echap(c)}`).join("");
  if (cls && unique(pre + n.tagName.toLowerCase() + cls)) return pre + n.tagName.toLowerCase() + cls;
  // Dernier recours : chemin par position.
  const chemin = []; let c = n;
  while (c && c !== document.body) {
    if (c.id) { chemin.unshift(`#${echap(c.id)}`); break; }
    const i = [...(c.parentElement?.children ?? [])].indexOf(c) + 1;
    chemin.unshift(`${c.tagName.toLowerCase()}:nth-child(${i})`); c = c.parentElement;
  }
  return chemin.join(" > ");
}

function designer() {
  return new Promise((resolve) => {
    const cadre = document.createElement("div"); cadre.id = "ai-viseur";
    const info = document.createElement("div"); info.id = "ai-viseur-info";
    info.textContent = "Clique sur l'élément de l'interface à montrer aux joueurs · Échap pour annuler";
    document.body.append(cadre, info);
    let courant = null;
    const survol = (ev) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      if (!el || el.closest("#ai-viseur-info")) return;
      courant = el.closest("button, a, [data-tool], [data-tab], [data-action], [role='button']") ?? el;
      const q = courant.getBoundingClientRect();
      Object.assign(cadre.style, { left: `${q.left - 3}px`, top: `${q.top - 3}px`, width: `${q.width + 6}px`, height: `${q.height + 6}px` });
    };
    const stop = (ev) => { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); };
    const finir = (el) => {
      document.removeEventListener("pointermove", survol, true);
      for (const t of ["pointerdown", "mousedown", "click", "pointerup", "mouseup"]) document.removeEventListener(t, bloque, true);
      document.removeEventListener("keydown", touche, true);
      cadre.remove(); info.remove();
      resolve(el);
    };
    const bloque = (ev) => { stop(ev); if (ev.type === "click") finir(courant); };
    const touche = (ev) => { if (ev.key === "Escape") { stop(ev); finir(null); } };
    document.addEventListener("pointermove", survol, true);
    for (const t of ["pointerdown", "mousedown", "click", "pointerup", "mouseup"]) document.addEventListener(t, bloque, true);
    document.addEventListener("keydown", touche, true);
  });
}

/** Ce qu'il faut rouvrir pour retrouver l'élément plus tard (groupe d'outils, onglet de la colonne). */
function prepDe(el) {
  const prep = [];
  if (el.closest("#scene-controls-tools, #scene-controls") && el.dataset.tool && ui.controls?.control?.name) prep.push(`controls:${ui.controls.control.name}`);
  const tab = el.closest("#sidebar .tab[data-tab], #sidebar section[data-tab]")?.dataset.tab;
  if (tab) prep.push(`sidebar:${tab}`);
  return prep;
}

async function nouveauRepere(app) {
  app?.minimize?.();
  await attendre(200);
  const el = await designer();
  app?.maximize?.();
  if (!el) return;
  const cible = selecteur(el); const prep = prepDe(el);
  const devine = el.getAttribute("aria-label") || el.dataset.tooltip || el.title || el.textContent?.trim().slice(0, 60) || "";
  const { DialogV2 } = foundry.applications.api;
  const res = await DialogV2.prompt({
    window: { title: "Nouveau repère" },
    content: `<div class="ai-form">
      <label>Titre<input type="text" name="titre" value="${esc(devine)}" required></label>
      <label>Mots-clés (ce que les joueurs pourraient taper)<input type="text" name="mots" placeholder="ex. carnet notes indices"></label>
      <label>Explication<textarea name="texte" rows="3"></textarea></label>
      <label class="ai-case"><input type="checkbox" name="gm"> ${T("Réservé au Gardien")}</label>
      <p class="ai-sel">Élément : <code>${esc(cible)}</code>${prep.length ? ` · à rouvrir : ${esc(prep.join(", "))}` : ""}</p></div>`,
    ok: { label: "Enregistrer", callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object },
    rejectClose: false
  });
  if (!res?.titre) return;
  const liste = foundry.utils.deepClone(game.settings.get(ID, "reperes") ?? []);
  liste.push({ id: `p-${foundry.utils.randomID(8)}`, titre: res.titre, mots: res.mots ?? "", texte: res.texte || res.titre, gm: !!res.gm, cible: [cible], prep });
  await game.settings.set(ID, "reperes", liste);
  ui.notifications.info(`Repère « ${res.titre} » ajouté.`);
}

/* ---------------- La fenêtre de l'assistant ---------------- */

const { ApplicationV2 } = foundry.applications.api;

class Assistant extends ApplicationV2 {
  static instance = null;
  static DEFAULT_OPTIONS = {
    id: "assistant-investigateur",
    classes: ["assistant-investigateur"],
    window: { title: "Assistant de l'investigateur", icon: "fa-solid fa-circle-question", resizable: true },
    position: { width: 420, height: 520 },
    actions: {
      onglet: Assistant.#onglet,
      envoyer: Assistant.#envoyer,
      source: Assistant.#source,
      tester: Assistant.#tester,
      reinstaller: Assistant.#reinstaller,
      montrer: Assistant.#montrer,
      nouveau: Assistant.#nouveau,
      supprimer: Assistant.#supprimer
    }
  };

  static ouvrir() {
    if (!Assistant.instance) Assistant.instance = new Assistant();
    if (Assistant.instance.rendered) { Assistant.instance.bringToFront?.(); Assistant.instance.element.querySelector("input[type=search]")?.focus(); }
    else Assistant.instance.render(true);
  }

  get title() { return T("Assistant de l'investigateur"); }

  q = "";
  onglet = "ou";
  fils = { memoire: [], regles: [] };   // questions / réponses de la séance (sur ce poste)
  enCours = false;
  comme = "";

  async _renderHTML() {
    const gm = game.user.isGM;
    const memoire = game.settings.get(ID, "memoire"); const regles = game.settings.get(ID, "regles");
    if ((this.onglet === "memoire" && !memoire) || (this.onglet === "regles" && !regles)) this.onglet = "ou";
    const ong = (o, icone, label) => `<button type="button" data-action="onglet" data-o="${o}" class="${this.onglet === o ? "on" : ""}"><i class="fa-solid ${icone}"></i> ${label}</button>`;
    const tabs = memoire || regles ? `<nav class="ai-onglets">${ong("ou", "fa-location-crosshairs", "Où est… ?")}${memoire ? ong("memoire", "fa-book-open", "Je me souviens…") : ""}${regles ? ong("regles", "fa-scale-balanced", "Règles") : ""}</nav>` : "";
    if (this.onglet === "memoire" || this.onglet === "regles") {
      const r = this.onglet === "regles";
      const joueurs = game.users.filter((u) => !u.isGM);
      const fil = this.fils[this.onglet].map((e) => `<li class="ai-q-fil"><b>${esc(e.q)}</b></li>
        <li class="ai-r-fil${e.erreur ? " erreur" : ""}">${e.attente ? `<i class="fa-solid fa-spinner fa-spin"></i> L'assistant fouille les notes…` : esc(e.r ?? e.erreur).replace(/\n/g, "<br>")}
        ${e.sources?.length ? `<div class="ai-sources">${e.sources.map((x) => `<button type="button" data-action="source" data-uuid="${esc(x.uuid ?? "")}" ${x.uuid ? "" : "disabled"}>[${x.n}] ${esc(x.titre)}</button>`).join("")}</div>` : ""}</li>`).join("");
      return `<div class="ai-root">${tabs}
        <p class="ai-intro">${r ? (DND() ? "Pose une question sur les règles de 2014 : l'avantage, les actions en combat, les repos, les sorts, les états… Le MJ garde le dernier mot." : "Pose une question sur les règles : redoubler un jet, la Chance, la Santé mentale, le combat, les blessures… Le Gardien garde le dernier mot.") : T("Pose une question sur ce que ton investigateur a vécu : un objet, un personnage, un lieu, une date… L'assistant ne lit que ce que tu as le droit de lire.")}</p>
        <ol class="ai-fil">${fil || `<li class="ai-rien">${r ? (DND() ? "Par exemple : « Comment marche l'avantage ? » ou « Que fait l'état Entravé ? »" : "Par exemple : « Quand est-ce que je peux redoubler un jet ? » ou « Que se passe-t-il si je perds 5 points de Santé mentale ? »") : (DND() ? "Par exemple : « Que s'est-il passé à la dernière séance ? » ou « Qui avons-nous rencontré au village ? »" : "Par exemple : « D'où vient le bocal d'Alistair ? » ou « Qui est le Dr Whitfield ? »")}</li>`}</ol>
        ${gm && r ? `<div class="ai-comme"><span>${DND() ? "Règles AideDD + SRD de Foundry" : "Aide-mémoire + documentation CoC7"}</span>${DND() ? "" : `<button type="button" data-action="reinstaller" data-tooltip="Remet l'aide-mémoire des règles livré avec le module (écrase tes modifications)"><i class="fa-solid fa-rotate"></i> Réinstaller l'aide-mémoire</button>`}
          <button type="button" data-action="tester"><i class="fa-solid fa-plug"></i> Tester Ollama</button></div>` : ""}
        ${gm && !r ? `<div class="ai-comme"><label>Répondre comme <select class="ai-comme-sel"><option value="">${T("Gardien")} (tout)</option>${joueurs.map((u) => `<option value="${u.id}" ${this.comme === u.id ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select></label>
          <button type="button" data-action="tester" data-tooltip="Vérifier qu'Ollama répond sur ce PC"><i class="fa-solid fa-plug"></i> Tester Ollama</button></div>` : ""}
        <div class="ai-saisie"><textarea class="ai-question" rows="2" placeholder="${r ? "Comment ça marche… ?" : "Je me souviens… ?"}" ${this.enCours ? "disabled" : ""}></textarea>
          <button type="button" data-action="envoyer" ${this.enCours ? "disabled" : ""} aria-label="Envoyer"><i class="fa-solid fa-paper-plane"></i></button></div>
      </div>`;
    }
    return `<div class="ai-root">${tabs}
      <p class="ai-intro">${T("Que cherches-tu ? Tape quelques mots, par exemple « message au Gardien », « résumés » ou « volume ».")}</p>
      <input type="search" class="ai-q" placeholder="Où est… ?" value="${esc(this.q)}" aria-label="Rechercher" autocomplete="off">
      <ol class="ai-liste"></ol>
      ${gm ? `<div class="ai-pied"><button type="button" data-action="nouveau"><i class="fa-solid fa-crosshairs"></i> Désigner un élément</button></div>` : ""}
    </div>`;
  }

  _replaceHTML(result, content) { content.innerHTML = result; }

  _onRender() {
    this.element.classList.remove("ai-1933", "ai-2026", "ai-dnd5e"); this.element.classList.add(`ai-${epoque()}`);
    if (this.onglet === "memoire" || this.onglet === "regles") {
      const ta = this.element.querySelector(".ai-question");
      ta?.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); this.element.querySelector("[data-action='envoyer']")?.click(); } });
      this.element.querySelector(".ai-comme-sel")?.addEventListener("change", (ev) => { this.comme = ev.target.value; });
      const fil = this.element.querySelector(".ai-fil"); if (fil) fil.scrollTop = fil.scrollHeight;
      setTimeout(() => ta?.focus(), 50);
      return;
    }
    const champ = this.element.querySelector(".ai-q");
    champ.addEventListener("input", () => { this.q = champ.value; this.#liste(); });
    champ.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); this.element.querySelector(".ai-liste li [data-action='montrer']")?.click(); }
    });
    this.#liste();
    setTimeout(() => champ.focus(), 50);
  }

  static #onglet(event, target) { this.onglet = target.dataset.o; this.render(); }

  static async #envoyer() {
    const ta = this.element.querySelector(".ai-question"); const q = ta?.value.trim();
    if (!q || this.enCours) return;
    const mode = this.onglet;
    const e = { q, attente: true }; this.fils[mode].push(e); this.enCours = true; this.render();
    try { const r = await demander(q, this.comme || null, mode); e.r = r.texte; e.sources = r.sources; }
    catch (err) { e.erreur = err.message; }
    e.attente = false; this.enCours = false; this.render();
  }

  static async #source(event, target) {
    const doc = target.dataset.uuid ? await fromUuid(target.dataset.uuid) : null;
    if (!doc) return;
    if (doc.documentName === "JournalEntryPage") return doc.parent.sheet.render(true, { pageId: doc.id });
    return doc.sheet?.render(true);
  }

  static async #reinstaller() {
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Réinstaller l'aide-mémoire" }, content: "<p>Remettre l'aide-mémoire des règles livré avec le module ? Tes modifications dans ce journal seront perdues.</p>" });
    if (!ok) return;
    await installerRegles(true); ui.notifications.info("Aide-mémoire des règles réinstallé.");
  }

  static async #tester() {
    try {
      const modeles = await testerOllama(); const m = game.settings.get(ID, "modele");
      if (!modeles.length) return ui.notifications.warn("Ollama répond, mais aucun modèle n'est installé (ollama pull …).");
      const ok = modeles.some((x) => x === m || x.startsWith(`${m}:`));
      ui.notifications[ok ? "info" : "warn"](`Ollama répond. Modèles : ${modeles.join(", ")}.${ok ? "" : ` Le modèle réglé (« ${m} ») n'est pas installé.`}`);
    } catch (err) { ui.notifications.error(`Ollama ne répond pas sur ce PC (${err.message}). Lance Ollama, puis réessaie.`); }
  }

  #liste() {
    const ol = this.element.querySelector(".ai-liste"); if (!ol) return;
    const res = chercher(this.q);
    if (!res.length) { ol.innerHTML = `<li class="ai-rien">Rien trouvé. Essaie d'autres mots, ou demande au ${T("Gardien")}.</li>`; return; }
    let cat = null;
    ol.innerHTML = res.map((r) => {
      const titre = !this.q && r.cat !== cat ? `<li class="ai-cat">${esc((cat = r.cat))}</li>` : "";
      const sup = r.perso && game.user.isGM ? `<button type="button" class="ai-sup" data-action="supprimer" data-id="${r.id}" data-tooltip="Supprimer ce repère" aria-label="Supprimer"><i class="fa-solid fa-trash"></i></button>` : "";
      return `${titre}<li><button type="button" class="ai-item" data-action="montrer" data-id="${r.id}"><b>${esc(r.titre)}</b><span>${esc(r.texte)}</span></button>${sup}</li>`;
    }).join("");
  }

  static #montrer(event, target) {
    const r = reperes().find((x) => x.id === target.dataset.id);
    if (r) Guide.montrer(r).catch((err) => { console.error(`${ID} | montrer`, err); ui.notifications.error("L'assistant n'a pas pu montrer cet élément."); });
  }

  static #nouveau() { nouveauRepere(this).catch((err) => { console.error(`${ID} | repère`, err); ui.notifications.error("Le repère n'a pas pu être créé."); }); }

  static async #supprimer(event, target) {
    const liste = (game.settings.get(ID, "reperes") ?? []).filter((r) => r.id !== target.dataset.id);
    await game.settings.set(ID, "reperes", liste);
    this.render();
  }
}

/* ---------------- Bouton flottant ---------------- */

function boutonFlottant() {
  document.getElementById("ai-bouton")?.remove();
  if (!game.settings.get(ID, "bouton")) return;
  const b = document.createElement("button");
  b.id = "ai-bouton"; b.type = "button"; b.className = `ai-${epoque()}`;
  b.setAttribute("aria-label", T("Assistant de l'investigateur")); b.dataset.tooltip = "Assistant : où est… ? (F1) · glisser pour déplacer";
  b.dataset.anim = game.settings.get(ID, "animation") || "aucune";
  const img = game.settings.get(ID, "image"); const taille = game.settings.get(ID, "taille") || 64;
  b.style.setProperty("--ai-taille", `${taille}px`);
  if (img) { b.classList.add("image"); b.innerHTML = `<img src="${esc(img)}" alt="" draggable="false">`; }
  else b.innerHTML = `<i class="fa-solid fa-question"></i>`;
  const pos = game.settings.get(ID, "position");
  if (pos) Object.assign(b.style, { left: `${Math.min(window.innerWidth - 50, pos.x)}px`, top: `${Math.min(window.innerHeight - 50, pos.y)}px`, right: "auto", bottom: "auto" });
  let d = null;
  b.addEventListener("pointerdown", (ev) => { if (ev.button !== 0) return; const q = b.getBoundingClientRect(); d = { x: ev.clientX, y: ev.clientY, l: q.left, t: q.top, bouge: false }; b.setPointerCapture(ev.pointerId); });
  b.addEventListener("pointermove", (ev) => {
    if (!d) return; const dx = ev.clientX - d.x; const dy = ev.clientY - d.y;
    if (!d.bouge && Math.hypot(dx, dy) < 5) return; d.bouge = true;
    Object.assign(b.style, { left: `${d.l + dx}px`, top: `${d.t + dy}px`, right: "auto", bottom: "auto" });
  });
  b.addEventListener("pointerup", async () => {
    const x = d; d = null; if (!x) return;
    if (!x.bouge) return Assistant.ouvrir();
    const q = b.getBoundingClientRect(); await game.settings.set(ID, "position", { x: Math.round(q.left), y: Math.round(q.top) });
  });
  document.body.appendChild(b);
}

/* ---------------- Initialisation ---------------- */

Hooks.once("init", () => {
  game.settings.register(ID, "reperes", { scope: "world", config: false, type: Array, default: [], onChange: () => Assistant.instance?.rendered && Assistant.instance.render() });
  game.settings.register(ID, "masques", { scope: "world", config: false, type: Array, default: [] });
  game.settings.register(ID, "bouton", { name: "Bouton « ? » à l'écran", hint: "Affiche le bouton rond de l'assistant (on peut le déplacer en le glissant).", scope: "client", config: true, type: Boolean, default: true, onChange: () => boutonFlottant() });
  game.settings.register(ID, "image", { name: "Image du bouton de l'assistant", hint: "Image (PNG transparent conseillé) affichée à la place du « ? ». Vide : bouton rond doré. Réglage du MJ / Gardien, le même pour tous.", scope: "world", config: true, type: String, default: "", filePicker: "image", onChange: () => boutonFlottant() });
  game.settings.register(ID, "taille", { name: "Taille du bouton de l'assistant (pixels)", scope: "client", config: true, type: Number, default: 64, range: { min: 32, max: 200, step: 4 }, onChange: () => boutonFlottant() });
  game.settings.register(ID, "animation", { name: "Animation du bouton de l'assistant", scope: "client", config: true, type: String, default: "eveil",
    choices: { aucune: "Aucune", respire: "Respiration", flotte: "Flottement", lueur: "Lueur qui pulse", ondule: "Ondulation (tentacules)", eveil: "Éveil (lueur + flottement, et un frisson de temps en temps)" },
    onChange: () => boutonFlottant() });
  game.settings.register(ID, "position", { scope: "client", config: false, type: Object, default: null });
  game.settings.register(ID, "duree", { name: "Durée de la flèche (secondes)", scope: "client", config: true, type: Number, default: 12, range: { min: 4, max: 60, step: 1 } });
  game.settings.register(ID, "memoire", { name: "Mémoire de la campagne (onglet « Je me souviens… »)", hint: "Les joueurs posent des questions sur ce qu'ils ont vécu ; ton Foundry y répond avec Ollama, en ne lisant que ce que chaque joueur a le droit de lire. Fonctionne quand tu es connecté.", scope: "world", config: true, type: Boolean, default: true, onChange: () => Assistant.instance?.rendered && Assistant.instance.render() });
  game.settings.register(ID, "regles", { name: DND() ? "Règles de D&D 5e 2014 (onglet « Règles »)" : "Règles de CoC7 (onglet « Règles »)", hint: DND() ? "Les joueurs posent des questions de règles ; réponses tirées de tes journaux de règles (AideDD) puis du SRD du système dnd5e." : "Les joueurs posent des questions de règles ; réponses tirées de l'aide-mémoire (journal installé par le module, modifiable) et de la documentation du système CoC7.", scope: "world", config: true, type: Boolean, default: true, onChange: () => Assistant.instance?.rendered && Assistant.instance.render() });
  game.settings.register(ID, "dossierRegles", { name: "Dossiers des journaux de règles", hint: "Noms séparés par des virgules. Tous les journaux de ces dossiers servent de règles à l'assistant (et ne sont pas utilisés pour la mémoire de la campagne).", scope: "world", config: true, type: String, default: DND() ? "Règles (SRD-AideDD), LES REGLES" : "Règles de l'assistant" });
  game.settings.register(ID, "packsRegles", { name: "Compendiums de règles", hint: "Identifiants séparés par des virgules.", scope: "world", config: true, type: String, default: DND() ? "dnd5e.rules" : "CoC7.system-doc" });
  game.settings.register(ID, "filtreRegles", { name: "Langue de la documentation (mot dans le nom du journal)", scope: "world", config: true, type: String, default: DND() ? "" : "[fr]" });
  game.settings.register(ID, "prevenir", { name: "Me prévenir des questions des joueurs", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(ID, "dossiersExclus", { name: "Dossiers de journaux jamais lus par l'assistant", hint: "Noms (ou débuts de noms) séparés par des virgules. Sécurité en plus des droits de lecture.", scope: "world", config: true, type: String, default: "Gardien, MJ" });
  game.settings.register(ID, "ollamaUrl", { name: T("Adresse d'Ollama (poste du Gardien)"), scope: "client", config: true, type: String, default: "http://localhost:11434" });
  game.settings.register(ID, "modele", { name: "Modèle Ollama", hint: "Nom tel qu'affiché par « ollama list », par exemple mistral-nemo ou qwen3:8b.", scope: "client", config: true, type: String, default: "mistral-nemo" });
  game.settings.register(ID, "contexte", { name: "Fenêtre de contexte d'Ollama (num_ctx)", scope: "client", config: true, type: Number, default: 16384 });
  game.settings.register(ID, "budget", { name: "Quantité de notes envoyées par question (caractères)", hint: "Plus c'est grand, plus la réponse est complète mais lente.", scope: "client", config: true, type: Number, default: 9000, range: { min: 2000, max: 40000, step: 1000 } });
  game.keybindings.register(ID, "ouvrir", {
    name: T("Ouvrir l'assistant de l'investigateur"),
    editable: [{ key: "F1" }],
    onDown: () => { Assistant.ouvrir(); return true; }
  });
});

Hooks.once("ready", () => {
  boutonFlottant();
  ecouter();
  if (!DND() && game.user === game.users.activeGM && game.settings.get(ID, "regles")) installerRegles().catch((err) => console.error(`${ID} | aide-mémoire des règles`, err));
  const mod = game.modules.get(ID);
  if (mod) mod.api = {
    ouvrir: () => Assistant.ouvrir(),
    montrer: (id) => { const r = reperes().find((x) => x.id === id); if (r) return Guide.montrer(r); },
    chercher: (q) => chercher(q).map((r) => ({ id: r.id, titre: r.titre }))
  };
});

Hooks.on("getSceneControlButtons", (controls) => {
  const t = controls?.tokens?.tools; if (!t) return;
  t[ID] = { name: ID, title: "Assistant : où est… ?", icon: "fa-solid fa-circle-question", order: Object.keys(t).length, button: true, visible: true, onChange: () => Assistant.ouvrir() };
});

Hooks.on("updateSetting", (st) => {
  if (st.key !== "coc7-bascule-epoque.currentEra") return;
  boutonFlottant();
  if (Assistant.instance?.rendered) Assistant.instance.render();
});
