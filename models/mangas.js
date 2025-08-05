const mongoose = require("mongoose");

const mangaSchema = mongoose.Schema({
  title: String,
  synopsis: String,
  author: String,
  note: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  avis: String,
  genre: String,
});

const Manga = mongoose.model("mangas", mangaSchema);

module.exports = Manga;
