var mongoose = require('mongoose');

var commentSchema = new mongoose.Schema({
	commentID: {
		type: String,
		required: true
	},
	postID: {
		type: String,
		required: true
	}, 
	uname: {
		type: String,
		required: true
	},
	commentContent: {
		type: String,
		required: true
	},
	commentTime: {
		type: Date,
		required: true
	},
	replyTo: {
		type: String,
		required: false
	}
});

module.exports = mongoose.model('Comment', commentSchema);