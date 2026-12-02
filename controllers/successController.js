const db = require('../models/db.js');
const Post = require('../models/postModel.js');
const Community = require('../models/communityModel.js');
const postController = require('./postController.js');

const successController = {

    /*
        getIndex
            - what it does in simple terms
			- what it does to the database
    */

    getIndex: async function (request, response) {
        var uname = request.session && request.session.uname;

        if (!uname) {
            return response.redirect('/login');
        }

        try {
            const user = await db.findOne('users', { uname: uname });
            if (!user) {
                return response.redirect('/login');
            }

            const fName = user.fName || '';
            const lName = user.lName || '';

            const friends = Array.isArray(user.friends) ? user.friends : [];
            const requestSent = Array.isArray(user.requestSent) ? user.requestSent : [];
            const requestReceived = Array.isArray(user.requestReceived) ? user.requestReceived : [];

            const friendUnames = friends
                .map(f => (typeof f === 'string' ? f : f && f.uname))
                .filter(Boolean);

            const allowedUserFeedUnames = [...new Set([uname, ...friendUnames])];

            let posts = [];
            let drafts = [];
            let postCount = 0;

            try {
                const userCommunities = await Community.find({
                    $or: [
                        { admin: uname },
                        { 'members.uname': uname }
                    ]
                }).lean();

                const joinedCommIds = userCommunities.map(c => c.communityID).filter(Boolean);
                const commMap = {};
                for (const c of userCommunities) {
                    commMap[c.communityID] = c;
                }

                const rawPosts = await Post.find({
                    isDraft: { $ne: true },
                    isDeleted: { $ne: true },
                    $or: [
                        {
                            $and: [
                                {
                                    $or: [
                                        { community: { $exists: false } },
                                        { community: null },
                                        { community: '' }
                                    ]
                                },
                                { uname: { $in: allowedUserFeedUnames } }
                            ]
                        },
                        {
                            community: { $in: joinedCommIds }
                        }
                    ]
                }).sort({ postTime: -1 }).lean();

                postCount = rawPosts.filter(
                    post => post.uname === uname && !post.community
                ).length;

                const enriched = await postController.enrichPostsWithInteractions(rawPosts, uname);

                const authorUnames = [
                    ...new Set(
                        enriched
                            .flatMap(p => [p.uname, p.sharedFrom && p.sharedFrom.originalAuthor])
                            .filter(Boolean)
                    )
                ];
                const authorMap = new Map();

                for (const authorUname of authorUnames) {
                    const authorDoc = await db.findOne('users', { uname: authorUname });
                    if (authorDoc) {
                        authorMap.set(authorUname, {
                            pfp: authorDoc.pfp || '/img/pfps/jmat.jpg',
                            fName: authorDoc.fName || '',
                            lName: authorDoc.lName || ''
                        });
                    }
                }

                posts = enriched.map(post => {
                    const comm = post.community ? commMap[post.community] : null;
                    const isCommAdmin = Boolean(comm && comm.admin === uname);
                    const authorInfo = authorMap.get(post.uname) || {};

                    return {
                        ...post,
                        pfp: post.pfp || authorInfo.pfp || '/img/pfps/jmat.jpg',
                        fName: post.fName || authorInfo.fName || '',
                        lName: post.lName || authorInfo.lName || '',
                        communityName: comm ? comm.communityName : (post.community || null),
                        canDeleteCommPost: Boolean(post.community && (post.isOwner || isCommAdmin))
                    };
                });
            } catch (postErr) {
                console.error('Error loading posts:', postErr);
            }

            const matches = await db.findMany(
                'matches',
                { uname: uname },
                { date: -1 }
            ) || [];

            // 1. Average Drill Accuracy from practices collection
            const practices = await db.findMany(
                'practices',
                { uname: uname },
                { date: -1 }
            ) || [];

            const practiceCount = practices.length;
            let avgDrillAccuracy = 0;
            if (practiceCount > 0) {
                const totalAccuracy = practices.reduce((sum, p) => sum + (Number(p.accuracy) || 0), 0);
                avgDrillAccuracy = Math.round(totalAccuracy / practiceCount);
            }

            let drillAccuracyMessage = 'Log a practice session in your Profile to start tracking drill accuracy!';
            if (practiceCount > 0) {
                if (avgDrillAccuracy >= 85) {
                    drillAccuracyMessage = `Sharpshooter! Averaging ${avgDrillAccuracy}% across ${practiceCount} drill session${practiceCount > 1 ? 's' : ''}.`;
                } else if (avgDrillAccuracy >= 65) {
                    drillAccuracyMessage = `Solid consistency across ${practiceCount} drill session${practiceCount > 1 ? 's' : ''}. Push toward 85%!`;
                } else {
                    drillAccuracyMessage = `Keep drilling! Recorded ${practiceCount} session${practiceCount > 1 ? 's' : ''} so far—focus on control.`;
                }
            }

            // 2. Lessons Finished from user.lessonProgress
            const lessonKeys = ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5'];
            const lessonProgress = user.lessonProgress || {};
            const lessonsCompleted = lessonKeys.filter(k => (Number(lessonProgress[k]) || 0) >= 4).length;
            const totalLessons = lessonKeys.length;
            const lessonsPercent = Math.round((lessonsCompleted / totalLessons) * 100);

            const matchCount = matches.length;
            const matchWin = matches.filter(match => match.result === 'Win').length;
            const matchLose = matches.filter(match => match.result === 'Loss').length;
            const winRate = matchCount > 0 ? Math.round((matchWin / matchCount) * 100) : 0;

            response.render('index', {
                fName: fName,
                lName: lName,
                uname: uname,
                pfp: user.pfp || '/img/pfps/jmat.jpg',
                rating: user.rating,
                matchCount: matchCount,
                matchWin: matchWin,
                matchLose: matchLose,
                winRate: winRate,

                // Dynamic Journey & Progress metrics
                avgDrillAccuracy: avgDrillAccuracy,
                practiceCount: practiceCount,
                drillAccuracyMessage: drillAccuracyMessage,
                lessonsCompleted: lessonsCompleted,
                totalLessons: totalLessons,
                lessonsPercent: lessonsPercent,

                posts: posts,
                drafts: drafts,
                postCount: postCount,
                followingCount: friends.length + requestSent.length,
                followerCount: friends.length + requestReceived.length
            });
        } catch (err) {
            console.error('Error loading index:', err);
            response.status(500).send('Error loading home page');
        }
    }

};

module.exports = successController;