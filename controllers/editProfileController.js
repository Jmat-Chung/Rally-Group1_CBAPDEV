const db = require('../models/db.js');
const Post = require('../models/postModel.js');
const { validationResult } = require('express-validator');

const editProfileController = {

	/*
        getEditProfile
            - loads editProfile
            - allows the user to edit their profile information
    */

	getEditProfile: async function (request, response) {
		var currentUname = request.session && request.session.uname;

		if (!currentUname) {
			return response.redirect('/login');
		}

		try {
			const user = await db.findOne('users', { uname: currentUname });
			if (!user) {
				return response.redirect('/login');
			}
			response.render('editProfile', {
				uname: user.uname,
				fName: user.fName,
				lName: user.lName,
				rating: user.rating || '',
				pfp: user.pfp || 'img/pfps/jmat.jpg',
				bio: user.bio || '',
				location: user.location || '',
				isBeginner: user.playingLevel === 'Beginner',
				isIntermediate: user.playingLevel === 'Intermediate',
				isAdvanced: user.playingLevel === 'Advanced',
				playingStyle: user.playingStyle || '',
				favoriteShot: user.favoriteShot || ''
			});
		} catch (err) {
			console.error('Error loading edit profile page:', err);
			response.redirect('/profile');
		}
	},

	/*
        postEditProfile
            - applies the changes done by the user in their profile
            - cascades username changes across related collections in the database
    */

	postEditProfile: async function (request, response) {
		var currentUname = request.session && request.session.uname;
		const { fName, lName, newUname, rating, bio, location, playingLevel, playingStyle, favoriteShot } = request.body;

		if (!currentUname) {
			return response.redirect('/login');
		}

		try {

			const result = validationResult(request);

			if (!result.isEmpty()) {
				const user = await db.findOne('users', { uname: currentUname });

				if (!user) {
					return response.redirect('/login');
				}

				return response.status(400).render('editProfile', {
					uname: newUname,
					fName: fName,
					lName: lName,
					rating: rating,
					pfp: user.pfp || 'img/pfps/defaultpfp.jpg',
					bio: bio,
					location: location,
					isBeginner: playingLevel === 'Beginner',
					isIntermediate: playingLevel === 'Intermediate',
					isAdvanced: playingLevel === 'Advanced',
					playingStyle: playingStyle,
					favoriteShot: favoriteShot,
					errors: result.array()
				});
			}

			const updatedUname = (newUname && newUname.trim()) || currentUname;
			const isUnameChanged = updatedUname !== currentUname;

			// check if new uname is taken 
			if (isUnameChanged) {
				const existingUser = await db.findOne('users', { uname: updatedUname });
				if (existingUser) {
					const user = await db.findOne('users', { uname: currentUname });
					return response.render('editProfile', {
						uname: user.uname,
						fName: fName || user.fName,
						lName: lName || user.lName,
						rating: rating || '',
						pfp: user.pfp || 'img/pfps/defaultpfp.jpg',
						bio: bio || '',
						location: location || '',
						isBeginner: playingLevel === 'Beginner',
						isIntermediate: playingLevel === 'Intermediate',
						isAdvanced: playingLevel === 'Advanced',
						playingStyle: playingStyle || '',
						favoriteShot: favoriteShot || '',
						error: 'That username is already taken.'
					});
				}
			}

			// update stuff
			await db.updateOne('users', { uname: currentUname }, {
				$set: {
					fName: fName,
					lName: lName,
					uname: updatedUname,
					rating: rating,
					bio: bio,
					location: location,
					playingLevel: playingLevel,
					playingStyle: playingStyle,
					favoriteShot: favoriteShot
				}
			});

			// uname is changed so update all instances
			if (isUnameChanged) {
				await Promise.all([
					db.updateMany('posts', { uname: currentUname }, { $set: { uname: updatedUname } }),
					db.updateMany('posts', { 'sharedFrom.originalAuthor': currentUname }, { $set: { 'sharedFrom.originalAuthor': updatedUname } }),
					Post.updateMany(
						{ likes: currentUname },
						{ $set: { 'likes.$[elem]': updatedUname } },
						{ arrayFilters: [{ elem: currentUname }] }
					),

					db.updateMany('comments', { uname: currentUname }, { $set: { uname: updatedUname } }),
					db.updateMany('comments', { replyTo: currentUname }, { $set: { replyTo: updatedUname } }),

					db.updateMany('matches', { uname: currentUname }, { $set: { uname: updatedUname } }),
					db.updateMany('practices', { uname: currentUname }, { $set: { uname: updatedUname } }),

					db.updateMany('messages', { senderID: currentUname }, { $set: { senderID: updatedUname } }),
					db.updateMany('convos', { users: currentUname }, { $set: { 'users.$': updatedUname } }),

					db.updateMany('communities', { admin: currentUname }, { $set: { admin: updatedUname } }),
					db.updateMany('communities', { 'members.uname': currentUname }, { $set: { 'members.$.uname': updatedUname } }),
					db.updateMany('communities', { pendingMembers: currentUname }, { $set: { 'pendingMembers.$': updatedUname } }),

					db.updateMany('users', { friends: currentUname }, { $set: { 'friends.$': updatedUname } }),
					db.updateMany('users', { requestSent: currentUname }, { $set: { 'requestSent.$': updatedUname } }),
					db.updateMany('users', { requestReceived: currentUname }, { $set: { 'requestReceived.$': updatedUname } })
				]);
			}

			// the session uses uname so also update session
			request.session.uname = updatedUname;
			request.session.save(function (err) {
				if (err) {
					console.error('Session save error after username change:', err);
				}
				return response.redirect('/profile');
			});

		} catch (err) {
			console.error('Error updating profile:', err);
			response.redirect('/profile');
		}
	}

};

module.exports = editProfileController;