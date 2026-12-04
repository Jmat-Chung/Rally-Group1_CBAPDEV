// controllers/postController.js
const fs = require('fs');
const path = require('path');
const Post = require('../models/postModel.js');
const Comment = require('../models/commentModel.js');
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

function formatDateTime(dateVal) {
    if (!dateVal) return '';
    return new Date(dateVal).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}

async function isUserCommunityMember(communityID, uname) {
    if (!communityID) return true;
    if (!uname) return false;
    const comm = await Community.findOne({ communityID: communityID }).lean();
    if (!comm) return false;
    if (comm.admin === uname) return true;
    return Array.isArray(comm.members) && comm.members.some(m => m.uname === uname);
}

// Helper used by successController, profileController, searchController, and communityController
async function enrichPostsWithInteractions(rawPosts, currentUname) {
    if (!Array.isArray(rawPosts) || rawPosts.length === 0) return [];

    const postIDs = rawPosts.map(p => p.postID);
    const allComments = await Comment.find({ postID: { $in: postIDs } })
        .sort({ commentTime: 1 })
        .lean();

    const commentsByPost = {};
    for (const c of allComments) {
        if (!commentsByPost[c.postID]) commentsByPost[c.postID] = [];
        commentsByPost[c.postID].push({
            ...c,
            isOwner: c.uname === currentUname,
            formattedTime: formatDateTime(c.commentTime)
        });
    }

    return rawPosts.map(post => {
        const plain = post.toObject ? post.toObject() : { ...post };
        const likesArr = Array.isArray(plain.likes) ? plain.likes : [];
        const postComments = commentsByPost[plain.postID] || [];
        const isShared = Boolean(plain.sharedFrom && plain.sharedFrom.originalPostID);

        return {
            ...plain,
            isOwner: plain.uname === currentUname,
            formattedTime: formatDateTime(plain.postTime),
            likeCount: likesArr.length,
            isLiked: currentUname ? likesArr.includes(currentUname) : false,
            comments: postComments,
            commentCount: postComments.length,
            sharesCount: plain.sharesCount || 0,
            isShared: isShared,
            sharedFrom: isShared ? {
                ...plain.sharedFrom,
                formattedOriginalTime: formatDateTime(plain.sharedFrom.originalTime)
            } : null
        };
    });
}

