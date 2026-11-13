var mongoose = require('mongoose');

var postSchema = new mongoose.Schema({
	postID: {
		type: String,
		required: true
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
		required: true
	},
	postCaption: {
		type: Date,
		required: true
	},
	postDate: {
		type: Date,
		required: true
	}
});

module.exports = mongoose.model('Post', postSchema);