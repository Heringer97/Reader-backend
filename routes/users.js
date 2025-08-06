var express = require("express");
var router = express.Router();

require("../models/connection");
const User = require("../models/users");
const { checkBody, checkBodyPut } = require("../modules/checkBody");
const bcrypt = require("bcrypt");
const uid2 = require("uid2");

// Route quand l'utilisateur crée son compte
router.post("/signup", (req, res) => {
  if (!checkBody(req.body, ["email", "password"])) {
    res.json({ result: false, error: "Missing or empty fields" });
    return;
  }

  // Vérifie si l'utilisateur n'a pas déjà été enregistré
  User.findOne({ email: { $regex: new RegExp(req.body.email, "i") } }).then(
    (data) => {
      if (data === null) {
        const hash = bcrypt.hashSync(req.body.password, 10);

        const newUser = new User({
          username: req.body.username,
          email: req.body.email,
          password: hash,
          statut: req.body.statut,
          mode: req.body.mode,
          profilPicture: req.body.profilPicture,
          token: uid2(32),
        });

        // Va créer le nouvel utilisateur en BDD
        newUser.save().then((newDoc) => {
          res.json({ result: true, token: newDoc.token });
        });
      } else {
        // L'utilisateur existe déjà dans la BDD
        res.json({ result: false, error: "User already exists" });
      }
    }
  );
});

// Route quand l'utilisateur modifiera ses infos dans la page du formulaire d'inscription + dans la page des paramètres
router.put("/:token", (req, res) => {
  const allowedFields = [
    "username",
    "email",
    "password",
    "statut",
    "mode",
    "profilPicture",
  ];
  if (!checkBodyPut(req.body, allowedFields, true)) {
    return res.json({ result: false, error: "Missing or empty fields" });
  }

  const updateFields = {};
  // boucle forEach permet de parcourir la liste des champs à modifier : si (if) le user a bien rempli le champ alors ce champ est mis à jour dans l'objet updateFields.
  // permet d'éviter que des champs qui restent vides lors de la modification, viennent se mettre à jour dans la BDD en valeur vide.
  allowedFields.forEach((field) => {
    if (req.body[field]) {
      updateFields[field] = req.body[field];
    }
  });

  // Hash le password si présent
  if (updateFields.password) {
    updateFields.password = bcrypt.hashSync(updateFields.password, 10);
  }
  // Mettre à jour les infos du user et exploiter la réponse en front
  User.findOneAndUpdate({ token: req.params.token }, updateFields, {
    new: true,
  }).then((updatedUser) => {
    if (updatedUser) {
      res.json({ result: true, updatedUser });
    } else {
      res.json({ result: false, error: "User not found" });
    }
  });
});

// Route quand l'utilisateur se connecte
router.post("/signin", (req, res) => {
  if (!checkBody(req.body, ["email", "password"])) {
    res.json({ result: false, error: "Missing or empty fields" });
    return;
  }

  // Va récupérer l'utilisateur en BDD
  User.findOne({ email: { $regex: new RegExp(req.body.email, "i") } }).then(
    (data) => {
      if (bcrypt.compareSync(req.body.password, data.password)) {
        res.json({
          result: true,
          token: data.token,
          username: data.username,
          email: data.email,
          statut: data.statut,
          mode: data.mode,
          profilPicture: data.profilPicture,
        });
      } else {
        res.json({ result: false, error: "User not found or wrong password" });
      }
    }
  );
});

// Route quand l'utilisateur supprimera son compte
router.delete("/:email", (req, res) => {
  User.deleteOne({
    email: { $regex: new RegExp(req.params.email, "i") },
  }).then((deletedDoc) => {
    if (deletedDoc.deletedCount > 0) {
      // Compte utilisateur supprimé avec succès
      User.find().then((data) => {
        res.json({ result: true, userAccountDelete: data });
      });
    } else {
      res.json({ result: false, error: "User not found" });
    }
  });
});

module.exports = router;
