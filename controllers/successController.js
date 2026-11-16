const db = require('../models/db.js');
const User = require('../models/userModel.js');
const Post = require('../models/postModel.js');

const successController = {

	getIndex: async function (request, response) {
		try {
			const posts = await Post.find().sort({ postTime: -1 }).lean();
		
			var details = {
				fname: request.query.fname,
				lname: request.query.lname,
				uname: request.query.uname,
				posts: posts
			}

			response.render('index', details);
		} catch (err) {
			console.error('Error retrieving posts:', err);
			response.status(500).send('Error loading posts');
		}
	}

};

module.exports = successController;