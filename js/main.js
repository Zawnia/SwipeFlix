// 1. Initialisation : On attend que le HTML soit prêt
document.addEventListener('DOMContentLoaded', () => {

  // On sélectionne tous les éléments interactifs
  const imgElement = document.querySelector('.carte-media img');
  const titreElement = document.querySelector('.carte-info h2');
  const lienFilmDetail = document.getElementById('lien-film-detail');
  
  const boutonAimer = document.getElementById('bouton-aimer');
  const boutonRefus = document.getElementById('bouton-refus');
  const boutonPasVu = document.getElementById('bouton-pasvu');

  
  // 2. État : Variables qui gardent en mémoire l'état de l'app
  let filmsData = [];          // Le tableau de tous les films, chargé du JSON
  let filmIndexActuel = 0;     // L'index du film qu'on est en train de voir
  let profilUtilisateur = {};  // Le "cerveau" qui stocke les goûts


  // 3. Chargement des Données : On lance le fetch
  fetch('js/data.json')
    .then(response => {
      if (!response.ok) {
        throw new Error("Erreur réseau lors du chargement du JSON");
      }
      return response.json();
    })
    .then(data => {
      filmsData = data;
      // Une fois les données prêtes, on affiche le premier film
      chargerFilm(filmsData[filmIndexActuel]);
    })
    .catch(error => {
      console.error("Erreur de chargement du JSON:", error);
      titreElement.textContent = "Erreur de chargement";
    });


  // 4. Fonctions Principales : Le "cœur" de la logique

  /**
   * Met à jour la carte HTML avec les infos d'un film donné
   */
  function chargerFilm(film) {
    // S'il n'y a plus de films, on affiche un message
    if (!film) {
      titreElement.textContent = "Vous avez vu tous les films !";
      imgElement.src = "";
      lienFilmDetail.href = "#";
      // On pourrait aussi cacher les boutons
      return;
    }
    
    // On corrige le chemin de l'image (enlever le 1er '/')
    imgElement.src = film.posterImage.substring(1); 
    imgElement.alt = `Affiche de ${film.title}`;
    titreElement.textContent = film.title;
    
    // On met à jour le lien pour la page détail
    lienFilmDetail.href = `film-detail.html?id=${film.id}`;
  }

  /**
   * Passe au film suivant dans la liste
   */
  function filmSuivant() {
    filmIndexActuel++; // On incrémente l'index
    chargerFilm(filmsData[filmIndexActuel]); // On charge le nouveau film
  }

  /**
   * C'est le "cerveau" (Logique 3)
   * Met à jour le profilUtilisateur en fonction du vote.
   */
  function mettreAJourProfil(film, typeDeVote) {
    
    // On définit les poids (scores) pour la Logique 3
    const poids = {
      aimer: {
        primaire: 2,   // Tags et Réalisateur
        secondaire: 1  // Casting
      },
      refuser: {
        primaire: -3,  // Tags et Réalisateur
        secondaire: -1 // Casting
      }
    };
    
    const voteActuel = poids[typeDeVote];

    // Une petite fonction "helper" pour appliquer le vote
    function appliquerVote(cle, poids) {
      // Si la clé n'existe pas, on l'initialise à 0
      if (!profilUtilisateur[cle]) {
        profilUtilisateur[cle] = 0;
      }
      // On ajoute le poids
      profilUtilisateur[cle] += poids;
    }

    // --- Application des poids ---

    // 1. Attributs Primaires (Tags)
    film.tags.forEach(tag => {
      appliquerVote(tag, voteActuel.primaire);
    });

    // 2. Attributs Primaires (Réalisateurs)
    film.details.director.forEach(realisateur => {
      // On "normalise" le nom (ex: "Christopher Nolan" -> "christopher-nolan")
      const cleRealisateur = realisateur.toLowerCase().replace(' ', '-');
      appliquerVote(cleRealisateur, voteActuel.primaire);
    });

    // 3. Attributs Secondaires (Casting)
    film.cast.forEach(membre => {
      const cleActeur = membre.name.toLowerCase().replace(' ', '-');
      appliquerVote(cleActeur, voteActuel.secondaire);
    });
    
    // On affiche le profil mis à jour dans la console (pour le debug)
    console.log("Profil de goûts mis à jour :", profilUtilisateur);
  }


  // 5. Connexions : On branche les boutons aux fonctions

  boutonAimer.addEventListener('click', () => {
    const filmActuel = filmsData[filmIndexActuel];
    mettreAJourProfil(filmActuel, 'aimer');
    filmSuivant();
  });
  
  boutonRefus.addEventListener('click', () => {
    const filmActuel = filmsData[filmIndexActuel];
    mettreAJourProfil(filmActuel, 'refuser');
    filmSuivant();
  });
  
  boutonPasVu.addEventListener('click', () => {
    // Le bouton "Pas Vu" ne met pas à jour le profil,
    // il se contente de passer au suivant.
    console.log("PASSÉ (Pas Vu):", filmsData[filmIndexActuel].title);
    filmSuivant();
  });

});