const express = require('express');
const router = express.Router();
const Film = require('../models/Films');

// GET
router.get('/', async (req, res) => {
  try {
    const films = await Film.find();
    res.json(films);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET - Récupérer un film par son ID
router.get('/:id', async (req, res) => {
  try {
    const film = await Film.findOne({ id: parseInt(req.params.id) });
    if (!film) {
      return res.status(404).json({ message: 'Film non trouvé' });
    }
    res.json(film);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST
router.post('/', async (req, res) => {
  try {
    // Générer automatiquement un ID unique
    const films = await Film.find().sort({ id: -1 }).limit(1);
    const nouvelId = films.length > 0 ? films[0].id + 1 : 1;
    
    const filmData = { ...req.body, id: nouvelId };
    const film = new Film(filmData);
    await film.save();
    res.status(201).json(film);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
