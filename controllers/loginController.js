const bcrypt = require('bcrypt');
const db = require('../models/db.js');
const User = require('../models/userModel.js');
const { validationResult } = require('express-validator');

const saltRounds = 10;

const loginController = {

	/*
        getLogin
            - displays the login page
    */

	getLogin: function (request, response) {
		if(request.session && request.session.uname) {
			return response.redirect('/index');
		}
		response.render('login');
	},

	/*
        postLogin
            - checks inputted email and password
			- reads user from database
    */

	postLogin: async function (request, response) {

		// Check if there are validation errors
		var result = validationResult(request);

		if (!result.isEmpty()) {
			var errors = result.array();

			var details = {};

			for (var i = 0; i < errors.length; i++) {
				details[errors[i].path + 'Error'] = errors[i].msg;
			}

			return response.render('login', details);
		}

		var email = (request.body.email || '').trim();
		var pw = request.body.password;

		try {
			const user = await db.findOne('users', { email: email });

			if (!user || !user.pw) {
				return response.render('login.hbs', { error: 'Invalid email or password.' });
			}

			const isMatch = await bcrypt.compare(pw, user.pw);
			if (isMatch) {
				request.session.uname = user.uname;
				request.session.fName = user.fName || '';
				console.log('Login successful');

				return request.session.save(function (err){
					if(err){
						console.error('Session save error:', err);
						return response.render('login.hbs', {error: 'Something went wrong. Please try again.'});
					}
					return response.redirect('/index');
				});

			} else {
				return response.render('login.hbs', { error: 'Invalid email or password.' });
			}
		} catch (err) {
			console.error('Login error: ', err);
			return response.render('login.hbs', { error: 'Something went wrong. Please try again.' });
		}
	},

	/*
        getPassword
            - loads the change password page
    */

	getPassword: function (request, response) {
		response.render('password');
	},

	/*
        postPassword
            - checks and updates the password of the user
			- updates a user in the database
    */

	postPassword: async function (request, response) {
		var email = (request.body.email || '').trim();
		var pw = request.body.password;
		var cpw = request.body.cpassword;

		if (!email || !pw || !cpw) {
			return response.render('password.hbs', { error: 'Please fill in all fields.' });
		}

		if (pw !== cpw) {
			return response.render('password.hbs', { error: 'Passwords do not match.' });
		}

		try {
			const user = await db.findOne('users', { email: email });
			if (!user) {
				return response.render('password.hbs', { error: 'No account found with that email address.' });
			}

			const hashedPw = await bcrypt.hash(pw, saltRounds);

			await db.updateOne('users', { email: email }, {
				$set: { pw: hashedPw }
			});

			console.log('Password updated successfully for:', email);
			return response.render('login.hbs', { success: 'Password updated successfully! Please log in.' });
		} catch (err) {
			console.error('Password reset error:', err);
			return response.render('password.hbs', { error: 'Something went wrong. Please try again.' });
		}
	}
};

module.exports = loginController;