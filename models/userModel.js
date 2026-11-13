var mongoose = require('mongoose');

var userSchema = new mongoose.Schema({
	fName: {
		type: String,
		required: true
	},
	lName: {
		type: String,
		required: true
	}, 
	email: {
		type: String,
		required: true
	},
	pw: {
		type: String,
		required: true
	},
	bday: {
		type: Date,
		required: true
	},
	uname: {
		type: String,
		required: true
	}
});

module.exports = mongoose.model('User', userSchema);