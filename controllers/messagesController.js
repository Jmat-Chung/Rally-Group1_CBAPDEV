const db = require('../models/db.js');
const Convo = require('../models/convoModel.js');
const Message = require('../models/messageModel.js');

const messagesController = {

    /*
        getMessages
            - loads messages tab
			- reads the current user and finds all convos that the current user is present in
    */

    getMessages: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var targetUname = request.query.to;
        var activeTab = request.query.tab || 'messages';

        if (!currentUname) {
            return response.redirect('/login');
        }

        try {
            const currentUser = await db.findOne('users', { uname: currentUname });
            if (!currentUser) {
                return response.redirect('/login');
            }

            const friends = currentUser.friends || [];
            // grab all convo in the database where current user is a part of
            let conversations = await Convo.find({ users: currentUname });

            // segregation
            let chatList = [];
            let requestList = [];

            for (let convo of conversations) {
                
                let otherUname = convo.users.find(u => u !== currentUname);
                if (!otherUname) continue;

                let otherUser = await db.findOne('users', { uname: otherUname });
                if (!otherUser) continue;

                let lastMessageTimeNum = 0;
                let lastMessagePreview = "No messages yet";

                if (convo.messages && convo.messages.length > 0) {
                    const lastMsg = await Message.findOne({ 
                        messageID: { $in: convo.messages } 
                    }).sort({ messageTime: -1 });

                    if (lastMsg) {
                        lastMessagePreview = lastMsg.messageContent;
                        lastMessageTimeNum = new Date(lastMsg.messageTime).getTime();
                    }
                }

                let chatItem = {
                    uname: otherUser.uname,
                    fName: otherUser.fName,
                    lName: otherUser.lName,
                    pfp: otherUser.pfp || '/img/pfps/jmat.jpg',
                    lastMessage: lastMessagePreview,
                    lastMessageTimeNum: lastMessageTimeNum,
                    isActiveChat: targetUname === otherUser.uname
                };

                // convos go to request if the other person doesnt follow u back
                const requestSent = currentUser.requestSent || [];
                const isFriend = friends.includes(otherUname);
                const hasInitiated = requestSent.includes(otherUname);

                // sorting 
                if (isFriend || hasInitiated) {
                    chatList.push(chatItem);
                } else {
                    requestList.push(chatItem);
                }
            }

            // most recent to the top
            chatList.sort((a, b) => b.lastMessageTimeNum - a.lastMessageTimeNum);
            requestList.sort((a, b) => b.lastMessageTimeNum - a.lastMessageTimeNum);

            let activeTargetUser = null;
            let messages = [];

            if (targetUname) {
                activeTargetUser = await db.findOne('users', { uname: targetUname });
                if (activeTargetUser) {
                    activeTargetUser = {
                        ...activeTargetUser.toObject ? activeTargetUser.toObject() : activeTargetUser,
                        pfp: activeTargetUser.pfp || '/img/pfps/jmat.jpg'
                    };
                    let convo = conversations.find(c => c.users.includes(targetUname));
                    if (convo && convo.messages && convo.messages.length > 0) {
                        let rawMessages = await Message.find({ 
                            messageID: { $in: convo.messages } 
                        }).sort({ messageTime: 1 });

                        messages = rawMessages.map(msg => {
                            const msgObj = msg.toObject ? msg.toObject() : msg;
                            const isFollowNotice = Boolean(msgObj.isSystem) ||
                                /^.+ followed .+( back)?!$/.test(msgObj.messageContent || '');
                            msgObj.isSent = (msgObj.senderID === currentUname);
                            msgObj.canEdit = msgObj.isSent && !isFollowNotice;
                            msgObj.formattedTime = new Date(msgObj.messageTime).toLocaleTimeString([], {
                                hour: 'numeric',
                                minute: '2-digit'
                            });
                            return msgObj;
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
            response.render('messages', {
                currentUser: currentUserObj,
                chatList: chatList,
                requestList: requestList,
                isRequestsTab: activeTab === 'requests',
                activeTargetUser: activeTargetUser,
                messages: messages,
                hasActiveChat: !!activeTargetUser
            });

        } catch (err) {
            console.error('Error loading messages page:', err);
            response.redirect('/index');
        }
    },

    /*
        postSendMessage
            - send a message to the current convo
			- creates a new message in the convo
    */

    postSendMessage: async function (request, response) {
        var currentUname = request.session && request.session.uname;
        var targetUname = request.body.targetUname;
        var content = request.body.content;

        if (!currentUname || !targetUname || !content) {
            return response.status(!currentUname ? 401 : 400).json({ success: false, error: !currentUname ? 'Unauthorized' : 'Missing required fields' });
        }

        try {
            // find current convo
            let convo = await Convo.findOne({
                users: { $all: [currentUname, targetUname] }
            });

            let convoID;
            if (!convo) {
                convoID = 'convo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
                convo = new Convo({
                    convoID: convoID,
                    users: [currentUname, targetUname],
                    messages: []
                });
                await convo.save();
            } else {
                convoID = convo.convoID;
            }

            // store the message in database
            const messageID = 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
            const newMessage = new Message({
                messageID: messageID,
                convoID: convoID,
                senderID: currentUname,
                messageContent: content,
                messageTime: new Date()
            });

            await newMessage.save();

            // in the messages array of the convo model it gets added yes
            convo.messages.push(messageID);
            await convo.save();

            // successful databasing congratulations
            response.status(200).json({ success: true, message: newMessage });
        } catch (err) {
            console.error('Error sending message:', err);
            response.status(500).json({ success: false, error: 'Server error' });
        }
    },

    /*
        editMessage
            - edits a message sent by the user
			- reads and updates a message in the database
    */

    editMessage: async function(req, res) {
        try {
            const currentUname = req.session && req.session.uname;

            if(!currentUname){
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }

            const existingMsg = await Message.findOne({
                messageID: req.params.messageID,
                senderID: currentUname
            });

            if (!existingMsg) {
                return res.status(404).json({ success: false, message: 'Message not found.' });
            }

            const isFollowNotice = Boolean(existingMsg.isSystem) ||
                /^.+ followed .+( back)?!$/.test(existingMsg.messageContent || '');

            if (isFollowNotice) {
                return res.status(403).json({ success: false, message: 'Follow notifications cannot be edited.' });
            }

            existingMsg.messageContent = req.body.content;
            await existingMsg.save();

            res.json({ success: true, message: existingMsg });
        } catch (err) {
            console.error(err);
            res.status(500).json({success: false});
        }
    },

    /*
        deleteMessage
            - deletes a message sent by user
			- deletes one message and updates the corresponding convo
    */
    
    //recycle editMessage and just change the mongoose func
    deleteMessage: async function(req, res) {
        try {
            const currentUname = req.session && req.session.uname;
            if(!currentUname){
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }

            const message = await Message.findOneAndDelete({
                messageID: req.params.messageID,
                senderID: currentUname
            });

            if(!message)
                return res.status(404).json({ success: false });

            await Convo.updateOne(
                { convoID: message.convoID },
                { $pull: { messages: message.messageID } }
                
            );

            res.json({ success: true });
        } catch (err) {
            console.error(err);
            res.status(500).json({success: false});
        }
    }
};

module.exports = messagesController;