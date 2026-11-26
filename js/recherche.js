/* Module Recherche : localités chargées (instantané) + Nominatim (complément) */
CIV.Recherche = (() => {
  const q = document.getElementById("q");
  const ul = document.getElementById("resultats");
  let items = [];

  // Aller à un résultat : zoom + popup, et pré-remplit l'arrivée de l'itinéraire
  function aller(r) {
    ul.hidden = true; q.value = r.nom;
    const map = CIV.Carte.map;
    map.flyTo(r.centre(), 14);
    if (r.layer) setTimeout(() => r.layer.openPopup(), 900);
    else {
      L.popup().setLatLng(r.centre()).setContent(
        `<div class="pop"><div class="pop-tete"><h3>${CIV.echapper(r.nom)}</h3><span>${CIV.echapper(r.couche)}</span></div>
         <div class="pop-actions"><button data-act="route">Itinéraire</button></div></div>`).openOn(map);
      setTimeout(() => {
        const b = document.querySelector(".leaflet-popup [data-act=route]");
        if (b) b.onclick = () => CIV.Itineraire.vers(r.centre(), r.nom);
      }, 50);
    }
  }

  function afficher() {
    ul.innerHTML = "";
    items.forEach(r => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${CIV.echapper(r.nom)}</span><small>${CIV.echapper(r.couche)}</small>`;
      li.onclick = () => aller(r);
      ul.appendChild(li);
    });
    ul.hidden = !items.length;
  }

  async function chercher() {
    const t = CIV.normaliser(q.value.trim());
    if (t.length < 2) { ul.hidden = true; return; }
    // 1) recherche locale dans les couches chargées
    items = CIV.Couches.index.filter(i => i.norm.includes(t))
      .sort((a, b) => a.norm.indexOf(t) - b.norm.indexOf(t)).slice(0, 7);
    afficher();
    // 2) complément via Nominatim (restreint à la Côte d'Ivoire)
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=4&countrycodes=ci&q=${encodeURIComponent(q.value)}`);
      (await r.json()).forEach(o => items.push({
        nom: o.display_name.split(",").slice(0, 2).join(","), couche: "OSM",
        centre: () => L.latLng(o.lat, o.lon)
      }));
      afficher();
    } catch (e) { /* hors-ligne : on garde les résultats locaux */ }
  }

  function init() {
    q.addEventListener("input", CIV.debounce(chercher, 300));
    q.addEventListener("keydown", e => { if (e.key === "Enter" && items[0]) aller(items[0]); if (e.key === "Escape") ul.hidden = true; });
    document.addEventListener("click", e => { if (!e.target.closest(".recherche")) ul.hidden = true; });
  }
  return { init };
})();
