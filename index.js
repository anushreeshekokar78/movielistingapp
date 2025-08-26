const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const multer = require("multer");
const Movie = require("./models/Movie");

const app = express();

// Connect MongoDB
mongoose.connect("mongodb://localhost:27017/moviedb")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// --- Multer Storage Config ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads"); // save images in /public/uploads
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // unique file name
  }
});
const upload = multer({ storage });

// ================== ROUTES ==================

// Homepage (search, filter, sort)
app.get("/", async (req, res) => {
  const { search, year, genre, sort } = req.query;
  let query = {};
  let sortOption = {};

  if (search) query.title = { $regex: search, $options: "i" };
  if (year) query.year = year;
  if (genre) query.genre = genre;

  if (sort === "title") sortOption.title = 1;
  if (sort === "year") sortOption.year = -1;
  if (sort === "rating") sortOption.rating = -1;

  const movies = await Movie.find(query).sort(sortOption);
  res.render("home", { movies, search, year, genre, sort });
});

// Add Movie Page
app.get("/add", (req, res) => {
  res.render("add");   // views/add.ejs must exist
});

// Add Movie (POST)
app.post("/add", upload.single("movieimg"), async (req, res) => {
  try {
    const movie = new Movie({
      title: req.body.title,
      year: req.body.year,
      production: req.body.production,
      genre: req.body.genre,
      rating: req.body.rating,
      runtime: req.body.runtime,
      director: req.body.director,
      description: req.body.description,
      review: req.body.review,
      movieimg: req.file ? "/uploads/" + req.file.filename : null
    });

    await movie.save();
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.status(500).send("Error adding movie");
  }
});

// Edit Movie Page
app.get("/edit/:id", async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).send("Movie not found");
    res.render("edit", { movie });
  } catch (err) {
    res.status(500).send("Error loading edit page");
  }
});

// Edit Movie (POST)
app.post("/edit/:id", upload.single("movieimg"), async (req, res) => {
  try {
    let updateData = { ...req.body };

    // if a new file uploaded, update image path
    if (req.file) {
      updateData.movieimg = "/uploads/" + req.file.filename;
    }

    await Movie.findByIdAndUpdate(req.params.id, updateData);
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.status(500).send("Error editing movie");
  }
});

// Delete Movie
app.post("/delete/:id", async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.status(500).send("Error deleting movie");
  }
});

// Start Server
app.listen(3000, () =>
  console.log("🚀 Server running on http://localhost:3000")
);
