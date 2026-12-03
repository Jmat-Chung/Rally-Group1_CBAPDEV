const Match = require('../models/matchesModel');

const matchesController = {
    createMatch: async function (request, response) {
        const { uname, opponent, score, result, date } = request.body;

        if (!uname || !opponent || !score || !result || !date) {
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
            const inserted = await Match.create({
                uname: uname,
                opponent: opponent,
                score: score,
                result: result,
                date: new Date(date)
            });

            return response.json({
                success: true,
                message: 'Match recorded successfully.',
                id: inserted._id
            });
        } catch (error) {
            console.error('Error creating match:', error);
            return response.status(500).json({
                success: false,
                message: 'Failed to save match.'
            });
        }
    },

    deleteMatch: async function (request, response) {
        const { id, uname } = request.body;

        if (!id || !uname) {
            return response.status(400).json({
                success: false,
                message: 'Invalid match ID or username.'
            });
        }

        try {
            const deleted = await Match.findOneAndDelete({
                _id: id,
                uname: uname
            });

            if (!deleted) {
                return response.status(404).json({
                    success: false,
                    message: 'Match record not found.'
                });
            }

            return response.json({
                success: true,
                message: 'Match deleted successfully.'
            });
        } catch (error) {
            if (error.name === 'CastError') {
                return response.status(400).json({
                    success: false,
                    message: 'Invalid match ID format.'
                });
            }
            console.error('Error deleting match:', error);
            return response.status(500).json({
                success: false,
                message: 'Failed to delete match.'
            });
        }
    }
};

module.exports = matchesController;