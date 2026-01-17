Ce projet est le rendu final du site web frontend + backend de Alexandre JUGE pour l'électif de développement web.
C'est juste une implémentation backend sur le site présenté pendant l'oral frontend cad un genre de Tinder du cinéma.

Avant, je stockais juste les films du catalogue dans un JSON local, j'ai donc simplement déplacé cela sur la base mongoDB et mis un sreveur backend Express pour récupérer les infos dynamiquement en raplaçant tout les fetch JSON par des appels API.

Par ailleurs j'ai mis en place un formulaire pour pouvoir envoye des requêtes POST au serveur et que tous les utilisateurs puissent mettre a jour la base

**Pour Accéder au formulaire il faut aller en haut à gauche de la page sur "les films" puis clicker sur "ajouter un film"**

le scirpt "ImportData.js" dans mon backend a été fait par une IA car je ne savais pas comment faire par moi-même : il servait a charger en une fois tous les films que j'avais déjà dans mon JSON avant sur la base sans que j'ai a tout taper à la main.

Possibilité d'améliorations pour la suite :
- connection à la base de donnée TMDB (the movie database) pour récupérer les infos des films par API gratuitement
- permettre l'édition des films éxistant pour ajouter le casting, le réalisateur etc ...