const db = require('../models/db.js');

const profileController = {

    getProfile: async function (request, response) {
        const username = request.query.uname;

        if (!username) {
            return response.redirect('/login');
        }

        try {
            const user = await db.findOne('users', { uname: username });

            if (!user) {
                return response.redirect('/login');
            }

            response.render('profile', {
                fname: user.fName || user.fname,
                lname: user.lName || user.lname,
                uname: user.uname,
                email: user.email,
                bday: user.bday,
                rating: user.rating,
                location: user.location,
                bio: user.bio,
                pfp: user.pfp || '/img/pfps/jmat.jpg'
            });

        } catch (error) {
            console.error("Database error in getProfile:", error);
            response.status(500).send("Internal Server Error");
        }
    },

    updatePfp: async function (request, response) {
        const { uname, pfp } = request.body;

        if (!uname || !pfp) {
            return response.status(400).json({ success: false, message: 'Missing username or image.' });
        }

        try {
            await db.updateOne('users', { uname: uname }, { $set: { pfp: pfp } });
            return response.status(200).json({ success: true, pfp: pfp });
        } catch (error) {
            console.error("Error updating profile picture:", error);
            return response.status(500).json({ success: false, message: 'Failed to update profile picture.' });
        }
    }
};

module.exports = profileController;