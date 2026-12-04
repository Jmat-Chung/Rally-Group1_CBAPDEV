const db = require('../models/db.js');
const Post = require('../models/postModel.js');
const postController = require('./postController.js');

const profileController = {

    /*
        getProfile
            - loads profile page
			- reads from users
    */

    getProfile: async function (request, response) {
        const username = request.session && request.session.uname;

        if (!username) {
            return response.redirect('/login');
        }

        try {
            const user = await db.findOne('users', { uname: username });

            if (!user) {
                return response.redirect('/login');
            }

            let userPosts = [];
            let userDrafts = [];
            let deletedPosts = [];

            try {
                const allUserDocs = await Post.find({
                    uname: username
                }).sort({ postTime: -1 }).lean();

                const activeUserPosts = allUserDocs.filter(
                    p => !p.isDraft && !p.isDeleted && (!p.community || p.community === "")
                );
                userPosts = await postController.enrichPostsWithInteractions(activeUserPosts, username);

                const formatStamp = (d) => d ? new Date(d).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit'
                }) : '';

                userDrafts = allUserDocs
                    .filter(p => p.isDraft && !p.isDeleted)
                    .map(d => ({
                        ...d,
                        communityName: d.community || null,
                        formattedTime: formatStamp(d.postTime)
                    }));

                deletedPosts = allUserDocs
                    .filter(p => p.isDeleted)
                    .map(d => ({
                        ...d,
                        communityName: d.community || null,
                        formattedTime: formatStamp(d.postTime),
                        formattedDeletedAt: formatStamp(d.deletedAt || d.postTime)
                    }));
            } catch (postErr) {
                console.error('Error loading user posts:', postErr);
            }
            
            const friends = Array.isArray(user.friends) ? user.friends : [];
            const requestSent = Array.isArray(user.requestSent) ? user.requestSent : [];
            const requestReceived = Array.isArray(user.requestReceived) ? user.requestReceived : [];
            
            // Retrieve user's match records
            const matches = await db.findMany(
                'matches',
                { uname: username },
                { date: -1, _id: -1 }
            ) || [];

            const latestMatch = matches.length > 0
                ? {
                    ...matches[0],
                    formattedDate: matches[0].date
                        ? new Date(matches[0].date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        })
                        : ''
                }
                : null;

            // Retrieve user's practice records
            const practices = await db.findMany(
                'practices',
                { uname: username },
                { date: -1 }
            );
            
            response.render('profile', {
                fName: user.fName,
                lName: user.lName,
                uname: user.uname,
                email: user.email,
                bday: user.bday,
                rating: user.rating,
                location: user.location || '',
                bio: user.bio || '',
                pfp: user.pfp || '/img/pfps/jmat.jpg',
                coverPhoto: user.coverPhoto || '/img/cover.jpg',
                playingLevel: user.playingLevel,
                playingStyle: user.playingStyle,
                favoriteShot: user.favoriteShot,
                drafts: userDrafts,
                deletedPosts: deletedPosts,
                

                matchCount: matches.length,
                matchWin: matches.filter(match => match.result === 'Win').length,
                matchLose: matches.filter(match => match.result === 'Loss').length,
                latestMatch: latestMatch,

                matches: matches,
                practices: practices,

                posts: userPosts,
                postCount: userPosts.length,
                followingCount: friends.length + requestSent.length,
                followerCount: friends.length + requestReceived.length
            });

        } catch (error) {
            console.error("Database error in getProfile:", error);
            response.status(500).send("Internal Server Error");
        }
    },

    /*
        updatePfp
            - changes a users profile picture
			- updates a user
    */

    updatePfp: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { pfp } = request.body;

        if (!uname || !pfp) {
            return response.status(400).json({ success: false, message: 'Missing username or image.' });
        }

        try {
            await db.updateOne('users', { uname: uname }, { $set: { pfp: pfp } });
            return response.status(200).json({ success: true, pfp: pfp });
        } catch (error) {
            console.error("Error updating profile picture:", error);
            return response.status(500).json({ success: false, message: 'Failed to update profile picture.' });
        }
    },

    deletePfp: async function (request, response) {
        const uname = request.session && request.session.uname;

        if (!uname) {
            return response.status(400).json({
                success: false,
                message: 'Missing username.'
            });
        }

        try {
            await db.updateOne(
                'users',
                { uname: uname },
                { $unset: { pfp: "" } }
            );

            return response.status(200).json({
                success: true,
                pfp: '/img/pfps/jmat.jpg'
            });

        } catch (error) {
            console.error("Error deleting profile picture:", error);

            return response.status(500).json({
                success: false,
                message: 'Failed to delete profile picture.'
            });
        }
    },

    updateCover: async function (request, response) {
        const uname = request.session && request.session.uname;
        const { coverPhoto } = request.body;

        if (!uname || !coverPhoto) {
            return response.status(400).json({ success: false, message: 'Missing username or banner image.' });
        }

        try {
            await db.updateOne('users', { uname: uname }, { $set: { coverPhoto: coverPhoto } });
            return response.status(200).json({ success: true, coverPhoto: coverPhoto });
        } catch (error) {
            console.error("Error updating profile banner:", error);
            return response.status(500).json({ success: false, message: 'Failed to update profile banner.' });
        }
    },

    deleteCover: async function (request, response) {
        const uname = request.session && request.session.uname;

        if (!uname) {
            return response.status(400).json({
                success: false,
                message: 'Missing username.'
            });
        }

        try {
            await db.updateOne(
                'users',
                { uname: uname },
                { $unset: { coverPhoto: "" } }
            );

            return response.status(200).json({
                success: true,
                coverPhoto: '/img/cover.jpg'
            });
        } catch (error) {
            console.error("Error deleting profile banner:", error);
            return response.status(500).json({
                success: false,
                message: 'Failed to delete profile banner.'
            });
        }
    }
};

module.exports = profileController;