var mongoose = require('mongoose');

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
		required: false
	},

	postTitle: {
		type: String,
		//required: true
		default: ''
	},

	postCaption: {
		type: String,
		//required: true
		default: ''
	},

	postTime: {
		type: Date,
		//required: true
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