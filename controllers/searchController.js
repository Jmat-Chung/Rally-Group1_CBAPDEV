const db = require('../models/db.js');

const searchController = {

	getSearch: async function (request, response) {
		var currentUname = request.query.uname;

		if (!currentUname) {
			return response.redirect('/login');
		}

		try {
			const currentUser = await db.findOne('users', {uname: currentUname});
			if (!currentUser) {
				return response.redirect('/login');
			}
			let excludedUnames = [currentUname];
			const dynamicPlayers = await db.findMany('users', { uname: { $nin: excludedUnames } });

			const playersWithStatus = dynamicPlayers.map(player => {
				const playerObj = player.toObject ? player.toObject() : player;
				playerObj.isFriend = currentUser.friends && currentUser.friends.includes(player.uname);
				playerObj.isRequested = currentUser.requestSent && currentUser.requestSent.includes(player.uname);
				playerObj.hasReceivedRequest = currentUser.requestReceived && currentUser.requestReceived.includes(player.uname);
				return playerObj;
			});


			const incomingRequests = await db.findMany('users', { uname: { $in: currentUser.requestReceived || [] } });

			var details = {
				uname: currentUname,
				players: playersWithStatus,
				incomingRequests: incomingRequests
			};

			response.render('search', details);
		} catch (err) {
			console.error('Error loading search page:', err);
			response.redirect('/login');
		}
	},

	postConnect: async function (request, response) {
		var currentUname = request.query.uname;
		var targetUname = request.body.targetUname;
		try {
			await db.updateOne('users', { uname: currentUname}, { $addToSet: {requestSent: targetUname} });
			await db.updateOne('users', { uname: targetUname}, { $addToSet: {requestReceived: currentUname} });
			response.status(200).json({ success: true });
		} catch (err) {
			console.error('Error sending friend request:', err);
			response.status(500),json({ success: false, error: 'Internal server error' });
		}
	},

	postAcceptRequest: async function (request, response) {
		var currentUname = request.query.uname;
		var requesterUname = request.body.requesterUname;

		try {
			await db.updateOne('users', { uname: currentUname  }, { $pull: { requestReceived: requesterUname }, $addToSet: { friends: requesterUname } } );
			await db.updateOne('users', { uname: requesterUname  }, { $pull: { requestSent: currentUname }, $addToSet: { friends: currentUname } } );
			response.status(200).json({ success: true });
		} catch (err) {
			console.error('Error accepting friend request:', err);
			response.status(500),json({ success: false, error: 'Internal server error' });
		}
	}

};

module.exports = searchController;