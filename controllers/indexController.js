const db = require('../models/db.js');

const indexController = {

	getIndex: function (request, response) {
		response.render('index');
	}
};

module.exports = indexController;