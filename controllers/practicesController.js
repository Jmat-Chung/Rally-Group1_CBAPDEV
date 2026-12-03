const db = require('../models/db.js');
const { ObjectId } = require('mongodb');

const practicesController = {
    /*
        createPractice
            - what it does in simple terms
            - what it does to the database
    */

    createPractice: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { drill, duration, accuracy, date } = request.body;

        if (!uname) {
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
        deletePractice
            - what it does in simple terms
            - what it does to the database
    */

    deletePractice: async function (request, response) {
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

module.exports = practicesController;