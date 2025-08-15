require("dotenv").config();
require("./models/connection");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

require("./models/connection");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var userLibraryRouter = require("./routes/userLibrary");
var booksRouter = require("./routes/books");
var reviewsRouter = require("./routes/reviews");
var postsRouter = require("./routes/posts");

var app = express();

const cors = require("cors");
app.use(cors());

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/userLibrary", userLibraryRouter);
app.use("/books", booksRouter);
app.use("/reviews", reviewsRouter);
app.use("/posts", postsRouter);

module.exports = app;
