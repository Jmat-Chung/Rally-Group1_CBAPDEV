const dotenv = require('dotenv');
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const hbs = require('hbs');

const db = require('./models/db.js');
db.createDatabase();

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

app.post('/login', async function (req, res) {
	var email = req.body.email.trim();
	var pw = req.body.password;

	try {
		const user = await db.findOne('users', {
			email: email,
			pw: pw
		});

		if (user) {
			console.log('Login successful');
			return res.redirect('/index');
		} else {
			return res.render('login.hbs', { error: 'Invalid email or password.' });
		}
	} catch (err) {
		console.error('Login error: ', err);
		return res.render('login.hbs', { error: 'Something went wrong. Please try again.' });
	}
});

app.get('/messages', function(req, res) {
	res.render('messages.hbs');
});

app.get('/password', function(req, res) {
	res.render('password.hbs');
});

// render register
app.get('/register', function(req, res) {
	res.render('register.hbs');
});

// get inputs for database
app.post('/register', async function (req, res) {
	var email = req.body.email.trim();
	var pw = req.body.password;
	var cpw = req.body.cpassword;
	var fname = req.body.fname.trim();
	var lname = req.body.lname.trim();
	var bday = req.body.birthday;
	var uname = req.body.username.trim();

	// Check if password and confirm password match
	if (pw !== cpw) {
		return res.render('register.hbs', { error: 'Passwords do not match.' });
	}

	try {
		// Check if email already exists
		const existingEmail = await db.findOne('users', { email: email });
		if (existingEmail) {
			return res.render('register.hbs', { error: 'Email is already registered.' });
		}

		// Check if username already exists
		const existingUsername = await db.findOne('users', { uname: uname });
		if (existingUsername) {
			return res.render('register.hbs', { error: 'Username is already taken.' });
		}

		// Insert new user into MongoDB
		await db.insertOne('users', {
			uname: uname,
			email: email,
			pw: pw,
			fname: fname,
			lname: lname,
			bday: bday
		});

		console.log('User inserted successfully');
		return res.redirect('/login');
	} catch (err) {
		console.error('Error inserting user: ', err);
		return res.status(500).send('Error registering user');
	}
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