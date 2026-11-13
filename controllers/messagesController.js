const db = require('../models/db.js');

const messagesController = {

	getMessages: function (request, response) {
		response.render('messages');
	}
};

module.exports = messagesController;