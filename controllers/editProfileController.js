const db = require('../models/db.js');

const editProfileController = {

	/*
        getEditProfile
            - loads editProfile
			- allows the user to edit their profile information
    */

	getEditProfile: async function (request, response) {
		var currentUname = request.session && request.session.uname;

		if(!currentUname) {
			return response.redirect('/login');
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
            response.redirect('/profile');
		}
	},

	/*
        postEditProfile
            - applies the changes done by the user in their profile
			- updates the user object in the database using uname
    */

	postEditProfile: async function (request, response) {
		var currentUname = request.session && request.session.uname;
		const { fName, lName, newUname, rating, pfp, bio, location, playingLevel, playingStyle, favoriteShot } = request.body;

		if(!currentUname) {
			return response.redirect('/login');
		}

		try{
			const updatedUname = (newUname && newUname.trim()) || currentUname;
			await db.updateOne('users', { uname: currentUname }, {
                $set: {
                    fName: fName,
                    lName: lName,
                    uname: updatedUname,
                    rating: rating,
                    //pfp: pfp,
                    bio: bio,
                    location: location,
                    playingLevel: playingLevel,
                    playingStyle: playingStyle,
                    favoriteShot: favoriteShot
                }
            });

			request.session.uname = updatedUname;

            response.redirect('/profile');
		} catch (err) {
			console.error('Error updating profile:', err);
            response.redirect('/profile');
		}
	
	}

};

module.exports = editProfileController;