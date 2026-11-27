const mongoose = require('mongoose');

/*
	Community template
	each unique community made by the users in the platform
	primary key: communityID
*/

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

    pfp: {
        type: String,
        default: null
    },

    guidelines: {
        type: [String],
        default: ["Be chill", "Be cool", "Dont be trash"]
    },

    members: [{
        uname: String,
        joinedAt: Date
    }],

    joinRequests: [{
        uname: String,
        requestedAt: { type: Date, default: Date.now }
    }],

    posts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
    }]
});

module.exports = mongoose.model('Community', communitySchema);