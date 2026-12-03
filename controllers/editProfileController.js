const db = require('../models/db.js');

const editProfileController = {

	/*
        getEditProfile
            - loads editProfile
			- allows the user to edit their profile information
    */

	getEditProfile: async function (request, response) {
		var currentUname = request.query.uname;

		if(!currentUname) {
			return response.redirect('login');
		}

		try{
			const user = await db.findOne('users', { uname: currentUname });
			if(!user){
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
            response.redirect('/profile?uname=' + currentUname);
		}
	},

	/*
        postEditProfile
            - applies the changes done by the user in their profile
			- checks uniqueness of newUname and cascades uname updates across collections
    */

	postEditProfile: async function (request, response) {
		var currentUname = request.query.uname;
		const { fName, lName, newUname, rating, pfp, bio, location, playingLevel, playingStyle, favoriteShot } = request.body;

		if(!currentUname) {
			return response.redirect('login');
		}

		const trimmedNewUname = typeof newUname === 'string' ? newUname.trim() : '';
		const isChangingUname = Boolean(trimmedNewUname && trimmedNewUname !== currentUname);

		try{
			if (isChangingUname) {
				const existingUser = await db.findOne('users', { uname: trimmedNewUname });

				if (existingUser && existingUser.uname !== currentUname) {
					const user = await db.findOne('users', { uname: currentUname });
					return response.status(400).render('editProfile', {
						uname: user ? user.uname : currentUname,
						fName: fName !== undefined ? fName : (user ? user.fName : ''),
						lName: lName !== undefined ? lName : (user ? user.lName : ''),
						rating: rating !== undefined ? rating : (user ? user.rating || '' : ''),
						pfp: (user && user.pfp) || 'img/pfps/jmat.jpg',
						bio: bio !== undefined ? bio : (user ? user.bio || '' : ''),
						location: location !== undefined ? location : (user ? user.location || '' : ''),
						isBeginner: (playingLevel || (user && user.playingLevel)) === 'Beginner',
						isIntermediate: (playingLevel || (user && user.playingLevel)) === 'Intermediate',
						isAdvanced: (playingLevel || (user && user.playingLevel)) === 'Advanced',
						playingStyle: playingStyle !== undefined ? playingStyle : (user ? user.playingStyle || '' : ''),
						favoriteShot: favoriteShot !== undefined ? favoriteShot : (user ? user.favoriteShot || '' : ''),
						errorMessage: 'That username is already taken. Please choose another one.'
					});
				}
			}

			const targetUname = isChangingUname ? trimmedNewUname : currentUname;

			await db.updateOne('users', { uname: currentUname }, {
                $set: {
                    fName: fName,
                    lName: lName,
                    uname: targetUname,
                    rating: rating,
                    //pfp: pfp,
                    bio: bio,
                    location: location,
                    playingLevel: playingLevel,
                    playingStyle: playingStyle,
                    favoriteShot: favoriteShot
                }
            });

			if (isChangingUname) {
				await Promise.all([
					db.updateMany('matches', { uname: currentUname }, { $set: { uname: targetUname } }),
					db.updateMany('practices', { uname: currentUname }, { $set: { uname: targetUname } }),
					db.updateMany('posts', { uname: currentUname }, { $set: { uname: targetUname } }),
					db.updateMany('comments', { uname: currentUname }, { $set: { uname: targetUname } }),
					db.updateMany('messages', { senderID: currentUname }, { $set: { senderID: targetUname } }),
					db.updateMany('convos', { users: currentUname }, { $set: { 'users.$': targetUname } }),
					db.updateMany('communities', { admin: currentUname }, { $set: { admin: targetUname } }),
					db.updateMany('communities', { 'members.uname': currentUname }, { $set: { 'members.$.uname': targetUname } }),
					db.updateMany('users', { friends: currentUname }, { $set: { 'friends.$': targetUname } }),
					db.updateMany('users', { requestSent: currentUname }, { $set: { 'requestSent.$': targetUname } }),
					db.updateMany('users', { requestReceived: currentUname }, { $set: { 'requestReceived.$': targetUname } })
				]);

				if (request.session) {
					if (request.session.uname === currentUname) request.session.uname = targetUname;
					if (request.session.user && request.session.user.uname === currentUname) {
						request.session.user.uname = targetUname;
					}
				}
			}

            response.redirect('/profile?uname=' + encodeURIComponent(targetUname));
		} catch (err) {
			console.error('Error updating profile:', err);
            response.redirect('/profile?uname=' + encodeURIComponent(currentUname));
		}
	
	}

};

module.exports = editProfileController;