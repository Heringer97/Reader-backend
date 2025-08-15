const express = require("express");
const router = express.Router();
const UserLibrary = require("../models/userLibrary");
const User = require("../models/users");

router.post("/", (req, res) => {
  const { token, bookId, category, note, avis } = req.body;

  // Trouver l'utilisateur à partir du token
  User.findOne({ token }).then((user) => {
    if (!user) {
      return res.status(404).json({ error: "Utilisateur non trouvé." });
    }

    // Vérifie s'il a déjà ce livre
    UserLibrary.findOne({ user: user._id, book: bookId }).then(
      (existingBook) => {
        if (existingBook) {
          return res.status(409).json({ error: "Déjà dans la bibliothèque." });
        }

        const newEntry = new UserLibrary({
          user: user._id,
          book: bookId,
          category,
          note,
          avis,
        });

        newEntry
          .save()
          .then((savedEntry) => res.json(savedEntry))
      }
    );
  });
});

// route GET pour récupérer tous les livres de chaque catégorie par user

router.get("/:token/:category", (req, res) => {
  const token = req.params.token;
  const category = req.params.category;

  const validCategories = ["Livres", "BD", "Mangas"];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ error: "Catégorie invalide" });
  }

  // Trouver l'utilisateur à partir du token
  User.findOne({ token }).then((user) => {
    if (!user) {
      return res.json({ error: "Utilisateur non trouvé." });
    }

    // Trouver les livres dans UserLibrary pour cet utilisateur et cette catégorie
    UserLibrary.find({ user: user._id, category })
      .populate("book")
      .then((userLibrary) => {
        res.json(userLibrary);
      });
  });
});

// route GET pour récupérer tous les livres de chaque catégorie (pour le compteur des livres en BDD)

router.get("/:category", (req, res) => {
  const category = req.params.category;

  const validCategories = ["Livres", "BD", "Mangas"];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ error: "Catégorie invalide" });
  }

    // Trouver les livres dans UserLibrary pour cette catégorie
    UserLibrary.find({ category })
      .populate("book")
      .then((userLibrary) => {
        res.json(userLibrary);
      });
});

// route DELETE pour supprimer un livre d'une catégorie
router.delete("/:token/:bookId/:category", (req, res) => {
  const { token, bookId, category } = req.params;
  let currentUser = null;

  User.findOne({ token })
    .then((user) => {
      if (!user) return res.json({ result: false, error: "User not found" });
      currentUser = user;
      return UserLibrary.findOneAndDelete({
        user: user._id,
        book: bookId,
        category, // "Livres" | "BD" | "Mangas"
      });
    })
    .then((deletedDoc) => {
      if (!deletedDoc) {
        return res.json({
          result: false,
          error: "Book not found in this category",
        });
      }
      return UserLibrary.find({ user: currentUser._id, category })
        .populate("book")
        .then((updatedList) => {
          res.json({ result: true, library: updatedList });
        });
    });
});

module.exports = router;

