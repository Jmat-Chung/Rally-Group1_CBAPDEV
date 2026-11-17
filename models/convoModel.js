var mongoose = require('mongoose');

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