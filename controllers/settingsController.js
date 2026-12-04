const fs = require('fs');
const path = require('path');
const db = require('../models/db.js');
const Post = require('../models/postModel.js');
const Comment = require('../models/commentModel.js');
const Community = require('../models/communityModel.js');
const Convo = require('../models/convoModel.js');
const Message = require('../models/messageModel.js');
const User = require('../models/userModel.js');

const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');

function removeLocalMedia(mediaUrl) {
	if (!mediaUrl || typeof mediaUrl !== 'string' || !mediaUrl.startsWith('/uploads/')) {
		return;
	}
	const safeName = path.basename(mediaUrl);
	const fullPath = path.join(uploadsDir, safeName);
	if (fs.existsSync(fullPath)) {
		fs.unlinkSync(fullPath);
	}
}

const settingsController = {

	getSettings: async function (request, response) {
		const currentUname = request.session && request.session.uname;

		if (!currentUname) {
			return response.redirect('/login');
		}

		try {
			const user = await db.findOne('users', { uname: currentUname });
			if (!user) {
				return response.redirect('/login');
			}

			return response.render('settings', {
				uname: user.uname,
				fName: user.fName,
				lName: user.lName,
				pfp: user.pfp || './img/pfps/jmat.jpg',
				accountType: user.accountType,
				isCoach: user.accountType === 'coach'
			});
		} catch (err) {
			console.error('Error loading settings page:', err);
			return response.render('settings');
		}
	},

	deleteAccount: async function (request, response) {
		const uname = ((request.session && request.session.uname) || '').trim();

		if (!uname) {
			return response.status(400).json({
				success: false,
				message: 'Missing username.'
			});
		}

		try {
			const user = await db.findOne('users', { uname: uname });
			if (!user) {
				return response.status(404).json({
					success: false,
					message: 'Account not found.'
				});
			}

			// Delete user's posts, local uploaded media, and community post references
			const userPosts = await Post.find({ uname: uname });
			const userPostObjectIds = userPosts.map(p => p._id);

			for (const post of userPosts) {
				removeLocalMedia(post.photo);
				removeLocalMedia(post.video);
			}

			if (userPostObjectIds.length > 0) {
				await Community.updateMany(
					{},
					{ $pull: { posts: { $in: userPostObjectIds } } }
				);
			}
			await Post.deleteMany({ uname: uname });

			// Delete user's comments
			await Comment.deleteMany({ uname: uname });

			// Delete user's match and practice logs
			await db.deleteMany('matches', { uname: uname });
			await db.deleteMany('practices', { uname: uname });

			// Remove user from other users' friends and follow request lists
			await db.updateMany(
				'users',
				{},
				{
					$pull: {
						friends: uname,
						requestSent: uname,
						requestReceived: uname
					}
				}
			);

			// Delete communities owned by the user and remove user from other communities
			await Community.deleteMany({ admin: uname });
			await Community.updateMany(
				{},
				{ $pull: { members: { uname: uname } } }
			);

			// Delete user's conversations and messages
			const userConvos = await Convo.find({ users: uname });
			const convoIDs = userConvos.map(c => c.convoID);

			await Message.deleteMany({
				$or: [
					{ senderID: uname },
					{ convoID: { $in: convoIDs } }
				]
			});
			await Convo.deleteMany({ users: uname });

			// Delete the user account
			const deleteResult = await db.deleteOne('users', { uname: uname });
			if (!deleteResult || deleteResult.deletedCount === 0) {
				return response.status(500).json({
					success: false,
					message: 'Failed to delete account.'
				});
			}

			if(request.session){
				request.session.destroy(function (err) {
					if (err) {
						console.error('Error destroying session ' + err);
					}
					return response.status(200).json({
						success: true,
						message: 'Account deleted successfully'
					})
				});

			return;

			}

			return response.status(200).json({
				success: true,
				message: 'Account deleted successfully.'
			});
		} catch (err) {
			console.error('Error deleting account:', err);
			return response.status(500).json({
				success: false,
				message: 'Internal server error while deleting account.'
			});
		}
	},

	applyCoach: async function (request, response){
		const uname = ((request.session && request.session.uname) || '').trim();

		if (!uname) {
			return response.status(400).json({
				success: false,
				message: 'Missing username.'
			});
		}

		try{
			const user = await db.findOne('users', {uname: uname});
			if(!user){
				return response.status(400).json({
					success: false,
					message: 'Account not foudn'
				});
			}

			await db.updateOne('users', {uname: uname}, { $set: {accountType: 'coach'}});

			return response.status(200).json({
				success: true,
				message: 'Account verified',
				accountType: 'coach'
			});

		} catch (err) {
			return response.status(500).json({
				success: false,
				message: 'Failed to verify coach'
			});
		}


	},

	getAbout: function (request, response) {
		response.redirect('/about');
	}

};

module.exports = settingsController;