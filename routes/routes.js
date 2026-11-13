const express = require('express');

//const controller = require('../controllers/controller.js');
//const rallyController = require('../controllers/rallyController.js');
const loginController = require('../controllers/loginController.js');
const registerController = require('../controllers/registerController.js');
const successController = require('../controllers/successController.js');
//const profileController = require('../controllers/profileController.js');
const searchController = require('../controllers/searchController.js');

const app = express();

app.get('/login', loginController.getLogin);
app.post('/login', loginController.postLogin);

app.get('/register', registerController.getRegister);
app.post('/register', registerController.postRegister);

app.get('/success', successController.getIndex);

app.get('/search', searchController.getSearch);

//app.get('/profile', profileController.getProfile);

module.exports = app;