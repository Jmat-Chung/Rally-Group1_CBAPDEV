const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
    courtID: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    specLocation: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    badge: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String,
        required: true,
        trim: true
    }
});

module.exports = mongoose.model('Court', courtSchema);