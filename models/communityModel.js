const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
    communityID: { 
        type: String, 
        required: true, 
        unique: true
    },

    communityName: {
        type: String,
        required: true
    },

    admin: {
        type: String,
        required: true
    },

    description: {
        type: String,
        default: ""
    },

    members: [{
        uname: String,
        joinedAt: Date
    }],
    posts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
    }]
});

module.exports = mongoose.model('Community', communitySchema);