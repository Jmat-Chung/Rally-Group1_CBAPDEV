const db = require('../models/db.js');

const settingsController = {

	getSettings: function (request, response) {
		response.render('settings');
	}
};

module.exports = settingsController;