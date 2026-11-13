const db = require('../models/db.js');

const lessonsController = {

	getLessons: function (request, response) {
		response.render('lessons');
	}
};

module.exports = lessonsController;