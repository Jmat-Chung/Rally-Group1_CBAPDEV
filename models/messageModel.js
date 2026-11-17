var mongoose = require('mongoose');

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
	messageTime:{
		type: Date,
		detault: Date.now,
		required: true
	}
});

module.exports = mongoose.model('Message', messageSchema);