const db = require('../models/db.js');
const User = require('../models/userModel.js');

const loginController = {
	
	getLogin: function (request, response) {
		response.render('login');
	},

	postLogin: async function (request, response) {
		var email = request.body.email.trim();
		var pw = request.body.password;

		try {
			const user = await db.findOne('users', {
				email: email,
				pw: pw
			});

			if (user) {
				console.log('Login successful');
				return response.redirect('/success?fname=' + user.fname + '&lname=' + user.lname + '&uname=' + user.uname);
			} else {
				return response.render('login.hbs', { error: 'Invalid email or password.' });
			}
		} catch (err) {
			console.error('Login error: ', err);
			return response.render('login.hbs', { error: 'Something went wrong. Please try again.' });
		}
	}
};

module.exports = loginController;