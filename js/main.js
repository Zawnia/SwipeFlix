// js/main.js

document.addEventListener('DOMContentLoaded', () => {
  // On récupère les éléments HTML
  const imgElement = document.querySelector('.carte-media img');
  const titreElement = document.querySelector('.carte-info h2');
  const lienFilmDetail = document.getElementById('lien-film-detail');
  
  const boutonAimer = document.getElementById('bouton-aimer');
  const boutonRefus = document.getElementById('bouton-refus');
  const boutonPasVu = document.getElementById('bouton-pasvu');

  let filmsData = []; // Pour stocker tous les films
  let filmIndexActuel = 0; // Pour savoir quel film on affiche

  // 1. CHARGER LES DONNÉES
  fetch('js/data.json')
    .then(response => response.json())
    .then(data => {
      filmsData = data;
      // On charge le premier film au démarrage
      chargerFilm(filmsData[filmIndexActuel]);
    })
    .catch(error => {
      console.error("Erreur de chargement du JSON:", error);
      titreElement.textContent = "Erreur de chargement";
    });

  // 2. FONCTION POUR AFFICHER UN FILM
  function chargerFilm(film) {
    if (!film) {
      titreElement.textContent = "Vous avez vu tous les films !";
      imgElement.src = "";
      return;
    }
    
    // Correction du chemin (enlever le "/")
    imgElement.src = film.posterImage.substring(1); 
    imgElement.alt = `Affiche de ${film.title}`;
    titreElement.textContent = film.title;
    
    // Mettre à jour le lien pour la page détail
    lienFilmDetail.href = `film-detail.html?id=${film.id}`;
  }
  
  // 3. FONCTION POUR PASSER AU FILM SUIVANT
  function filmSuivant() {
    filmIndexActuel++; // On passe au film suivant
    chargerFilm(filmsData[filmIndexActuel]);
  }

  // 4. ÉCOUTER LES CLICS
  // Pour l'instant, les 3 boutons font la même chose : 
  // ils passent au film suivant.
  
  boutonAimer.addEventListener('click', () => {
    // Plus tard : enregistrer film.tags
    console.log("AIMÉ:", filmsData[filmIndexActuel].title);
    filmSuivant();
  });
  
  boutonRefus.addEventListener('click', () => {
    console.log("REFUSÉ:", filmsData[filmIndexActuel].title);
    filmSuivant();
  });
  
  boutonPasVu.addEventListener('click', () => {
    console.log("PAS VU:", filmsData[filmIndexActuel].title);
    filmSuivant();
  });
});