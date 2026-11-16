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
                bio: user.bio
            });

        } catch (error) {
            console.error("Database error in getProfile:", error);
            response.status(500).send("Internal Server Error");
        }
    }
};

module.exports = profileController;