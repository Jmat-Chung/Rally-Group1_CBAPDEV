const db = require('../models/db.js');
const User = require('../models/userModel.js');

const successController = {

	getIndex: async function (request, response) {
		var details = {
			fname: request.query.fname,
			lname: request.query.lname,
			uname: request.query.uname
		}
		response.render('index', details);
	}

};

module.exports = successController;