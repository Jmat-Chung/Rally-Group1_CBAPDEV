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

    /*
        createMatch
            - what it does in simple terms
			- what it does to the database
    */

    createMatch: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { opponent, score, result, date } = request.body;

        if(!uname) {
            return response.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        if (!opponent || !score || !result || !date) {
            return response.status(400).json({
                success: false,
                message: 'Please complete all match fields.'
            });
        }

        if (!['Win', 'Loss'].includes(result)) {
            return response.status(400).json({
                success: false,
                message: 'Invalid match result.'
            });
        }

        try {
            const match = {
                uname: uname,
                opponent: opponent,
                score: score,
                result: result,
                date: new Date(date)
            };

            const inserted = await db.insertOne('matches', match);

            response.json({
                success: true,
                message: 'Match recorded successfully.',
                id: inserted.insertedId
            });

        } catch (error) {
            console.error('Error creating match:', error);
            response.status(500).json({
                success: false,
                message: 'Failed to save match.'
            });
        }
    },

    /*
        createPractice
            - what it does in simple terms
			- what it does to the database
    */

    createPractice: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { drill, duration, accuracy, date } = request.body;

        if(!uname) {
            return response.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        if (!drill || !duration || accuracy === undefined || !date) {
            return response.status(400).json({
                success: false,
                message: 'Please complete all practice fields.'
            });
        }

        if (Number(duration) <= 0 || Number(accuracy) < 0 || Number(accuracy) > 100) {
            return response.status(400).json({
                success: false,
                message: 'Invalid duration or accuracy.'
            });
        }

        try {
            const practice = {
                uname: uname,
                drill: drill,
                duration: Number(duration),
                accuracy: Number(accuracy),
                date: new Date(date)
            };

            const inserted = await db.insertOne('practices', practice);

            response.json({
                success: true,
                message: 'Practice recorded successfully.',
                id: inserted.insertedId
            });

        } catch (error) {
            console.error('Error creating practice:', error);
            response.status(500).json({
                success: false,
                message: 'Failed to save practice.'
            });
        }
    },

    /*
        deleteMatch
            - what it does in simple terms
			- what it does to the database
    */

    deleteMatch: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { id } = request.body;

        if(!uname) {
            return response.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        if (!id || !ObjectId.isValid(id)) {
            return response.status(400).json({
                success: false,
                message: 'Invalid match ID or username.'
            });
        }

        try {
            const result = await db.deleteOne('matches', {
                _id: new ObjectId(id),
                uname: uname
            });

            if (result.deletedCount === 0) {
                return response.status(404).json({
                    success: false,
                    message: 'Match record not found.'
                });
            }

            response.json({
                success: true,
                message: 'Match deleted successfully.'
            });

        } catch (error) {
            console.error('Error deleting match:', error);
            response.status(500).json({
                success: false,
                message: 'Failed to delete match.'
            });
        }
    },

    /*
        deletePractice
            - what it does in simple terms
			- what it does to the database
    */

    deletePractice: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { id } = request.body;

        if(!uname) {
            return response.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        if (!id || !ObjectId.isValid(id)) {
            return response.status(400).json({
                success: false,
                message: 'Invalid practice ID or username.'
            });
        }

        try {
            const result = await db.deleteOne('practices', {
                _id: new ObjectId(id),
                uname: uname
            });

            if (result.deletedCount === 0) {
                return response.status(404).json({
                    success: false,
                    message: 'Practice record not found.'
                });
            }

            response.json({
                success: true,
                message: 'Practice deleted successfully.'
            });

        } catch (error) {
            console.error('Error deleting practice:', error);
            response.status(500).json({
                success: false,
                message: 'Failed to delete practice.'
            });
        }
    }

};

module.exports = statisticsController;
