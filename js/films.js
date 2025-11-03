document.addEventListener('DOMContentLoaded', () => {
  
  // 1. LIRE L'ID DU FILM DANS L'URL
  const params = new URLSearchParams(window.location.search);
  const filmId = parseInt(params.get('id')); // Convertit "1" en 1

  if (!filmId) {
    document.body.innerHTML = '<h1>ID de film manquant</h1>';
    return;
  }
  
  // 2. CHARGER LES DONNÉES ET TROUVER LE BON FILM
  fetch('js/data.json')
    .then(response => response.json())
    .then(data => {
      // On trouve le film qui a le bon ID
      const film = data.find(unFilm => unFilm.id === filmId);
      
      if (!film) {
        document.body.innerHTML = '<h1>Film non trouvé</h1>';
        return;
      }
      
      // Si on trouve le film, on remplit la page
      remplirPageDetail(film);
    })
    .catch(error => {
      console.error("Erreur de chargement du JSON:", error);
    });
});


// 3. FONCTION QUI REMPLIT LA PAGE DÉTAIL
function remplirPageDetail(film) {
  
  // Fonction pour corriger les chemins d'image
  const corrigerChemin = (path) => path.substring(1);

  // --- Remplir le Héros ---
  const heroElement = document.getElementById('hero-film');
  const bannerUrl = corrigerChemin(film.bannerImage);
  heroElement.style.backgroundImage = `
    linear-gradient(to top, rgba(0,0,0,0.8), transparent),
    url('${bannerUrl}')
  `;
  document.getElementById('film-titre').textContent = film.title;
  
  // --- Remplir les Tags ---
  const tagsContainer = document.getElementById('film-tags');
  tagsContainer.innerHTML = ''; // Vider les tags par défaut
  film.tags.forEach(tag => {
    const tagElement = document.createElement('span');
    tagElement.className = 'tag-gelule';
    tagElement.textContent = tag;
    tagsContainer.appendChild(tagElement);
  });

  // --- Remplir la Colonne de Gauche ---
  const posterElement = document.getElementById('film-poster');
  posterElement.src = corrigerChemin(film.posterImage);
  posterElement.alt = `Affiche de ${film.title}`;
  
  const notesContainer = document.getElementById('film-notes');
  notesContainer.innerHTML = `
    <div class="note-imdb">⭐ ${film.ratings.imdb} / 10 IMDb</div>
    <div class="note-allocine">❤️ ${film.ratings.Allociné} / 5 Allociné</div>
  `; // Note: Ton JSON a 0.0 pour Allociné, c'est normal

  // --- Remplir la Colonne de Droite ---
  document.getElementById('film-synopsis').textContent = film.synopsis;

  // --- Remplir le Casting ---
  const castingContainer = document.getElementById('film-casting');
  castingContainer.innerHTML = '';
  film.cast.forEach(membre => {
    castingContainer.innerHTML += `
      <div class="carte-acteur">
        <img src="${corrigerChemin(membre.img)}" alt="${membre.name}">
        <p class="nom-acteur">${membre.name}</p>
        <p class="role-acteur">${membre.role}</p>
      </div>
    `;
  });
  
  // --- Remplir les Détails ---
  const detailsContainer = document.getElementById('film-details');
  detailsContainer.innerHTML = ''; // Vider
  
  // On crée un "map" pour de plus jolis noms
  const labelsDetails = {
    director: "Réalisateur(s)",
    screenwriter: "Scénariste(s)",
    budget: "Budget",
    boxOffice: "Box Office"
  };
  
  for (const [cle, valeur] of Object.entries(film.details)) {
    detailsContainer.innerHTML += `
      <div class="detail-cle">${labelsDetails[cle] || cle}</div>
      <div class="detail-valeur">${Array.isArray(valeur) ? valeur.join(', ') : valeur}</div>
    `;
  }
}