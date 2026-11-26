/* Module Couches : chargement des GeoJSON, popups, panneau cocher/décocher */
CIV.Couches = (() => {
  const couches = {};      // id → L.geoJSON
  const index = [];        // éléments consultables par la recherche

  // Construit le contenu HTML d'une popup à partir des propriétés
  function popupHtml(cfg, props, nom) {
    const lignes = Object.entries(props)
      .filter(([, v]) => v !== null && v !== "" && typeof v !== "object")
      .slice(0, 8)
      .map(([k, v]) => `<tr><td>${CIV.echapper(k)}</td><td>${CIV.echapper(v)}</td></tr>`).join("");
    return `<div class="pop">
      <div class="pop-tete"><h3>${CIV.echapper(nom)}</h3><span>${CIV.echapper(cfg.nom)}</span></div>
      <table>${lignes}</table>
      <div class="pop-actions"><button data-act="route">Itinéraire</button><button data-act="zoom">Zoom</button></div></div>`;
  }

  // Charge une couche depuis un fichier GeoJSON du dossier data/
  async function charger(cfg) {
    let rep;
    try { rep = await fetch(cfg.url); }
    catch (e) { throw new Error("fichier illisible (lancez un serveur local, pas de double-clic)"); }
    if (!rep.ok) throw new Error(`fichier introuvable : ${cfg.url}`);
    const data = await rep.json();

    const couche = L.geoJSON(data, {
      style: () => cfg.style,
      pointToLayer: (f, ll) => L.circleMarker(ll, cfg.style),
      onEachFeature: (f, layer) => {
        const p = f.properties || {};
        const cle = cfg.champsNom.find(c => p[c]);
        const nom = cle ? p[cle] : "(sans nom)";
        layer.bindPopup(popupHtml(cfg, p, nom));
        const centre = () => layer.getLatLng ? layer.getLatLng() : layer.getBounds().getCenter();

        // Branche les boutons de la popup à l'ouverture
        layer.on("popupopen", e => {
          const el = e.popup.getElement();
          el.querySelector("[data-act=route]").onclick = () => CIV.Itineraire.vers(centre(), nom);
          el.querySelector("[data-act=zoom]").onclick = () =>
            layer.getBounds ? CIV.Carte.map.fitBounds(layer.getBounds()) : CIV.Carte.map.flyTo(centre(), 15);
        });
        if (cle) index.push({ nom, norm: CIV.normaliser(nom), couche: cfg.nom, centre, layer });
      }
    });
    couches[cfg.id] = couche;
    if (cfg.actif) couche.addTo(CIV.Carte.map);
  }

  // Construit les listes du panneau (fonds = boutons radio, couches = cases à cocher)
  function construirePanneau() {
    const fonds = document.getElementById("liste-fonds");
    CONFIG.fonds.forEach(f => {
      fonds.insertAdjacentHTML("beforeend",
        `<label class="item"><input type="radio" name="fond" value="${f.id}" ${f.id === CONFIG.fondParDefaut ? "checked" : ""}>${f.nom}</label>`);
    });
    fonds.onchange = e => CIV.Carte.changerFond(e.target.value);

    const liste = document.getElementById("liste-couches");
    CONFIG.couches.forEach(c => {
      liste.insertAdjacentHTML("beforeend",
        `<label class="item"><input type="checkbox" data-id="${c.id}" ${c.actif ? "checked" : ""}>${c.nom}
         <span class="pastille" style="background:${c.style.fillColor};border-color:${c.style.color}"></span></label>`);
    });
    liste.onchange = e => {
      const l = couches[e.target.dataset.id];
      if (!l) { e.target.checked = false; return CIV.toast("Couche non chargée (vérifiez l'URL)"); }
      e.target.checked ? l.addTo(CIV.Carte.map) : CIV.Carte.map.removeLayer(l);
    };
  }

  async function init() {
    construirePanneau();
    for (const cfg of CONFIG.couches) {
      try { await charger(cfg); }
      catch (e) { CIV.toast(`Erreur « ${cfg.nom} » : ${e.message}`, 6000); }
    }
  }

  return { init, index };
})();
