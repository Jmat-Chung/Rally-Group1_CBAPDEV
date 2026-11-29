var mongoose = require('mongoose');

/*
	Court template
	a court for the search page
	primary key: courtID
*/

var courtSchema = new mongoose.Schema({
	courtID: {
		type: String,
		required: true,
		unique: true,
		default: () => new mongoose.Types.ObjectId().toString()
	},
	courtName: {
		type: String,
		required: true
	},
	courtLocation: {
		type: String,
		required: true
	},
	courtAddress: {
		type: String,
		required: true
	},
	hourlyRate: {
		type: Number
	},
	rating: {
		type: Number
	}
	// open and closing time
});

module.exports = mongoose.model('Court', courtSchema);