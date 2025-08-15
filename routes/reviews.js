var express = require("express");
var router = express.Router();

const User = require("../models/users");
const Review = require("../models/review");
const { checkBody } = require("../modules/checkBody");

router.post("/", (req, res) => {
  const { token, bookId, rating, review } = req.body;
  console.log("reçu: ", req.body);
  if (!checkBody(req.body, ["token", "review", "bookId", "rating"])) {
    res.json({ result: false, error: "Missing or empty fields" });
    return;
  }

  User.findOne({ token }).then((user) => {
    if (user === null) {
      res.json({ result: false, error: "User not found" });
      return;
    }

    Review.findOne({ author: user._id, book: bookId }).then(
      (existingReview) => {
        if (existingReview) {
          // Mise à jour de l'avis existant
          existingReview.rating = rating;
          existingReview.review = review;
          existingReview.createdAt = new Date();

          existingReview.save().then((updatedReview) => {
            res.json({ result: true, review: updatedReview });
          });
        } else {
          //Création nouvel avis
          const newReview = new Review({
            author: user._id,
            authorUsername: user.username,
            authorProfilePicture: user.profilPicture || "",
            book: bookId,
            review,
            rating,
            createdAt: new Date(),
          });

          newReview.save().then((newDoc) => {
            res.json({ result: true, review: newDoc });
          });
        }
      }
    );
  });
});

//affichage de tous les avis sur un livre
router.get("/:bookId", (req, res) => {
  Review.find({ book: req.params.bookId })
    .sort({ createdAt: "desc" })
    .then((reviews) => {
      let total = 0;
      for (let i = 0; i < reviews.length; i++) {
        total += reviews[i].rating;
      }

      const totalReviews = reviews.length;
      const averageRating =
        totalReviews > 0 ? (total / totalReviews).toFixed(1) : 0;

      res.json({
        reviews,
        averageRating,
        totalReviews,
      });
    });
});

//suppression d'un avis
router.delete("/:bookId/:token", (req, res) => {
  const { bookId, token } = req.params;

  User.findOne({ token }).then((user) => {
    if (!user) return res.json({ error: "User not found" });

    Review.findOneAndDelete({ author: user._id, book: bookId })
      .then((deleted) => {
        if (!deleted) return res.json({ error: "No review to delete" });
        res.json({ result: true });
      })
  });
});

module.exports = router;
