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
	},
	rating: {
		type: String,
		required: false
	},
	pfp: {
		type: String,
        default: '/img/pfps/jmat.jpg' //CHANGE DEFAULT PFP TO SOMETHING ELSE LATER hahaha but like we can keep jmat too
	},
	location: {
		type: String,
		required: false
	},
	bio: {
		type: String,
		required: false
	},
	friends: [{
		type: String
	}],
	communities: [{
		type: String
	}],
	matchCount: { // we can remove this and just do win + lose
		type: Number
	},
	matchWin: {
		type: Number
	},
	matchLose: {
		type: Number
	},
	requestReceived: [{
		type: String
	}],
	requestSent: [{
		type: String
	}],
	playingLevel: {
		type:String
	},
	playingStyle: {
		type:String
	},
	favoriteShot: {
		type:String
	}
});

module.exports = mongoose.model('User', userSchema);