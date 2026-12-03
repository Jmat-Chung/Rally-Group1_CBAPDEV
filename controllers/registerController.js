const bcrypt = require('bcrypt');
const db = require('../models/db.js');
const User = require('../models/userModel.js');
const { validationResult } = require('express-validator');

const saltRounds = 10;

const registerController = {

	/*
        getRegister
            - what it does in simple terms
			- what it does to the database
    */

	getRegister: function (request, response) {
		if(request.session && request.session.uname) {
			return response.redirect('/index');
		}
		response.render('register');
	},

	/*
        postRegister
            - what it does in simple terms
			- what it does to the database
    */

	postRegister: async function (request, response) {

		// Check if there are validation errors
		var result = validationResult(request);

		if (!result.isEmpty()) {
			var errors = result.array();

			var details = {};

			for (var i = 0; i < errors.length; i++) {
				details[errors[i].path + 'Error'] = errors[i].msg;
			}

			return response.render('register', details);
		}

		var email = request.body.email.trim().toLowerCase();
		var pw = request.body.password;
		var cpw = request.body.cpassword;
		var fName = request.body.fName.trim();
		var lName = request.body.lName.trim();
		var bday = request.body.birthday;
		var uname = request.body.username.trim().toLowerCase();
		var accountType = request.body.accountType || 'player';

		// Check if password and confirm password match
		/*if (pw !== cpw) {
			return response.render('register.hbs', { error: 'Passwords do not match.' });
		}*/

		try {
			// Check if email already exists
			const existingEmail = await db.findOne('users', { email: email });
			if (existingEmail) {
				return response.render('register', { emailError: 'Email is already registered.' });
			}

			// Check if username already exists
			const existingUsername = await db.findOne('users', { uname: uname });
			if (existingUsername) {
				return response.render('register', { usernameError: 'Username is already taken.' });
			}

			const hashedPw = await bcrypt.hash(pw, saltRounds);

			// Insert new user into MongoDB
			await db.insertOne('users', {
				uname: uname,
				email: email,
				pw: hashedPw,
				fName: fName,
				lName: lName,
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