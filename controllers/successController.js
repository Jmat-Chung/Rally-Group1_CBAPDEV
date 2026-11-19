const db = require('../models/db.js');
const Post = require('../models/postModel.js');

const successController = {

    getIndex: async function (request, response) {
        var uname = request.query.uname;

        if (!uname) {
            return response.redirect('/login');
        }

        try {
            const user = await db.findOne('users', { uname: uname });
            if (!user) {
                return response.redirect('/login');
            }

            const fname = request.query.fname || user.fname || user.fName;
            const lname = request.query.lname || user.lname || user.lName;

            let posts = [];
            let drafts = [];
            let postCount = 0;

            try {
                const rawPosts = await Post.find({
                    isDraft: { $ne: true },
                    isDeleted: { $ne: true }
                }).sort({ postTime: -1 }).lean();

                postCount = rawPosts.filter(post => post.uname === uname).length;

                posts = rawPosts.map(post => ({
                    ...post,
                    isOwner: post.uname === uname
                }));

                drafts = await Post.find({
                    uname: uname,
                    isDraft: true,
                    isDeleted: { $ne: true }
                }).sort({ postTime: -1 }).lean();

            } catch (err) {
                console.error("Error retrieving posts:", err);
            }

            const matches = await db.findMany(
                'matches',
                { uname: uname },
                { date: -1 }
            ) || [];

            const friends = Array.isArray(user.friends) ? user.friends : [];
            const requestSent = Array.isArray(user.requestSent) ? user.requestSent : [];
            const requestReceived = Array.isArray(user.requestReceived) ? user.requestReceived : [];

            response.render('index', {
                fname: fname,
                lname: lname,
                uname: uname,
                pfp: user.pfp || '/img/pfps/jmat.jpg',
                rating: user.rating,
                matchCount: matches.length,
                matchWin: matches.filter(match => match.result === 'Win').length,
                matchLose: matches.filter(match => match.result === 'Loss').length,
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