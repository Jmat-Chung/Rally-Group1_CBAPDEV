const Practice = require('../models/practicesModel');

const practicesController = {
    createPractice: async function (request, response) {
        const { uname, drill, duration, accuracy, date } = request.body;

        if (!uname || !drill || !duration || accuracy === undefined || !date) {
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
            const inserted = await Practice.create({
                uname: uname,
                drill: drill,
                duration: Number(duration),
                accuracy: Number(accuracy),
                date: new Date(date)
            });

            return response.json({
                success: true,
                message: 'Practice recorded successfully.',
                id: inserted._id
            });
        } catch (error) {
            console.error('Error creating practice:', error);
            return response.status(500).json({
                success: false,
                message: 'Failed to save practice.'
            });
        }
    },

    deletePractice: async function (request, response) {
        const { id, uname } = request.body;

        if (!id || !uname) {
            return response.status(400).json({
                success: false,
                message: 'Invalid practice ID or username.'
            });
        }

        try {
            const deleted = await Practice.findOneAndDelete({
                _id: id,
                uname: uname
            });

            if (!deleted) {
                return response.status(404).json({
                    success: false,
                    message: 'Practice record not found.'
                });
            }

            return response.json({
                success: true,
                message: 'Practice deleted successfully.'
            });
        } catch (error) {
            if (error.name === 'CastError') {
                return response.status(400).json({
                    success: false,
                    message: 'Invalid practice ID format.'
                });
            }
            console.error('Error deleting practice:', error);
            return response.status(500).json({
                success: false,
                message: 'Failed to delete practice.'
            });
        }
    }
};

module.exports = practicesController;