var mongoose = require('mongoose');

/*
	Comment template
	a comment under a post
	primary key: commentID
*/

var commentSchema = new mongoose.Schema({
	commentID: {
		type: String,
		required: true,
		unique: true,
		default: () => new mongoose.Types.ObjectId().toString()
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
		default: Date.now,
		required: true
	},
	replyTo: {
		type: String,
		default: null
	}
});

module.exports = mongoose.model('Comment', commentSchema);