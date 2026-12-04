const db = require('../models/db.js');
const Convo = require('../models/convoModel.js');
const Court = require('../models/courtModel.js');
const Message = require('../models/messageModel.js');
const postController = require('./postController.js');
const User = require('../models/userModel.js');

const searchController = {

	/*
        getSearch
            - what it does in simple terms
			- what it does to the database
    */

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

			const dynamicPlayers = await db.findMany('users', {
				uname: { $nin: excludedUnames },
				$or: [
					{ accountType: 'player' },
					{ accountType: { $exists: false } }
				]
			});

			const dynamicCoaches = await db.findMany('users', {
				uname: { $nin: excludedUnames },
				accountType: 'coach'
			});

			const playersWithStatus = dynamicPlayers.map(player => {
				const playerObj = player.toObject ? player.toObject() : player;
				playerObj.fName = player.fName;
				playerObj.lName = player.lName;
				playerObj.isFriend = currentUser.friends && currentUser.friends.includes(player.uname);
				playerObj.isRequested = currentUser.requestSent && currentUser.requestSent.includes(player.uname);
				playerObj.hasReceivedRequest = currentUser.requestReceived && currentUser.requestReceived.includes(player.uname);
				return playerObj;
			});

			const coachesWithStatus = dynamicCoaches.map(coach => {
				const coachObj = coach.toObject ? coach.toObject() : coach;
				coachObj.fName = coach.fName;
				coachObj.lName = coach.lName;
				coachObj.isFriend = currentUser.friends && currentUser.friends.includes(coach.uname);
				coachObj.isRequested = currentUser.requestSent && currentUser.requestSent.includes(coach.uname);
				coachObj.hasReceivedRequest = currentUser.requestReceived && currentUser.requestReceived.includes(coach.uname);
				return coachObj;
			});


			const incomingRequests = await db.findMany('users', { uname: { $in: currentUser.requestReceived || [] } });

			const dynamicCommunities = await db.findMany('communities', {});

			const communities = dynamicCommunities.map(community => {
				community.memberCount = community.members ? community.members.length : 0;

				community.isMember = community.members
					? community.members.some(member => member.uname === currentUname)
					: false;

				community.isAdmin = community.admin === currentUname;

				community.hasRequested = (community.joinRequests || [])
				.some(r => r.uname === currentUname);

				return community;
			});

			const courts = await Court.find({}).lean();

			var details = {
				uname: currentUname,
				fName: currentUser.fName,
				lName: currentUser.lName,
				players: playersWithStatus,
				coaches: coachesWithStatus,
				incomingRequests: incomingRequests,
				communities: communities,
				courts: courts
			};

			response.render('search', details);
		} catch (err) {
			console.error('Error loading search page:', err);
			response.redirect('/login');
		}
	},

	/*
        postConnect
            - what it does in simple terms
			- what it does to the database
    */

	postConnect: async function (request, response) {
		// when someone follows someone
		var currentUname = request.query.uname;
		var targetUname = request.body.targetUname;
		try {
			await db.updateOne('users', { uname: currentUname}, { $addToSet: {requestSent: targetUname} });
			await db.updateOne('users', { uname: targetUname}, { $addToSet: {requestReceived: currentUname} });

			// i just made it so that when person 1 follows person 2, they already have a convo
			let convo = await Convo.findOne({ users: { $all: [currentUname, targetUname] } });
			let convoID;
			if (!convo) {
				convoID = 'convo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
				convo = new Convo({ convoID: convoID, users: [currentUname, targetUname], messages: [] });
				await convo.save();
			} else {
				convoID = convo.convoID;
			}

			const currentUser = await db.findOne('users', { uname: currentUname });
			const targetUser = await db.findOne('users', { uname: targetUname });

			const msgID = 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
			const followMsg = new Message({
				messageID: msgID,
				convoID: convoID,
				senderID: currentUname,
				// default message when Person 1 follows Person 2 is "Person 1 followed Person 2!"
				messageContent: `${currentUser.fName} ${currentUser.lName} followed ${targetUser.fName} ${targetUser.lName}!`,
				messageTime: new Date(),
				isSystem: true
			});

			await followMsg.save();
			convo.messages.push(msgID);
			await convo.save();

			response.status(200).json({ success: true });
		} catch (err) {
			console.error('Error sending friend request:', err);
			response.status(500).json({ success: false, error: 'Internal server error' });
		}
	},

	/*
        postAcceptRequest
            - what it does in simple terms
			- what it does to the database
    */

	postAcceptRequest: async function (request, response) {
		var currentUname = request.query.uname;
		var requesterUname = request.body.requesterUname;

		try {
			const acceptedUser = await User.findOneAndUpdate({ uname: currentUname, requestReceived: requesterUname }, { $pull: { requestReceived: requesterUname }, $addToSet: { friends: requesterUname } }, { new: true });

			if (!acceptedUser) {
				return response.status(200).json({ success: true });
			}

			await db.updateOne('users', { uname: requesterUname  }, { $pull: { requestSent: currentUname }, $addToSet: { friends: currentUname } } );

			let convo = await Convo.findOne({ users: { $all: [currentUname, requesterUname] } });
			if (convo) {
				const currentUser = await db.findOne('users', { uname: currentUname });
				const requesterUser = await db.findOne('users', { uname: requesterUname });
				const msgID = 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
				const mutualMsg = new Message({
					messageID: msgID,
					convoID: convo.convoID,
					senderID: currentUname,
					// eto naman when Person 2 follow back kay Person 1 "Person 2 followed 
					messageContent: `${currentUser.fName} ${currentUser.lName} followed ${requesterUser.fName} ${requesterUser.lName} back!`,
					messageTime: new Date(),
					isSystem: true
				});
				await mutualMsg.save();
				convo.messages.push(msgID);
				await convo.save();
			}

			response.status(200).json({ success: true });
		} catch (err) {
			console.error('Error accepting friend request:', err);
			response.status(500).json({ success: false, error: 'Internal server error' });
		}
	},

	/*
        getViewProfile
            - what it does in simple terms
			- what it does to the database
    */

	getViewProfile: async function (request, response) {
		var currentUname = request.query.current;
		var targetUname = request.query.uname;

		if (!targetUname || !currentUname) {
			return response.redirect('/login');
		}

		if (targetUname === currentUname) {
			return response.redirect('/profile?uname=' + encodeURIComponent(currentUname));
		}

		try {
			const currentUser = await db.findOne('users', { uname: currentUname });
			const targetUser = await db.findOne('users', { uname: targetUname });

			if (!targetUser || !currentUser) {
				return response.redirect('/index');
			}

			const normalizePath = (p, fallback) => {
				if (!p) return fallback;
				if (p.startsWith('/') || p.startsWith('data:') || p.startsWith('http')) return p;
				return '/' + p;
			};

			const targetProfile = targetUser.toObject ? targetUser.toObject() : { ...targetUser };
			targetProfile.fName = targetUser.fName || '';
			targetProfile.lName = targetUser.lName || '';
			targetProfile.pfp = normalizePath(targetUser.pfp, '/img/pfps/jmat.jpg');
			targetProfile.coverPhoto = normalizePath(targetUser.coverPhoto, '/img/cover.jpg');

			const friendsCount = targetUser.friends ? targetUser.friends.length : 0;
			const requestReceivedCount = targetUser.requestReceived ? targetUser.requestReceived.length : 0;
			const requestSentCount = targetUser.requestSent ? targetUser.requestSent.length : 0;

			const rawTargetPosts = await db.findMany(
				'posts',
				{
					uname: targetUname,
					isDraft: { $ne: true },
					isDeleted: { $ne: true },
					$or: [
						{ community: { $exists: false } },
						{ community: null },
						{ community: "" }
					]
				},
				{ postTime: -1 }
			) || [];

			const targetPosts = await postController.enrichPostsWithInteractions(rawTargetPosts, currentUname);

			const matches = await db.findMany(
				'matches',
				{ uname: targetUname },
				{ date: -1, _id: -1 }
			) || [];

			const practices = await db.findMany(
				'practices',
				{ uname: targetUname },
				{ date: -1 }
			) || [];

			const latestMatch = matches.length > 0
				? {
					...matches[0],
					formattedDate: matches[0].date
						? new Date(matches[0].date).toLocaleDateString('en-US', {
							month: 'short',
							day: 'numeric',
							year: 'numeric'
						})
						: ''
				}
				: null;

			targetProfile.postCount = targetPosts.length;
			targetProfile.followerCount = friendsCount + requestReceivedCount;
			targetProfile.followingCount = friendsCount + requestSentCount;
			targetProfile.posts = targetPosts;

			targetProfile.matches = matches;
			targetProfile.practices = practices;
			targetProfile.matchCount = matches.length;
			targetProfile.matchWin = matches.filter(m => m.result === 'Win').length;
			targetProfile.matchLose = matches.filter(m => m.result === 'Loss').length;
			targetProfile.latestMatch = latestMatch;

			targetProfile.isFriend = currentUser.friends && currentUser.friends.includes(targetUser.uname);
			targetProfile.isRequested = currentUser.requestSent && currentUser.requestSent.includes(targetUser.uname);
			targetProfile.hasReceivedRequest = currentUser.requestReceived && currentUser.requestReceived.includes(targetUser.uname);

			targetProfile.currentUser = {
				uname: currentUser.uname,
				fName: currentUser.fName || '',
				lName: currentUser.lName || '',
				pfp: normalizePath(currentUser.pfp, '/img/pfps/jmat.jpg')
			};

			response.render('viewProfile', targetProfile);

		} catch (err) {
			console.error('Error viewing profile:', err);
			response.redirect('/index');
		}
	}

};

module.exports = searchController;