const mongoose = require('mongoose');
const Film = require('../models/Films');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

require('dotenv').config();

// DEBUG - À ajouter temporairement
console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Trouvé' : '❌ Non trouvé');

// Lire les fichiers JSON
const dataJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../../frontend/js/data.json'), 'utf8'));
const catalogueJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../../frontend/js/catalogue.json'), 'utf8'));
const tousLesFilms = [...dataJson, ...catalogueJson];

async function importerDonnees() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/swipeflix', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000
      });
    console.log('✅ Connecté à MongoDB');

    let importes = 0;
    let ignores = 0;

    for (const filmData of tousLesFilms) {
      try {
        await Film.create(filmData);
        importes++;
      } catch (error) {
        if (error.code === 11000) {
          ignores++;
        } else {
          console.error(`Erreur pour ${filmData.title}:`, error.message);
        }
      }
    }

    console.log(`✅ ${importes} films importés`);
    if (ignores > 0) {
      console.log(`⚠️  ${ignores} films ignorés (déjà existants)`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

importerDonnees();
