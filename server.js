const dotenv = require('dotenv');
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const hbs = require('hbs');
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/rallydb')
    .then(() => console.log('Mongoose connected'))
    .catch(err => console.error('Mongoose error:', err));

const routes = require('./routes/routes.js');
const db = require('./models/db.js');
db.createDatabase();

const app = express();
app.use(bodyParser.urlencoded({ extended: false, limit: '5mb' }));
app.use(express.json({ limit: '5mb' }));
app.use(express.static('public'));

app.set('view engine', 'hbs');

dotenv.config();
port = process.env.PORT;
hostname = process.env.HOSTNAME;

app.get('/', function (req, res) {
	res.redirect('/rally');
});

app.use('/', routes);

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

app.get('/messages', function(req, res) {
	res.render('messages.hbs');
});

app.get('/password', function(req, res) {
	res.render('password.hbs');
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

app.use(bodyParser.urlencoded({ extended: false, limit: '5mb' }));
app.use(express.json({ limit: '5mb' }));