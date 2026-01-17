document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Lire l'ID de l'URL pour savoir de quel film on parle
  const params = new URLSearchParams(window.location.search);
  const filmId = parseInt(params.get('id'));

  if (!filmId) {
    document.body.innerHTML = '<h1>ID de film manquant</h1>';
    return;
  }

  // 2. Charger le film depuis l'API
  fetch(`/api/films/${filmId}`)
    .then(response => {
      if (!response.ok) {
        throw new Error('Film non trouvé');
      }
      return response.json();
    })
    .then(film => {

      // 3. Remplir la page
      remplirPageDetail(film);
    })
    .catch(error => {
      console.error("Erreur de chargement API:", error);
      document.body.innerHTML = '<h1>Film non trouvé</h1>';
    });
});

/**
 * Fonction qui remplit la page détail
 */
function remplirPageDetail(film) {
  
  const corrigerChemin = (path) => {
    if (!path) return '';
    // Si c'est une URL absolue (http:// ou https://), on la garde telle quelle
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    // Sinon, on supprime le premier caractère (/) pour les chemins relatifs
    return path.substring(1);
  };

  const heroElement = document.getElementById('hero-film');
  const bannerUrl = corrigerChemin(film.bannerImage);
  heroElement.style.backgroundImage = `
    linear-gradient(to top, rgba(0,0,0,0.8), transparent),
    url('${bannerUrl}')
  `;
  document.getElementById('film-titre').textContent = film.title;
  
  const tagsContainer = document.getElementById('film-tags');
  tagsContainer.innerHTML = '';
  film.tags.forEach(tag => {
    tagsContainer.innerHTML += `<span class="tag-gelule">${tag}</span>`;
  });

  const posterElement = document.getElementById('film-poster');
  posterElement.src = corrigerChemin(film.posterImage);
  posterElement.alt = `Affiche de ${film.title}`;
  
  const notesContainer = document.getElementById('film-notes');
  notesContainer.innerHTML = `
    <div class="note-imdb">⭐ ${film.ratings.imdb} / 10 IMDb</div>
    <div class="note-allocine">❤️ ${film.ratings.Allociné} / 5 Allociné</div>
  `;

  document.getElementById('film-synopsis').textContent = film.synopsis;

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
  
  const detailsContainer = document.getElementById('film-details');
  detailsContainer.innerHTML = '';
  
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