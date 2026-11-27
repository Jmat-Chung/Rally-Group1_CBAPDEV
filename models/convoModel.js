var mongoose = require('mongoose');

/*
	Convo template
	each conversation - between users, which stores all messages
	primary key: convoID
*/

var convoSchema = new mongoose.Schema({
	convoID: {
		type: String,
		required: true
	},
	users: [{
		type: String
	}],
	messages: [{
		type: String
	}]
});

module.exports = mongoose.model('Convo', convoSchema);