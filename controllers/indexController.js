const db = require('../models/db.js');

const indexController = {

	/*
        getIndex
            - what it does in simple terms
			- what it does to the database
    */

	getIndex: function (request, response) {
		response.render('index');
	}
};

module.exports = indexController;