/* ============================================================
   CONFIGURATION – VERSION DOSSIER LOCAL (fichiers .geojson)
   Déposez vos fichiers dans le dossier data/ puis adaptez les noms ci-dessous.
   ============================================================ */
const CONFIG = {
  // Vue initiale : centre de la Côte d'Ivoire
  centre: [7.54, -5.55],
  zoom: 7,
  //limites: [[3.0, -10.0], [12.0, -1.0]],   // emprise de navigation

  // Couches : chemins relatifs vers vos fichiers GeoJSON (WGS84 / EPSG:4326)
  couches: [
    {
      id: "civ",
      nom: "Côte d’Ivoire (limite)",
      url: "data/civ.geojson",
      style: { color: "#F77F00", weight: 2.5, fillColor: "#F77F00", fillOpacity: 0.07 },
      champsNom: ["Pays", "District", "Région", "Département", "Sous-préfecture"],   // champs testés pour le titre
      actif: true
    },
    {
      id: "villages",
      nom: "Villages",
      url: "data/villages.geojson",
      style: { radius: 4.5, color: "#ffffff", weight: 1, fillColor: "#1D4E89", fillOpacity: 0.9 },
      champsNom: ["Nom", "Type", "Région"],
      actif: true
    }
  ],

  // Fonds de carte
  fonds: [
    { id: "osm", nom: "OpenStreetMap", maxZoom: 19,
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: "© OpenStreetMap" },
    { id: "sat", nom: "Google Satellite", maxZoom: 20,
      url: "https://mt{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}", subdomains: "0123",
      attribution: "© Google" },
    { id: "topo", nom: "OpenTopoMap", maxZoom: 17,
      url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      attribution: "© OpenTopoMap, © OSM" }
  ],
  fondParDefaut: "osm",

  // Routage : serveurs OSRM (FOSSGIS) par mode de déplacement
  routage: {
    car:  "https://routing.openstreetmap.de/routed-car/route/v1",
    bike: "https://routing.openstreetmap.de/routed-bike/route/v1",
    foot: "https://routing.openstreetmap.de/routed-foot/route/v1"
  }
};
