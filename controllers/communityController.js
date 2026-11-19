const db = require('../models/db.js');
const Community = require('../models/communityModel.js');
const Post = require('../models/postModel.js');

const communityController = {

	getCommunity: async function (request, response) {
		var currentUname = request.query.uname;
        var targetCommunityID = request.query.id;
        var activeTab = request.query.tab || 'communities';

		if(!currentUname){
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

                    activeCommunity = {
                        communityID: foundComm.communityID,
                        communityName: foundComm.communityName,
                        admin: foundComm.admin,
                        description: foundComm.description,
                        memberCount: (foundComm.members || []).length,
                        isAdmin: foundComm.admin === currentUname,
                        isMember: isMember,
                    };
                    communityPosts = (foundComm.posts || []).map(post => ({...post.toObject(),
                        communityName: foundComm.communityName
                    }));
                }
            }

            // current user stuff 
            const currentUserObj = {
                uname: currentUser.uname,
                fname: currentUser.fname,
                lname: currentUser.lname,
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

		} catch(err) {
			console.error('Error loading community page:', err);
            return response.redirect('/index');
		}
	},

    postCreateCommunity: async function (request, response) {
        var currentUname = request.query.uname;
        var { communityName, communityID, description } = request.body;

        if (!currentUname) {
            return response.redirect('/login');
        }

        if (!communityName || !communityID) {
            console.log("Missing community name or ID!");
            return response.redirect('/community?uname=' + currentUname + '&tab=options');
        }

        try {
            // gotta have unique id kinda like username since its the primary key #INFOM
            const existing = await Community.findOne({ communityID: communityID.trim() });
            if (existing) {
                console.log("Community ID already exists:", communityID);
                return response.redirect('/community?uname=' + currentUname + '&tab=options');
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

            return response.redirect('/community?uname=' + currentUname + '&id=' + newCommunity.communityID + '&tab=communities');

        } catch (err) {
            console.error('DETAILED ERROR creating community:', err); // <--- Look at this in your terminal
            return response.redirect('/community?uname=' + currentUname + '&tab=options');
        }
    },

    // joining a community
    postJoinCommunity: async function (request, response) {
        var currentUname = request.query.uname;
        var communityID = request.body.communityID;

        if (!currentUname || !communityID) return response.redirect('/login');

        try {
            await Community.updateOne(
                { communityID: communityID },
                { $push: { members: { uname: currentUname, joinedAt: new Date() } } }
            );
            return response.redirect('/community?uname=' + currentUname + '&id=' + communityID + '&tab=communities');
        } catch (err) {
            console.error('Error joining community:', err);
            return response.redirect('/community?uname=' + currentUname);
        }
    },

    // 2. leaving the community (removing from members list)
    postLeaveCommunity: async function (request, response) {
        var currentUname = request.query.uname;
        var communityID = request.body.communityID;

        if (!currentUname || !communityID) return response.redirect('/login');

        try {
            await Community.updateOne(
                { communityID: communityID },
                { $pull: { members: { uname: currentUname } } }
            );
            return response.redirect('/community?uname=' + currentUname + '&tab=communities');
        } catch (err) {
            console.error('Error leaving community:', err);
            return response.redirect('/community?uname=' + currentUname);
        }
    },

    // 3. for admin to edit the community stuff
    postEditCommunity: async function (request, response) {
        var currentUname = request.query.uname;
        var { communityID, communityName, description } = request.body;

        try {
            const comm = await Community.findOne({ communityID: communityID });
            if (comm && comm.admin === currentUname) {
                await Community.updateOne(
                    { communityID: communityID },
                    { $set: { communityName: communityName, description: description } }
                );
            }
            return response.redirect('/community?uname=' + currentUname + '&id=' + communityID);
        } catch (err) {
            console.error('Error editing community:', err);
            return response.redirect('/community?uname=' + currentUname);
        }
    },

    // creating a post in the community
    postCreateCommunityPost: async function (request, response) {
        var currentUname = request.query.uname;
        var { communityID, postTitle, postCaption } = request.body;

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
    }
};

module.exports = communityController;