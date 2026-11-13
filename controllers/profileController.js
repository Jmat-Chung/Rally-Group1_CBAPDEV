const db = require('../models/db.js');

const profileController = {

	getProfile: function (request, response) {
		response.render('profile');
	}
};

module.exports = profileController;