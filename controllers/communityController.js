const db = require('../models/db.js');

const communityController = {

	getCommunity: function (request, response) {
		response.render('community');
	}
};

module.exports = communityController;