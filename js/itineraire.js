/* Module Itinéraire : départ/arrivée, modes, résumé (Leaflet Routing Machine + OSRM) */
CIV.Itineraire = (() => {
  const $ = id => document.getElementById(id);
  let controle, depart = null, arrivee = null, mode = "car", choixDepart = false;

  function ouvrir() { $("route").hidden = false; }
  function definirArrivee(ll, nom) { arrivee = ll; $("route-arrivee").value = nom || "Point choisi"; }
  function definirDepart(ll, nom) { depart = ll; $("route-depart").value = nom || "Point choisi"; }

  // Point d'entrée depuis une popup ou la recherche
  async function vers(ll, nom) {
    definirArrivee(ll, nom); ouvrir();
    CIV.Carte.map.closePopup();
    if (!depart) await maPosition(); else calculer();
  }

  async function maPosition() {
    try { definirDepart(await CIV.Carte.obtenirPosition(), "Ma position"); calculer(); }
    catch (e) { CIV.toast("Position indisponible : utilisez « Départ sur la carte »"); }
  }

  // Calcule et trace l'itinéraire
  function calculer() {
    if (!depart || !arrivee) return;
    const map = CIV.Carte.map;
    if (controle) map.removeControl(controle);
    controle = L.Routing.control({
      waypoints: [depart, arrivee],
      router: L.Routing.osrmv1({ serviceUrl: CONFIG.routage[mode], profile: "driving" }),
      lineOptions: { styles: [{ color: "#fff", weight: 9 }, { color: "#1D4E89", weight: 5 }] },
      createMarker: (i, wp) => L.marker(wp.latLng),
      addWaypoints: false, show: false, fitSelectedRoutes: true
    }).addTo(map);
    controle.on("routesfound", e => {
      const s = e.routes[0].summary, min = Math.round(s.totalTime / 60);
      const duree = min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
      $("route-resume").innerHTML = `<b>${duree}</b> · ${(s.totalDistance / 1000).toFixed(1)} km`;
    });
    controle.on("routingerror", () => CIV.toast("Aucun itinéraire trouvé pour ce mode"));
  }

  function fermer() {
    $("route").hidden = true; $("route-resume").textContent = "";
    if (controle) CIV.Carte.map.removeControl(controle);
    controle = depart = arrivee = null; $("route-depart").value = $("route-arrivee").value = "";
  }

  function init() {
    $("btn-itineraire").onclick = () => ($("route").hidden ? ouvrir() : fermer());
    $("route-fermer").onclick = fermer;
    $("route-ma-pos").onclick = maPosition;
    $("route-clic-depart").onclick = () => { choixDepart = true; CIV.toast("Cliquez sur la carte pour placer le départ"); };
    // Clic carte : place le départ (si demandé) ou l'arrivée (si vide)
    CIV.Carte.map.on("click", e => {
      if ($("route").hidden) return;
      if (choixDepart) { definirDepart(e.latlng, "Point sur la carte"); choixDepart = false; }
      else if (!arrivee) definirArrivee(e.latlng, "Point sur la carte");
      else return;
      calculer();
    });
    // Changement de mode de déplacement
    $("route-modes").onclick = e => {
      if (!e.target.dataset.mode) return;
      mode = e.target.dataset.mode;
      [...$("route-modes").children].forEach(b => b.classList.toggle("actif", b === e.target));
      calculer();
    };
  }
  return { init, vers };
})();
