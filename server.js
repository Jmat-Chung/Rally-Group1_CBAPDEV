const dotenv = require('dotenv');
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const hbs = require('hbs');
const mongoose = require('mongoose');

var user = process.env.DB_USER;
var pw = process.env.DB_PW;
var cluster = process.env.DB_CLUSTER;
var dbName = process.env.DB_NAME;

const url = 'mongodb+srv://' + user + ':' + pw + '@' + cluster + '/' + dbName;

mongoose.connect(url)
    .then(() => console.log('Mongoose connected'))
    .catch(err => console.error('Mongoose error:', err));

const routes = require('./routes/routes.js');
const db = require('./models/db.js');
db.createDatabase();

const app = express();
app.use(bodyParser.urlencoded({ extended: false, limit: '50mb' }));
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

app.set('view engine', 'hbs');

dotenv.config();
port = process.env.PORT;
hostname = process.env.HOSTNAME;

app.use('/', routes);

app.get('/index.js', function(req, res) {
	res.sendFile(path.join(__dirname, 'index.js'));
});

app.listen(port, function() {
	console.log('Server running at port ' + port);
});

