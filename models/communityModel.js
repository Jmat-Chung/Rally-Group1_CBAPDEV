var mongoose = require('mongoose');

var communitySchema = new mongoose.Schema({

	communityID: {
		type: String,
		required: true
	},

	owner: {
		type: String,
		required: true
	}, 

	admin: [{
		type: String,
	}],

	communityName: {
		type: String,
		required: true
	}

});

module.exports = mongoose.model('Community', communitySchema);