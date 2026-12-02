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
			- updates the user object in the database using uname
    */

	postEditProfile: async function (request, response) {
		var currentUname = request.query.uname;
		const { fName, lName, newUname, rating, pfp, bio, location, playingLevel, playingStyle, favoriteShot } = request.body;

		if(!currentUname) {
			return response.redirect('login');
		}

		try{
			await db.updateOne('users', { uname: currentUname }, {
                $set: {
                    fName: fName,
                    lName: lName,
                    uname: newUname || currentUname,
                    rating: rating,
                    //pfp: pfp,
                    bio: bio,
                    location: location,
                    playingLevel: playingLevel,
                    playingStyle: playingStyle,
                    favoriteShot: favoriteShot
                }
            });

			const redirectUname = newUname || currentUname;
            response.redirect('/profile?uname=' + redirectUname);
		} catch (err) {
			console.error('Error updating profile:', err);
            response.redirect('/profile?uname=' + currentUname);
		}
	
	}

};

module.exports = editProfileController;