const postController = {
    enrichPostsWithInteractions,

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

            if (communityID) {
                const isMember = await isUserCommunityMember(communityID, uname);
                if (!isMember) {
                    return res.status(403).json({
                        success: false,
                        message: 'You must be a member of this community to post.'
                    });
                }
            }

            const photoPath = saveBase64Media(photoData, 'post_img');
            const videoPath = saveBase64Media(videoData, 'post_vid');

            const isDraftFlag = isDraft === true || isDraft === 'true';

            const newPost = await Post.create({
                uname: uname,
                community: communityID || null,
                postTitle: cleanTitle,
                postCaption: cleanCaption,
                photo: photoPath,
                video: videoPath,
                likes: [],
                sharesCount: 0,
                isDraft: isDraftFlag,
                isDeleted: false,
                postTime: new Date()
            });

            if (communityID && !isDraftFlag) {
                await Community.updateOne(
                    { communityID: communityID },
                    { $push: { posts: newPost._id } }
                );
            }

            res.status(201).json({ success: true, post: newPost });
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

    getDrafts: async function (req, res) {
        try {
            const uname = req.query.uname;

            if (!uname) {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized.'
                });
            }

            const drafts = await Post.find({
                uname: uname,
                isDraft: true,
                isDeleted: false
            }).sort({ postTime: -1 }).lean();

            res.json(drafts);
        } catch (err) {
            console.error('Error retrieving drafts:', err);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve drafts.'
            });
        }
    },

    getDeletedPosts: async function (req, res) {
        try {
            const uname = req.query.uname;

            if (!uname) {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized.'
                });
            }

            const deletedPosts = await Post.find({
                uname: uname,
                isDeleted: true
            }).sort({ deletedAt: -1 }).lean();

            res.json(deletedPosts);
        } catch (err) {
            console.error('Error retrieving deleted posts:', err);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve deleted posts.'
            });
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

            if ((removePhoto === true || removePhoto === 'true') && !photoData) {
                removeLocalMedia(post.photo);
                post.photo = null;
            } else if (photoData) {
                removeLocalMedia(post.photo);
                post.photo = saveBase64Media(photoData, 'post_img');
            }

            if ((removeVideo === true || removeVideo === 'true') && !videoData) {
                removeLocalMedia(post.video);
                post.video = null;
            } else if (videoData) {
                removeLocalMedia(post.video);
                post.video = saveBase64Media(videoData, 'post_vid');
            }

            const isShared = Boolean(post.sharedFrom && post.sharedFrom.originalPostID);
            if (!isShared && !post.postTitle && !post.postCaption && !post.photo && !post.video) {
                return res.status(400).json({
                    success: false,
                    message: 'Post cannot be completely empty.'
                });
            }

            if (publishDraft) {
                post.isDraft = false;
                post.postTime = new Date();
                if (post.community) {
                    await Community.updateOne(
                        { communityID: post.community },
                        { $addToSet: { posts: post._id } }
                    );
                }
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
                await Comment.deleteMany({ postID: post.postID });

                return res.json({ success: true, permanent: true });
            }

            const post = await Post.findOneAndUpdate(
                { postID: req.params.postID, uname: uname },
                { $set: { isDeleted: true, deletedAt: new Date() } },
                { new: true }
            );

            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            if (post.community) {
                await Community.updateOne(
                    { communityID: post.community },
                    { $pull: { posts: post._id } }
                );
            }

            res.json({ success: true, post: post });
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

            if (post.community && !post.isDraft) {
                await Community.updateOne(
                    { communityID: post.community },
                    { $addToSet: { posts: post._id } }
                );
            }

            res.json({ success: true, post: post });
        } catch (err) {
            console.error('Error restoring post:', err);
            res.status(500).json({ success: false, message: 'Failed to restore post.' });
        }
    },

    // Like Unlike
    toggleLike: async function (req, res) {
        try {
            const uname = (req.query.uname || req.body.uname || '').trim();
            const postID = req.params.postID;

            if (!uname) {
                return res.status(401).json({ success: false, message: 'Please log in to like posts.' });
            }

            const post = await Post.findOne({ postID: postID });
            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            if (post.community && !(await isUserCommunityMember(post.community, uname))) {
                return res.status(403).json({ success: false, message: 'Join this community to like posts.' });
            }

            const likes = Array.isArray(post.likes) ? post.likes : [];
            const alreadyLiked = likes.includes(uname);

            if (alreadyLiked) {
                post.likes = likes.filter(u => u !== uname);
            } else {
                post.likes = [...likes, uname];
            }

            await post.save();

            return res.json({
                success: true,
                liked: !alreadyLiked,
                likeCount: post.likes.length
            });
        } catch (err) {
            console.error('Error toggling like:', err);
            return res.status(500).json({ success: false, message: 'Failed to toggle like.' });
        }
    },

    // Share / Repost to Sharers profile and feed (keeps community posts separate)
    sharePost: async function (req, res) {
        try {
            const uname = (req.query.uname || req.body.uname || '').trim();
            const postID = req.params.postID;
            const shareCaption = (req.body.shareCaption || '').trim();

            if (!uname) {
                return res.status(401).json({ success: false, message: 'Please log in to share posts.' });
            }

            const targetPost = await Post.findOne({ postID: postID });
            if (!targetPost) {
                return res.status(404).json({ success: false, message: 'Original post not found.' });
            }

            if (targetPost.community && !(await isUserCommunityMember(targetPost.community, uname))) {
                return res.status(403).json({ success: false, message: 'Join this community to share posts.' });
            }

            // If sharing a post that is already a share, reference the root original post
            const isNestedShare = Boolean(targetPost.sharedFrom && targetPost.sharedFrom.originalPostID);
            const sharedFromPayload = isNestedShare
                ? {
                    originalPostID: targetPost.sharedFrom.originalPostID,
                    originalAuthor: targetPost.sharedFrom.originalAuthor,
                    originalCommunity: targetPost.sharedFrom.originalCommunity || null,
                    originalTitle: targetPost.sharedFrom.originalTitle || '',
                    originalCaption: targetPost.sharedFrom.originalCaption || '',
                    originalPhoto: targetPost.sharedFrom.originalPhoto || null,
                    originalVideo: targetPost.sharedFrom.originalVideo || null,
                    originalTime: targetPost.sharedFrom.originalTime || targetPost.postTime
                }
                : {
                    originalPostID: targetPost.postID,
                    originalAuthor: targetPost.uname,
                    originalCommunity: targetPost.community || null,
                    originalTitle: targetPost.postTitle || '',
                    originalCaption: targetPost.postCaption || '',
                    originalPhoto: targetPost.photo || null,
                    originalVideo: targetPost.video || null,
                    originalTime: targetPost.postTime
                };

            // Create the new shared post on the sharer's personal profile & home feed (community: null)
            const sharedPost = await Post.create({
                uname: uname,
                community: null,
                postTitle: '',
                postCaption: shareCaption,
                photo: null,
                video: null,
                likes: [],
                sharesCount: 0,
                sharedFrom: sharedFromPayload,
                isDraft: false,
                isDeleted: false,
                postTime: new Date()
            });

            // Increment share count on the target post (and root post if nested)
            targetPost.sharesCount = (targetPost.sharesCount || 0) + 1;
            await targetPost.save();

            if (isNestedShare && sharedFromPayload.originalPostID !== targetPost.postID) {
                await Post.updateOne(
                    { postID: sharedFromPayload.originalPostID },
                    { $inc: { sharesCount: 1 } }
                );
            }

            return res.status(201).json({
                success: true,
                sharedPost: sharedPost,
                sharesCount: targetPost.sharesCount
            });
        } catch (err) {
            console.error('Error sharing post:', err);
            return res.status(500).json({ success: false, message: 'Failed to share post.' });
        }
    },

    // Add comment (supports optional replyTo)
    addComment: async function (req, res) {
        try {
            const uname = (req.query.uname || req.body.uname || '').trim();
            const postID = req.params.postID;
            const commentContent = (req.body.commentContent || '').trim();
            const replyTo = (req.body.replyTo || '').trim() || null;

            if (!uname) {
                return res.status(401).json({ success: false, message: 'Please log in to comment.' });
            }

            if (!commentContent) {
                return res.status(400).json({ success: false, message: 'Comment cannot be empty.' });
            }

            const post = await Post.findOne({ postID: postID });
            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            if (post.community && !(await isUserCommunityMember(post.community, uname))) {
                return res.status(403).json({ success: false, message: 'Join this community to comment.' });
            }

            const newComment = await Comment.create({
                postID: postID,
                uname: uname,
                commentContent: commentContent,
                commentTime: new Date(),
                replyTo: replyTo
            });

            const commentCount = await Comment.countDocuments({ postID: postID });

            return res.status(201).json({
                success: true,
                comment: {
                    ...newComment.toObject(),
                    isOwner: true,
                    formattedTime: formatDateTime(newComment.commentTime)
                },
                commentCount: commentCount
            });
        } catch (err) {
            console.error('Error adding comment:', err);
            return res.status(500).json({ success: false, message: 'Failed to add comment.' });
        }
    },

    // Edit Comment
    editComment: async function (req, res) {
        try {
            const uname = (req.query.uname || req.body.uname || '').trim();
            const commentID = req.params.commentID;
            const commentContent = (req.body.commentContent || '').trim();

            if (!uname) {
                return res.status(401).json({ success: false, message: 'Unauthorized.' });
            }

            if (!commentContent) {
                return res.status(400).json({ success: false, message: 'Comment cannot be empty.' });
            }

            const existingComment = await Comment.findOne({ commentID: commentID });
            if (!existingComment) {
                return res.status(404).json({ success: false, message: 'Comment not found.' });
            }

            const parentPost = await Post.findOne({ postID: existingComment.postID });
            if (parentPost && parentPost.community && !(await isUserCommunityMember(parentPost.community, uname))) {
                return res.status(403).json({ success: false, message: 'Join this community to edit comments.' });
            }

            const updated = await Comment.findOneAndUpdate(
                { commentID: commentID, uname: uname },
                { $set: { commentContent: commentContent } },
                { new: true }
            );

            if (!updated) {
                return res.status(404).json({ success: false, message: 'Comment not found or unauthorized.' });
            }

            return res.json({
                success: true,
                comment: {
                    ...updated.toObject(),
                    isOwner: true,
                    formattedTime: formatDateTime(updated.commentTime)
                }
            });
        } catch (err) {
            console.error('Error editing comment:', err);
            return res.status(500).json({ success: false, message: 'Failed to edit comment.' });
        }
    },

    // DELETE COMMENT (Comment author OR Post owner can delete)
    deleteComment: async function (req, res) {
        try {
            const uname = (req.query.uname || '').trim();
            const commentID = req.params.commentID;

            if (!uname) {
                return res.status(401).json({ success: false, message: 'Unauthorized.' });
            }

            const comment = await Comment.findOne({ commentID: commentID });
            if (!comment) {
                return res.status(404).json({ success: false, message: 'Comment not found.' });
            }

            const post = await Post.findOne({ postID: comment.postID });
            const isPostOwner = post && post.uname === uname;

            if (post && post.community && !(await isUserCommunityMember(post.community, uname))) {
                return res.status(403).json({ success: false, message: 'Join this community to delete comments.' });
            }

            if (comment.uname !== uname && !isPostOwner) {
                return res.status(403).json({ success: false, message: 'Unauthorized to delete this comment.' });
            }

            await Comment.deleteOne({ commentID: commentID });
            const commentCount = await Comment.countDocuments({ postID: comment.postID });

            return res.json({
                success: true,
                postID: comment.postID,
                commentCount: commentCount
            });
        } catch (err) {
            console.error('Error deleting comment:', err);
            return res.status(500).json({ success: false, message: 'Failed to delete comment.' });
        }
    }
};

module.exports = postController;