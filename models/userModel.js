var mongoose = require('mongoose');

/*
	User template
	each unique user in the platform
	primary key: uname
*/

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
	accountType: {
		type: String,
		enum: ['player', 'coach'],
		default: 'player'
	},
	rating: {
		type: String,
		required: false
	},
	pfp: {
		type: String,
        default: '/img/pfps/jmat.jpg' //CHANGE DEFAULT PFP TO SOMETHING ELSE LATER hahaha but like we can keep jmat too
	},
	coverPhoto: {
		type: String,
		default: '/img/cover.jpg'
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
	},
	lessonProgress: {
		type: Object,
		default: {
			lesson1: 0,
			lesson2: 0,
			lesson3: 0,
			lesson4: 0,
			lesson5: 0
		}
	}
});

module.exports = mongoose.model('User', userSchema);