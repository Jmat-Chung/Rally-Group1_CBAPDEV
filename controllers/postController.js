const Post = require('../models/postModel.js');

const postController = {

	createPost: async function(req, res) {
    try {
        const { uname, postTitle, postCaption } = req.body;

        console.log("Received:", req.body);

        if (!uname || !postCaption?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Missing username or caption"
            });
        }

        const newPost = await Post.create({
            uname: uname,
            postTitle: (postTitle || '').trim(),
            postCaption: postCaption.trim()
        });

        console.log("Post saved:", newPost);

        res.status(201).json({
            success: true,
            post: newPost
        });

        } catch (err) {
            console.error("POST ERROR:", err);

            res.status(500).json({
                success: false,
                message: err.message
            });
        }
    },

	getPosts: async	function(req, res) {
		try {
			const posts = await Post.find().sort({ postTime: -1 }).lean();

			res.json(posts);
		} catch(err) {
			console.error('Error retrieving posts: ', err);

			res.status(500).json({
				success: false,
				message: 'Failed to retrieve posts. '
			});
		}
	}
};

module.exports = postController;