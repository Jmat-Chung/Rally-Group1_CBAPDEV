const db = require('../models/db.js');
const User = require('../models/userModel.js');

const registerController = {

	/*
        getRegister
            - what it does in simple terms
			- what it does to the database
    */

	getRegister: function (request, response) {
		response.render('register');
	},

	/*
        postRegister
            - what it does in simple terms
			- what it does to the database
    */

	postRegister: async function (request, response) {
		var email = request.body.email.trim();
		var pw = request.body.password;
		var cpw = request.body.cpassword;
		var fname = request.body.fname.trim();
		var lname = request.body.lname.trim();
		var bday = request.body.birthday;
		var uname = request.body.username.trim();
		var accountType = request.body.accountType || 'player';

		// Check if password and confirm password match
		if (pw !== cpw) {
			return response.render('register.hbs', { error: 'Passwords do not match.' });
		}

		try {
			// Check if email already exists
			const existingEmail = await db.findOne('users', { email: email });
			if (existingEmail) {
				return response.render('register.hbs', { error: 'Email is already registered.' });
			}

			// Check if username already exists
			const existingUsername = await db.findOne('users', { uname: uname });
			if (existingUsername) {
				return response.render('register.hbs', { error: 'Username is already taken.' });
			}

			// Insert new user into MongoDB
			await db.insertOne('users', {
				uname: uname,
				email: email,
				pw: pw,
				fName: fname,
				lName: lname,
				bday: bday,
				accountType: 'player'
			});

			console.log('User inserted successfully');
			return response.redirect('/login');
		} catch (err) {
			console.error('Error inserting user: ', err);
			return response.status(500).send('Error registering user');
		}
	}
};

module.exports = registerController;