const db = require('../models/db.js');
const { ObjectId } = require('mongodb');

const statisticsController = {

    /*
        getStatistics
            - what it does in simple terms
			- what it does to the database
    */

    getStatistics: async function (request, response) {
        const username = request.session && request.session.uname;

        if (!username) {
            return response.redirect('/login');
        }

        try {
            const user = await db.findOne('users', { uname: username });

            if (!user) {
                return response.redirect('/login');
            }

            const matches = await db.findMany(
                'matches',
                { uname: username },
                { date: -1 }
            );

            const practices = await db.findMany(
                'practices',
                { uname: username },
                { date: -1 }
            );

            response.render('statistics', {
                fName: user.fName,
                lName: user.lName,
                uname: user.uname,
                pfp: user.pfp || '/img/pfps/jmat.jpg',

                rating: user.rating || 0,

                matchCount: matches.length,
                matchWin: matches.filter(match => match.result === 'Win').length,
                matchLose: matches.filter(match => match.result === 'Loss').length,

                matches: matches,
                practices: practices
            });

        } catch (error) {
            console.error('Error loading statistics:', error);
            response.status(500).send('Internal Server Error');
        }
    },

    

};

module.exports = statisticsController;
