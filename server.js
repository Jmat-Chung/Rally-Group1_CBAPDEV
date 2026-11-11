const dotenv = require('dotenv');
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const hbs = require('hbs');

//const db = require('./models/db.js');

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static('public'));

app.set('view engine', 'hbs');

dotenv.config();
port = process.env.PORT;
hostname = process.env.HOSTNAME;

app.get('/index.js', function(req, res) {
	res.sendFile(path.join(__dirname, 'index.js'));
});

app.get('/community', function(req, res) {
	res.render('community.hbs');
});

app.get('/index', function(req, res) {
	res.render('index.hbs');
});

app.get('/lessons', function(req, res) {
	res.render('lessons.hbs');
});

app.get('/login', function(req, res) {
	res.render('login.hbs');
});

app.get('/messages', function(req, res) {
	res.render('messages.hbs');
});

app.get('/password', function(req, res) {
	res.render('password.hbs');
});

app.get('/register', function(req, res) {
	res.render('register.hbs');
});

app.get('/profile', function(req, res) {
	res.render('profile.hbs');
});

app.get('/rally', function(req, res) {
	res.render('rally.hbs');
});

app.get('/search', function(req, res) {
	res.render('search.hbs');
});

app.get('/settings', function(req, res) {
	res.render('settings.hbs');
});

app.listen(port, hostname, function() {
	console.log('Server running at: ');	
	console.log('http://' + hostname + ':' + port);
});