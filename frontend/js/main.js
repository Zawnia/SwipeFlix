document.addEventListener('DOMContentLoaded', () => {

  // --- DOM ---
  const imgElement = document.querySelector('.carte-media img');
  const titreElement = document.querySelector('.carte-info h2');
  const lienFilmDetail = document.getElementById('lien-film-detail');
  const boutonAimer = document.getElementById('bouton-aimer');
  const boutonRefus = document.getElementById('bouton-refus');
  const boutonPasVu = document.getElementById('bouton-pasvu');

  // Variable d'état
  let filmsOnboarding = [];    // Les films de 'data.json'
  let filmIndexActuel = 0;     // L'index du film affiché
  let profilUtilisateur = {};  // Le profil de l'utilisateur
  let swipeCount = 0;          // Le compteur de "swipes"
  let filmsVus = [];           // IDs des films likés ou dislikés 
  
  // Constantes pour la logique hybride
  const SEUIL_SCORE_CONFIANCE = 4; // ex: 2 "likes" (2*+2)
  const SEUIL_SWIPE_MAX = 8;     // Tu n'as que 8 films dans data.json

  /**
   * Mélange un tableau sur place
   */
  function melangerTableau(tableau) {
    for (let i = tableau.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tableau[i], tableau[j]] = [tableau[j], tableau[i]];
    }
    return tableau;
  }
  
  /**
   * Normalise une chaîne (ex: "Tom Hanks" -> "tom-hanks")
   */
  function normaliserCle(chaine) {
    return chaine.toLowerCase().replace(/[\s']/g, '-');
  }
  
  /**
   * Corrige le chemin des images
   */
  const corrigerChemin = (path) => {
    if (!path) return '';
    // Si c'est une URL absolue (http:// ou https://), on la garde telle quelle
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    // Sinon, on supprime le premier caractère (/) pour les chemins relatifs
    return path.substring(1);
  };

  // --- 4. CHARGEMENT INITIAL (ONBOARDING) ---
  
  // On charge les films depuis l'API
  fetch('/api/films') 
    .then(response => response.json())
    .then(data => {
      // Filtrer pour garder seulement les films d'onboarding (ids 1-8)
      const filmsOnboardingData = data.filter(f => f.id >= 1 && f.id <= 8);
      filmsOnboarding = melangerTableau(filmsOnboardingData);
      chargerFilm(filmsOnboarding[filmIndexActuel]);
    })
    .catch(error => console.error("Erreur de chargement API:", error));

  // --- 5. LOGIQUE DE SWIPE ---

  /**
   * Affiche un film sur la carte
   */
  function chargerFilm(film) {
    if (!film) {
      titreElement.textContent = "Calcul de la recommandation...";
      // On pourrait cacher la carte ici
      return;
    }
    imgElement.src = corrigerChemin(film.posterImage);
    imgElement.alt = `Affiche de ${film.title}`;
    titreElement.textContent = film.title;
    lienFilmDetail.href = `film-detail.html?id=${film.id}`;
  }

  /**
   * Passe au film suivant
   */
  function filmSuivant() {
    filmIndexActuel++;
    chargerFilm(filmsOnboarding[filmIndexActuel]);
  }

  /**
   * Met à jour le profil de goûts (Logique 3)
   */
  function mettreAJourProfil(film, typeDeVote) {
    const poids = {
      aimer: { primaire: 2, secondaire: 1 },
      refuser: { primaire: -3, secondaire: -1 }
    };
    const vote = poids[typeDeVote];

    const appliquerVote = (cle, poids) => {
      const cleNormalisee = normaliserCle(cle);
      profilUtilisateur[cleNormalisee] = (profilUtilisateur[cleNormalisee] || 0) + poids;
    };

    film.tags.forEach(tag => appliquerVote(tag, vote.primaire));
    film.details.director.forEach(dir => appliquerVote(dir, vote.primaire));
    film.cast.forEach(membre => appliquerVote(membre.name, vote.secondaire));
    
    console.log("Profil mis à jour:", profilUtilisateur);
  }

  /**
   * Fonction centrale appelée par les boutons
   */
  function gererSwipe(typeDeVote) {
    const filmActuel = filmsOnboarding[filmIndexActuel];
    if (!filmActuel) return; // Sécurité, si on a fini

    if (typeDeVote === 'aimer' || typeDeVote === 'refuser') {
      mettreAJourProfil(filmActuel, typeDeVote);
      filmsVus.push(filmActuel.id); // Ajouter l'ID aux films vus
    }
    
    swipeCount++;
    
    // On vérifie la logique hybride
    const scores = Object.values(profilUtilisateur);
    const scoreMax = scores.length > 0 ? Math.max(...scores) : 0;

    // Si on atteint le seuil (score OU nb de swipes)
    if (scoreMax >= SEUIL_SCORE_CONFIANCE || swipeCount >= SEUIL_SWIPE_MAX) {
      lancerRecommandation(profilUtilisateur);
    } else {
      filmSuivant();
    }
  }

  // --- 6. LOGIQUE DE RECOMMANDATION (LE CERVEAU) ---

  /**
   * Calcule et redirige vers le meilleur film
   */
  function lancerRecommandation(profil) {
    console.log("Calcul de la recommandation...", profil);
    
    // 1. Charger le catalogue des "candidats"
    fetch('/api/films')
      .then(response => response.json())
      .then(catalogue => {
        
        // Exclure les films déjà vus (likés ou dislikés)
        const filmsCandidats = catalogue.filter(film => !filmsVus.includes(film.id));
        
        let meilleurMatch = { film: null, score: -Infinity };

        // 2. Noter chaque film du catalogue
        filmsCandidats.forEach(film => {
          let scoreFilm = 0;
          
          // On applique le profil au film candidat
          // C'est ici que la "Logique 3" prend tout son sens
          
          film.tags.forEach(tag => {
            scoreFilm += profil[normaliserCle(tag)] || 0;
          });
          
          film.details.director.forEach(dir => {
            scoreFilm += profil[normaliserCle(dir)] || 0;
          });
          
          film.cast.forEach(membre => {
            scoreFilm += profil[normaliserCle(membre.name)] || 0;
          });
          
          console.log(`Score pour ${film.title}: ${scoreFilm}`);

          // 3. Garder le meilleur
          if (scoreFilm > meilleurMatch.score) {
            meilleurMatch = { film: film, score: scoreFilm };
          }
        });

        // 4. Rediriger vers la page du meilleur film
        if (meilleurMatch.film) {
          console.log("MEILLEUR MATCH:", meilleurMatch.film.title);
          // On redirige l'utilisateur vers la page détail du film gagnant
          window.location.href = `film-detail.html?id=${meilleurMatch.film.id}`;
        } else {
          console.log("Aucun match trouvé.");
          // Gérer le cas où rien ne match (ex: rediriger vers 'catalogue.html')
        }
      })
      .catch(error => console.error("Erreur de chargement catalogue.json:", error));
  }

  // --- 7. CONNEXION DES BOUTONS ---
  boutonAimer.addEventListener('click', () => gererSwipe('aimer'));
  boutonRefus.addEventListener('click', () => gererSwipe('refuser'));
  boutonPasVu.addEventListener('click', () => gererSwipe('pasvu'));
});