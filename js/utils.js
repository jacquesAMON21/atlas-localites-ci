/* Petites fonctions utilitaires partagées. Espace de noms global : CIV */
const CIV = {};

CIV.echapper = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Normalise un texte (minuscules, sans accents) pour la recherche
CIV.normaliser = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

CIV.debounce = (fn, ms = 300) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

// Message temporaire en bas de l'écran
CIV.toast = (msg, ms = 3500) => {
  const t = document.getElementById("toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(CIV._tt); CIV._tt = setTimeout(() => t.hidden = true, ms);
};
