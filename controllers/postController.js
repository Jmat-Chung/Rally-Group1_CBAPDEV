const mongoose = require('mongoose');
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
    },


    editPost: async function (req, res) {
        try {
            const uname = req.query.uname;

            if (!uname)
                return res.status(401).json({ success: false });

            const post = await Post.findOneAndUpdate(
                { postID: req.params.postID, uname: uname },
                {
                    postTitle: req.body.postTitle,
                    postCaption: req.body.postCaption
                },
                { new: true, runValidators: true }
            );

            if (!post)
                return res.status(404).json({ success: false });

            res.json({ success: true, post: post });

        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false });
        }
    },

    deletePost: async function (req, res) {
        try {
            const uname = req.query.uname;

            if (!uname)
                return res.status(401).json({ success: false });

            const post = await Post.findOneAndDelete({
                postID: req.params.postID,
                uname: uname
            });

            if (!post)
                return res.status(404).json({ success: false });

            res.json({ success: true });

        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false });
        }
    }


};

module.exports = postController;