const mongoose = require('mongoose');

const practiceSchema = new mongoose.Schema({
    uname: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    drill: {
        type: String,
        required: true,
        trim: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    accuracy: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    date: {
        type: Date,
        required: true
    }
});

module.exports = mongoose.model('Practice', practiceSchema);