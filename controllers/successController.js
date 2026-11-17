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
            let userPosts = [];

            /**
            try {
                userPosts = await Post.find().sort({ postTime: -1 }).lean();
            } catch (postErr) {
                console.error("Could not fetch posts for this user:", postErr);
            }
            **/

            let postCount = 0;

            try {
                posts = await Post.find()
                    .sort({ postTime: -1 })
                    .lean();

                postCount = posts.filter(post => post.uname === uname).length;

                posts = posts.map(post => ({
                    ...post,
                    isOwner: post.uname === uname
                }));

            } catch (err) {
                console.error("Error retrieving posts:", err);
            }

            const friends = Array.isArray(user.friends) ? user.friends : [];
            const requestSent = Array.isArray(user.requestSent) ? user.requestSent : [];
            const requestReceived = Array.isArray(user.requestReceived) ? user.requestReceived : [];

            response.render('index', {
                fname: fname,
                lname: lname,
                uname: uname,
                pfp: user.pfp || '/img/pfps/jmat.jpg',
                rating: user.rating,
                matchCount: user.matchCount || 0,
                matchWin: user.matchWin || 0,
                matchLose: user.matchLose || 0,
                posts: posts,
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