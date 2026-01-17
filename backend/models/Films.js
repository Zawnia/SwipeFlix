const mongoose = require('mongoose');

const filmSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  releaseDate: String,
  duration: String,
  posterImage: String,
  bannerImage: String,
  synopsis: String,
  tags: [String],
  ratings: {
    imdb: Number,
    "Allociné": Number
  },
  cast: [{
    name: String,
    role: String,
    img: String
  }],
  details: {
    director: [String],
    screenwriter: [String],
    budget: String,
    boxOffice: String
  }
});

module.exports = mongoose.model('Film', filmSchema);