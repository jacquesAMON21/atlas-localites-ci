/* Module Carte : initialisation Leaflet, fonds de carte, géolocalisation */
CIV.Carte = (() => {
  let map, fondActif, marqueurPos;
  const fonds = {};

  function init() {
    // preferCanvas : indispensable pour afficher des milliers de villages
    map = L.map("map", { preferCanvas: true, zoomControl: false, maxBounds: CONFIG.limites, minZoom: 6 })
      .setView(CONFIG.centre, CONFIG.zoom);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.control.scale({ metric: true, imperial: false }).addTo(map);

    CONFIG.fonds.forEach(f => {
      fonds[f.id] = L.tileLayer(f.url, { maxZoom: f.maxZoom, subdomains: f.subdomains || "abc", attribution: f.attribution });
    });
    changerFond(CONFIG.fondParDefaut);
    return map;
  }

  function changerFond(id) {
    if (fondActif) map.removeLayer(fondActif);
    fondActif = fonds[id].addTo(map);
    fondActif.bringToBack();   // les fonds restent sous les couches GeoJSON
  }

  // Retourne une promesse avec la position GPS de l'utilisateur
  function obtenirPosition() {
    return new Promise((ok, ko) => {
      if (!navigator.geolocation) return ko(new Error("Géolocalisation non disponible"));
      navigator.geolocation.getCurrentPosition(
        p => ok(L.latLng(p.coords.latitude, p.coords.longitude)),
        () => ko(new Error("Position refusée ou indisponible")),
        { enableHighAccuracy: true, timeout: 10000 });
    });
  }

  // Centre la carte sur l'utilisateur et place un marqueur
  async function localiser() {
    try {
      const ll = await obtenirPosition();
      if (marqueurPos) map.removeLayer(marqueurPos);
      marqueurPos = L.circleMarker(ll, { radius: 9, color: "#fff", weight: 3, fillColor: "#F77F00", fillOpacity: 1 })
        .addTo(map).bindTooltip("Vous êtes ici");
      map.flyTo(ll, 14);
    } catch (e) { CIV.toast(e.message); }
  }

  return { init, changerFond, obtenirPosition, localiser, get map() { return map; } };
})();
