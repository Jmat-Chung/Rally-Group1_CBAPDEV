var mongoose = require('mongoose');

/*
	Post template
	each post made by a user either in profile or community
	primary key: postID
*/

var postSchema = new mongoose.Schema({
	postID: {
		type: String,
		required: true,
		unique: true,
		default: () => new mongoose.Types.ObjectId().toString()
	},

	uname: {
		type: String,
		required: true
	},

	community: {
		type: String,
		required: false,
		default: null
	},

	postTitle: {
		type: String,
		default: ''
	},

	postCaption: {
		type: String,
		default: ''
	},

	postTime: {
		type: Date,
		default: Date.now
	},

	photo: {
		type: String,
		default: null
	},

	video: {
		type: String,
		default: null
	},

	likes: [{
		type: String
	}],

	sharesCount: {
		type: Number,
		default: 0
	},

	// Populated when this post is a share of another user's post
	sharedFrom: {
		originalPostID: { type: String, default: null },
		originalAuthor: { type: String, default: null },
		originalCommunity: { type: String, default: null },
		originalTitle: { type: String, default: '' },
		originalCaption: { type: String, default: '' },
		originalPhoto: { type: String, default: null },
		originalVideo: { type: String, default: null },
		originalTime: { type: Date, default: null }
	},

	isDraft: {
		type: Boolean,
		default: false
	},

	isDeleted: {
		type: Boolean,
		default: false
	},

	deletedAt: {
		type: Date,
		default: null
	}
});

module.exports = mongoose.model('Post', postSchema);