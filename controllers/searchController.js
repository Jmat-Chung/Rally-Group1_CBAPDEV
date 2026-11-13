const db = require('../models/db.js');

const searchController = {

	getSearch: async function (request, response) {
		var currentUname = request.query.uname;

		if (!currentUname) {
			return response.redirect('/login');
		}

		try {
			const currentUser = await db.findOne('users', {uname: currentUname});
			let excludedUnames = [currentUname];

			const dynamicPlayers = await db.findMany('users', { uname: { $nin: excludedUnames } });
			console.log('Players returned:', dynamicPlayers);
			var details = {
				uname: currentUname,
				players: dynamicPlayers
			};

			response.render('search', details);
		} catch (err) {
			console.error('Error loading search page:', err);
			response.redirect('/login');
		}
	}
};

module.exports = searchController;