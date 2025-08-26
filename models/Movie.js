const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: String,
    year: Number,
    production: String,
    genre: String,
    rating: String,
    runtime: String,
    director: String,
    description: String,
    review: String,
    movieimg: {
        type: String,   // we will store the file path (e.g. "/uploads/123.jpg")
        required: false
    }
});

module.exports = mongoose.model("Movie", movieSchema);
