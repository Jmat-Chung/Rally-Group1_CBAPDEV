const db = require('../models/db.js');
const { ObjectId } = require('mongodb');

const matchesController = {

    /*
        createMatch
            - what it does in simple terms
            - what it does to the database
    */

    createMatch: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { opponent, score, result, date } = request.body;

        if (!uname) {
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
        deleteMatch
            - what it does in simple terms
            - what it does to the database
    */

    deleteMatch: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { id } = request.body;

        if (!uname) {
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
    }

};

module.exports = matchesController;