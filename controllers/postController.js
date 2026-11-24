const fs = require('fs');
const path = require('path');
const Post = require('../models/postModel.js');
const Community = require('../models/communityModel.js');

const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

function saveBase64Media(dataUrl, prefix) {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
        return null;
    }

    const matches = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
    if (!matches) return null;

    const mimeType = matches[1];
    const base64Data = matches[2];

    const extMap = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'image/webp': 'webp',
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'video/ogg': 'ogg',
        'video/quicktime': 'mov'
    };

    const ext = extMap[mimeType];
    if (!ext) return null;

    const fileName = `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));

    return `/uploads/${fileName}`;
}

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

const postController = {

    createPost: async function (req, res) {
        try {
            const { uname, postTitle, postCaption, photoData, videoData, isDraft, communityID } = req.body;

            const cleanTitle = (postTitle || '').trim();
            const cleanCaption = (postCaption || '').trim();

            if (!uname) {
                return res.status(400).json({ success: false, message: 'Missing username.' });
            }

            if (!cleanTitle && !cleanCaption && !photoData && !videoData) {
                return res.status(400).json({
                    success: false,
                    message: 'Please include text, a photo, or a video.'
                });
            }

            const photoPath = saveBase64Media(photoData, 'post_img');
            const videoPath = saveBase64Media(videoData, 'post_vid');

            const newPost = await Post.create({
                uname: uname,
                community: communityID || null,
                postTitle: cleanTitle,
                postCaption: cleanCaption,
                photo: photoPath,
                video: videoPath,
                isDraft: communityID ? false : Boolean(isDraft),
                isDeleted: false,
                postTime: new Date()
            });

            if (communityID) {
                await Community.updateOne(
                    { communityID: communityID },
                    { $push: { posts: newPost._id } }
                );
            }

            res.status(201).json({
                success: true,
                post: newPost
            });
        } catch (err) {
            console.error('POST ERROR:', err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getPosts: async function (req, res) {
        try {
            const posts = await Post.find({
                isDraft: { $ne: true },
                isDeleted: { $ne: true },
                $or: [{ community: { $exists: false } }, { community: null }, { community: "" }]
            }).sort({ postTime: -1 }).lean();

            res.json(posts);
        } catch (err) {
            console.error('Error retrieving posts:', err);
            res.status(500).json({ success: false, message: 'Failed to retrieve posts.' });
        }
    },

    editPost: async function (req, res) {
        try {
            const uname = req.query.uname;
            if (!uname) {
                return res.status(401).json({ success: false, message: 'Unauthorized.' });
            }

            const post = await Post.findOne({ postID: req.params.postID, uname: uname });
            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            const {
                postTitle,
                postCaption,
                photoData,
                videoData,
                removePhoto,
                removeVideo,
                publishDraft
            } = req.body;

            if (postTitle !== undefined) post.postTitle = postTitle.trim();
            if (postCaption !== undefined) post.postCaption = postCaption.trim();

            if (removePhoto && !photoData) {
                removeLocalMedia(post.photo);
                post.photo = null;
            } else if (photoData) {
                removeLocalMedia(post.photo);
                post.photo = saveBase64Media(photoData, 'post_img');
            }

            if (removeVideo && !videoData) {
                removeLocalMedia(post.video);
                post.video = null;
            } else if (videoData) {
                removeLocalMedia(post.video);
                post.video = saveBase64Media(videoData, 'post_vid');
            }

            if (!post.postTitle && !post.postCaption && !post.photo && !post.video) {
                return res.status(400).json({
                    success: false,
                    message: 'Post cannot be completely empty.'
                });
            }

            if (publishDraft) {
                post.isDraft = false;
                post.postTime = new Date();
            }

            await post.save();

            res.json({ success: true, post: post });
        } catch (err) {
            console.error('Error editing post:', err);
            res.status(500).json({ success: false, message: 'Failed to update post.' });
        }
    },

    deletePost: async function (req, res) {
        try {
            const uname = req.query.uname;
            const permanent = req.query.permanent === 'true';

            if (!uname) {
                return res.status(401).json({ success: false, message: 'Unauthorized.' });
            }

            if (permanent) {
                const post = await Post.findOneAndDelete({
                    postID: req.params.postID,
                    uname: uname
                });

                if (!post) {
                    return res.status(404).json({ success: false, message: 'Post not found.' });
                }

                removeLocalMedia(post.photo);
                removeLocalMedia(post.video);

                return res.json({ success: true, permanent: true });
            }

            // Temporary delete (move to trash)
            const post = await Post.findOneAndUpdate(
                { postID: req.params.postID, uname: uname },
                { $set: { isDeleted: true, deletedAt: new Date() } },
                { new: true }
            );

            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            res.json({ success: true, permanent: false });
        } catch (err) {
            console.error('Error deleting post:', err);
            res.status(500).json({ success: false, message: 'Failed to delete post.' });
        }
    },

    restorePost: async function (req, res) {
        try {
            const uname = req.query.uname;
            if (!uname) {
                return res.status(401).json({ success: false, message: 'Unauthorized.' });
            }

            const post = await Post.findOneAndUpdate(
                { postID: req.params.postID, uname: uname },
                { $set: { isDeleted: false, deletedAt: null } },
                { new: true }
            );

            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            res.json({ success: true, post: post });
        } catch (err) {
            console.error('Error restoring post:', err);
            res.status(500).json({ success: false, message: 'Failed to restore post.' });
        }
    }
};

module.exports = postController;