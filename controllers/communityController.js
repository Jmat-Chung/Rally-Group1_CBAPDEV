const db = require('../models/db.js');
const Community = require('../models/communityModel.js');
const Post = require('../models/postModel.js');
const Comment = require('../models/commentModel.js');
const postController = require('./postController.js');

const communityController = {

    /*
        getCommunity
            - loads the community page of the current user
    */

    getCommunity: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var targetCommunityID = request.query.id;
        var activeTab = request.query.tab || 'communities';

        if (!currentUname) {
            return response.redirect('/login');
        }

        try {
            const currentUser = await db.findOne('users', { uname: currentUname });
            if (!currentUser) {
                return response.redirect('/login');
            }

            // grab all the communities for now
            let allCommunities = await Community.find({});

            // have separate lists for communities where user is a member of and user is not member of
            let joinedList = [];
            let discoverList = [];

            for (let comm of allCommunities) {
                // check if user is either member or admin
                let memberEntry = (comm.members || []).find(m => m.uname === currentUname);
                let isMember = !!memberEntry || (comm.admin === currentUname);

                let joinedTimeNum = memberEntry ? new Date(memberEntry.joinedAt || Date.now()).getTime() : 0;

                let commItem = {
                    communityID: comm.communityID,
                    communityName: comm.communityName,
                    admin: comm.admin,
                    description: comm.description || "",
                    pfp: comm.pfp || null,
                    memberCount: (comm.members || []).length,
                    initials: comm.communityName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase(),
                    joinedAtTimeNum: joinedTimeNum,
                    isActiveCommunity: targetCommunityID === comm.communityID
                };

                // organize the communities
                if (isMember) {
                    joinedList.push(commItem);
                } else {
                    discoverList.push(commItem);
                }
            }

            // most recently joined communities on top (for the ones part of ofc)
            joinedList.sort((a, b) => b.joinedAtTimeNum - a.joinedAtTimeNum);

            let activeCommunity = null;
            let communityPosts = [];

            // get info of community when selected
            if (targetCommunityID) {
                let foundComm = await Community.findOne({ communityID: targetCommunityID }).populate('posts');
                if (foundComm) {
                    let memberEntry = (foundComm.members || []).find(m => m.uname === currentUname);
                    let isMember = !!memberEntry || (foundComm.admin === currentUname);
                    let hasRequested = (foundComm.joinRequests || []).some(r => r.uname === currentUname);

                    activeCommunity = {
                        communityID: foundComm.communityID,
                        communityName: foundComm.communityName,
                        admin: foundComm.admin,
                        description: foundComm.description,
                        pfp: foundComm.pfp || null,
                        guidelines: (foundComm.guidelines && foundComm.guidelines.length > 0)
                            ? foundComm.guidelines
                            : ["Be chill", "Be cool", "Dont be trash"],
                        guidelinesText: (foundComm.guidelines && foundComm.guidelines.length > 0)
                            ? foundComm.guidelines.join('\n')
                            : "Be chill\nBe cool\nDont be trash",
                        memberCount: (foundComm.members || []).length,
                        isAdmin: foundComm.admin === currentUname,
                        isMember: isMember,
                        hasRequested: hasRequested,
                        membersList: (foundComm.members || []).map(m => ({
                            uname: m.uname,
                            isAdminUser: m.uname === foundComm.admin
                        })),
                        joinRequests: foundComm.joinRequests || []
                    };
                    
                    if (isMember) {
                        const activeCommPosts = (foundComm.posts || [])
                            .filter(post => !post.isDeleted && !post.isDraft)
                            .sort((a, b) => new Date(b.postTime) - new Date(a.postTime));

                        const enrichedCommPosts = await postController.enrichPostsWithInteractions(activeCommPosts, currentUname);

                        const authorUnames = [...new Set(enrichedCommPosts.map(p => p.uname).filter(Boolean))];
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

                        communityPosts = enrichedCommPosts.map(post => {
                            const authorInfo = authorMap.get(post.uname) || {};
                            return {
                                ...post,
                                pfp: post.pfp || authorInfo.pfp || '/img/pfps/jmat.jpg',
                                fName: post.fName || authorInfo.fName || '',
                                lName: post.lName || authorInfo.lName || '',
                                communityName: foundComm.communityName
                            };
                        });
                    }
                }
            }

            // current user stuff 
            const currentUserObj = {
                uname: currentUser.uname,
                fName: currentUser.fName,
                lName: currentUser.lName,
                pfp: currentUser.pfp || '/img/pfps/jmat.jpg'
            };

            // load the page with all these stuff
            return response.render('community', {
                currentUser: currentUserObj,
                isOptionsTab: activeTab === 'options',
                activeCommunity: activeCommunity,
                communityPosts: communityPosts,
                hasActiveCommunity: !!activeCommunity,
                joinedCommunities: joinedList,
                discoverCommunities: discoverList
            });

        } catch (err) {
            console.error('Error loading community page:', err);
            return response.redirect('/index');
        }
    },

    /*
        postCreateCommunity
            - creates a new community and added to the database
    */

    postCreateCommunity: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityName, communityID, description } = request.body;

        if (!currentUname) {
            return response.redirect('/login');
        }

        if (!communityName || !communityID) {
            console.log("Missing community name or ID!");
            return response.redirect('/community?tab=options');
        }

        try {
            // gotta have unique id kinda like username since its the primary key #INFOM
            const existing = await Community.findOne({ communityID: communityID.trim() });
            if (existing) {
                console.log("Community ID already exists:", communityID);
                return response.redirect('/community?tab=options');
            }

            // creating the stuff for community databsae
            const newCommunity = new Community({
                communityID: communityID.trim(),
                communityName: communityName.trim(),
                admin: currentUname,
                description: description ? description.trim() : "",
                members: [{ uname: currentUname, joinedAt: new Date() }],
                posts: []
            });

            // add to database
            await newCommunity.save();
            console.log("Community added to the database"); // confirm gets added

            return response.redirect('/community?id=' + communityID);

        } catch (err) {
            console.error('DETAILED ERROR creating community:', err);
            return response.redirect('/community');
        }
    },

    /*
        postJoinCommunity
            - current user sends a request to join the community 
            - adds the user to the join requests of community in the database
    */

    postJoinCommunity: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var communityID = request.body.communityID;

        if (!currentUname || !communityID) return response.redirect('/login');

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm) {
                const alreadyMember = (comm.members || []).some(m => m.uname === currentUname);
                const alreadyRequested = (comm.joinRequests || []).some(r => r.uname === currentUname);
                if (!alreadyMember && !alreadyRequested) {
                    await Community.updateOne(
                        { communityID: communityID },
                        { $push: { joinRequests: { uname: currentUname, requestedAt: new Date() } } }
                    );
                }
            }
            return response.redirect('/community?id=' + communityID + '&tab=options');
        } catch (err) {
            console.error('Error requesting to join community:', err);
            return response.redirect('/community');
        }
    },

    /*
        postLeaveCommunity
            - current user leaves the community 
            - removes the current user from the member list of the community
    */

    postLeaveCommunity: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var communityID = request.body.communityID;

        if (!currentUname || !communityID) return response.redirect('/login');

        try {
            await Community.updateOne(
                { communityID: communityID },
                { $pull: { members: { uname: currentUname } } }
            );
            return response.redirect('/community?tab=communities');
        } catch (err) {
            console.error('Error leaving community:', err);
            return response.redirect('/community');
        }
    },

    /*
        postEditCommunity
            - allow community admin to edit details regarding the community
            - updates the details of a community in the database
    */

    postEditCommunity: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityID, communityName, description, guidelines } = request.body;

        if(!currentUname){
            return response.redirect('/login');
        }

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm && comm.admin === currentUname) {
                const parsedGuidelines = (guidelines || '')
                    .split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);

                await Community.updateOne(
                    { communityID: communityID },
                    {
                        $set: {
                            communityName: communityName.trim(),
                            description: (description || '').trim(),
                            guidelines: parsedGuidelines
                        }
                    }
                );
            }
            return response.redirect('/community?&id=' + communityID);
        } catch (err) {
            console.error('Error editing community:', err);
            return response.redirect('/community');
        }
    },

    /*
        postUpdateCommunityPfp
            - allows the community admin to change the display photo of the community
            - updates the community's display photo in the database
    */

    postUpdateCommunityPfp: async function (req, res) {
        try {
            const uname = req.session && req.session.uname;
            const { communityID, pfp } = req.body;

            if(!uname){
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }

            const comm = await Community.findOne({ communityID: communityID });

            if (!comm || comm.admin !== uname) {
                return res.status(403).json({ success: false, message: 'Unauthorized.' });
            }

            comm.pfp = pfp;
            await comm.save();

            return res.json({ success: true, pfp: comm.pfp });
        } catch (err) {
            console.error('Error updating community picture:', err);
            return res.status(500).json({ success: false, message: 'Failed to update community picture.' });
        }
    },

    /*
        postCreateCommunityPost
            - allow community members to create posts within the Community
            - creates a new post and added to the community database
    */

    postCreateCommunityPost: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityID, postTitle, postCaption } = request.body;

        if(!currentUname){
            return response.redirect('/login');
        }

        try {
            const newPost = new Post({
                uname: currentUname,
                community: communityID,
                postTitle: postTitle,
                postCaption: postCaption,
                postTime: new Date()
            });
            await newPost.save();

            // links the post to the community document
            await Community.updateOne(
                { communityID: communityID },
                { $push: { posts: newPost._id } }
            );

            return response.redirect('/community?uname=' + currentUname + '&id=' + communityID);
        } catch (err) {
            console.error('Error posting in community:', err);
            return response.redirect('/community?uname=' + currentUname);
        }
    },


    /*
        postAcceptMember
            - allow admin to accept a join request from other users to the Community
            - deletes the requesting user from the join request list and insert into the member list of the community
    */

    postAcceptMember: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityID, targetUname } = request.body;

        if(!currentUname){
            return response.redirect('/login');
        }

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm && comm.admin === currentUname) {
                await Community.updateOne(
                    { communityID: communityID },
                    {
                        $pull: { joinRequests: { uname: targetUname } },
                        $push: { members: { uname: targetUname, joinedAt: new Date() } }
                    }
                );
            }
            return response.redirect('/community?id=' + communityID);
        } catch (err) {
            console.error('Error accepting member:', err);
            return response.redirect('/community');
        }
    },

    /*
        postRejectMember
            - allow admin to reject a join request from other users to the community
            - deletes the requesting user from the join request list
    */

    postRejectMember: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityID, targetUname } = request.body;

        if(!currentUname){
            return response.redirect('/login');
        }

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm && comm.admin === currentUname) {
                await Community.updateOne(
                    { communityID: communityID },
                    { $pull: { joinRequests: { uname: targetUname } } }
                );
            }
            return response.redirect('/community?&id=' + communityID);
        } catch (err) {
            console.error('Error rejecting member:', err);
            return response.redirect('/community');
        }
    },

    /*
        postKickMember
            - allow admin to remove a user from their community
            - deletes the chosen user from the member list
    */

    postKickMember: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityID, targetUname } = request.body;

        if(!currentUname){
            return response.redirect('/login');
        }

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm && comm.admin === currentUname && targetUname !== currentUname) {
                await Community.updateOne(
                    { communityID: communityID },
                    { $pull: { members: { uname: targetUname } } }
                );
            }
            return response.redirect('/community?&id=' + communityID);
        } catch (err) {
            console.error('Error kicking member:', err);
            return response.redirect('/community');
        }
    },

    /*
        postDeleteCommunity
            - allow admin to delete a community entirely
            - deletes the community from the database
    */

    postDeleteCommunity: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var { communityID } = request.body;

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm && comm.admin === currentUname) {
                if (comm.posts && comm.posts.length > 0) {
                    await Post.deleteMany({ _id: { $in: comm.posts } });
                }
                await Community.deleteOne({ communityID: communityID });
            }
            return response.redirect('/community?tab=communities');
        } catch (err) {
            console.error('Error deleting community:', err);
            return response.redirect('/community');
        }
    },

    /*
        editCommunityPost
            - allow users to edit their own posts within the Community
            - update the chosen post
    */

    editCommunityPost: async function (req, res) {
        try {
            const uname = req.session && req.session.uname;

            if(!uname){
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }

            const { postTitle, postCaption } = req.body;
            const post = await Post.findOne({ postID: req.params.postID, uname: uname });

            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            post.postTitle = (postTitle || '').trim();
            post.postCaption = (postCaption || '').trim();
            await post.save();

            return res.json({ success: true, post: post });
        } catch (err) {
            console.error('Error editing community post:', err);
            return res.status(500).json({ success: false, message: 'Failed to edit post.' });
        }
    },

    /*
        deleteCommunityPost
            - allow users to delete their own posts within the community
            - delete the post from the community post list
    */

    deleteCommunityPost: async function (req, res) {
        try {
            const uname = req.session && req.session.uname;

            if(!uname){
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }

            const post = await Post.findOne({ postID: req.params.postID });

            if (!post) {
                return res.status(404).json({ success: false, message: 'Post not found.' });
            }

            const comm = await Community.findOne({ communityID: post.community });
            const isAdmin = comm && comm.admin === uname;

            if (post.uname !== uname && !isAdmin) {
                return res.status(403).json({ success: false, message: 'Unauthorized.' });
            }

            await Community.updateOne(
                { communityID: post.community },
                { $pull: { posts: post._id } }
            );

            if (post.uname === uname) {
                post.isDeleted = true;
                post.deletedAt = new Date();
                await post.save();
            } else {
                await Post.deleteOne({ _id: post._id });
                await Comment.deleteMany({ postID: post.postID });
            }

            return res.json({ success: true });
        } catch (err) {
            console.error('Error deleting community post:', err);
            return res.status(500).json({ success: false, message: 'Failed to delete post.' });
        }
    }
};
module.exports = communityController;