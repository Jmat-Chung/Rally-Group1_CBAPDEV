const dotenv = require('dotenv');
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const hbs = require('hbs');

const db = require('./models/db.js');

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

app.post('/login', async function(req, res) {
	var email = req.body.email;
	var pw = req.body.password; 

	console.log(email + ' ' + pw);

	try {
		const user = await db.findOne('users', {
			email: email,
			pw: pw
		});

		if(user) {
			console.log('Login successful');
			return res.redirect('/index');
		} else {
			alert('Invalid email or password');
		}

	} catch (err) {
		console.error('Login error: ', err);
		return res.redirect('/login');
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
app.post('/register', async function(req, res) {
	var email = req.body.email;
	var pw = req.body.password;
	var cpw = req.body.cpassword;
	var fname = req.body.fname;
	var lname = req.body.lname;
	var bday = req.body.birthday;
	var uname = req.body.username;

	//debug
	console.log('Account Info: ' + uname + ' ' + email + ' ' + pw + ' ' + cpw);
	console.log('Profile Info: ' + fname + ' ' +  lname + ' ' + bday);

	//insert to mongodbb
	try {
		await db.insertOne('users', {uname: uname, email: email, pw: pw, fname: fname, lname: lname, bday: bday});
		console.log('User inserted successfully');
		res.redirect('/login'); //redirect to login after register
		alert("Account Registered");
	} catch (err) {
		console.error('Error inserting user: ', err);
		res.status(500).send('Error registeing user');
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