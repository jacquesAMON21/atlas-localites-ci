/* Point d'entrée : assemble les modules au chargement de la page */
document.addEventListener("DOMContentLoaded", () => {
  CIV.Carte.init();
  CIV.Couches.init();       // construit le panneau puis charge les GeoJSON
  CIV.Recherche.init();
  CIV.Itineraire.init();

  document.getElementById("btn-locate").onclick = CIV.Carte.localiser;
  // Replier / déplier le panneau des couches
  document.getElementById("panneau-toggle").onclick = () => document.getElementById("panneau").classList.toggle("ferme");
});
