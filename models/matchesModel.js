const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
    uname: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    opponent: {
        type: String,
        required: true,
        trim: true
    },
    score: {
        type: String,
        required: true,
        trim: true
    },
    result: {
        type: String,
        enum: ['Win', 'Loss'],
        required: true
    },
    date: {
        type: Date,
        required: true
    }
});

module.exports = mongoose.model('Match', matchSchema);