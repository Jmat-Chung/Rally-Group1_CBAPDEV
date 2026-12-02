const db = require('../models/db.js');

const indexController = {

	/*
        getIndex
            - what it does in simple terms
			- what it does to the database
    */

	getIndex: function (request, response) {
		if(request.session && request.session.uname) {
			return response.redirect('index');
		}
		response.render('/index', {flag: false})
	}
};

module.exports = indexController;