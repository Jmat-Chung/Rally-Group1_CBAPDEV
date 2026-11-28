var mongoose = require('mongoose');

/*
	Message template
	each individual message, part of convo
	primary key: messageID
*/

var messageSchema = new mongoose.Schema({
	messageID: {
		type: String,
		required: true
	},
	convoID: {
		type: String,
		required: true
	},
	senderID: {
		type: String,
		required: true
	},
	messageContent: {
		type: String,
		required: true
	},
	messageTime: {
		type: Date,
		default: Date.now,
		required: true
	},
	isSystem: {
		type: Boolean,
		default: false
	}
});

module.exports = mongoose.model('Message', messageSchema);