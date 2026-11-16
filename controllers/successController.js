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
            const posts = await Post.find().sort({ postTime: -1 }).lean();

            response.render('index', {
                fname: fname,
                lname: lname,
                uname: uname,
                pfp: user.pfp || '/img/pfps/jmat.jpg',
                posts: posts
            });
        } catch (err) {
            console.error('Error loading index:', err);
            response.status(500).send('Error loading home page');
        }
    }

};

module.exports = successController;