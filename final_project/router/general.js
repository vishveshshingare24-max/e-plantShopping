const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Task 10: Get the book list available in the shop using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/books');
    return res.status(200).json(response.data);
  } catch (error) {
    const getBooks = () => new Promise((resolve) => resolve(books));
    const bookList = await getBooks();
    return res.status(200).send(JSON.stringify(bookList, null, 4));
  }
});

// Task 11: Get book details based on ISBN using Promises / async-await with Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ message: "Book not found" });
    }
  })
    .then((book) => res.status(200).json(book))
    .catch((err) => res.status(404).json(err));
});

// Task 12: Get book details based on author using async/await
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  const getBooksByAuthor = () => new Promise((resolve) => {
    let booksByAuthor = [];
    Object.keys(books).forEach((key) => {
      if (books[key].author === author) {
        booksByAuthor.push({
          isbn: key,
          title: books[key].title,
          reviews: books[key].reviews
        });
      }
    });
    resolve(booksByAuthor);
  });

  const result = await getBooksByAuthor();
  return res.status(200).json({ booksbyauthor: result });
});

// Task 13: Get all books based on title using Promises
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  new Promise((resolve) => {
    let booksByTitle = [];
    Object.keys(books).forEach((key) => {
      if (books[key].title === title) {
        booksByTitle.push({
          isbn: key,
          author: books[key].author,
          reviews: books[key].reviews
        });
      }
    });
    resolve(booksByTitle);
  }).then((result) => {
    return res.status(200).json({ booksbytitle: result });
  });
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  return res.status(200).json(books[isbn].reviews);
});

module.exports.general = public_users;
