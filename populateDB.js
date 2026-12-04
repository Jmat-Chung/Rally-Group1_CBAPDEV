require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const Comment = require('./models/commentModel');
const Community = require('./models/communityModel');
const Convo = require('./models/convoModel');
const Court = require('./models/courtModel');
const Match = require('./models/matchesModel');
const Message = require('./models/messageModel');
const Post = require('./models/postModel');
const Practice = require('./models/practicesModel');
const User = require('./models/userModel');

const MONGO_URI = 'mongodb://127.0.0.1:27017/rallydb';
const SEED_DIR = path.join(__dirname, 'populate');

/**
 * Recursively converts MongoDB Compass Extended JSON types ($oid, $date)
 * into standard JS/Mongoose values so exported JSON files work seamlessly.
 */
function normalizeExtendedJSON(value) {
    if (Array.isArray(value)) {
        return value.map(normalizeExtendedJSON);
    }
    if (value && typeof value === 'object') {
        if (typeof value.$oid === 'string') {
            return value.$oid;
        }
        if (value.$date !== undefined) {
            if (typeof value.$date === 'object' && value.$date.$numberLong) {
                return new Date(Number(value.$date.$numberLong));
            }
            return new Date(value.$date);
        }
        const cleaned = {};
        for (const [key, val] of Object.entries(value)) {
            cleaned[key] = normalizeExtendedJSON(val);
        }
        return cleaned;
    }
    return value;
}

function readJSON(filename) {
    const filePath = path.join(SEED_DIR, filename);
    if (!fs.existsSync(filePath)) {
        console.warn(`[WARN] Seed file not found: ${filePath}. Skipping...`);
        return [];
    }
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(rawData);
    return normalizeExtendedJSON(parsed);
}

async function ensureCourtIDIndexClean() {
    const courtsCol = mongoose.connection.collection('courts');
    const exists = await mongoose.connection.db.listCollections({ name: 'courts' }).toArray();
    if (!exists.length) return;

    const indexes = await courtsCol.indexes();
    const hasCourtIDIndex = indexes.some((idx) => idx.name === 'courtID_1');
    if (hasCourtIDIndex) {
        await courtsCol.dropIndex('courtID_1');
    }
}

async function populateDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB:', MONGO_URI);

        // remove old data (if any)
        await Promise.all([
            Message.deleteMany({}),
            Convo.deleteMany({}),
            Comment.deleteMany({}),
            Post.deleteMany({}),
            Community.deleteMany({}),
            Court.deleteMany({}),
            Match.deleteMany({}),
            Practice.deleteMany({}),
            User.deleteMany({})
        ]);
        await ensureCourtIDIndexClean();
        console.log('Cleared existing collections.');

        // load new data

        // users
        const usersData = readJSON('users.json');
        const insertedUsers = await User.insertMany(usersData);
        console.log(`Inserted ${insertedUsers.length} users.`);

        const userLookup = new Map();
        insertedUsers.forEach((u) => {
            if (u.username) userLookup.set(u.username, u._id);
            if (u.uname) userLookup.set(u.uname, u._id);
            if (u.email) userLookup.set(u.email, u._id);
        });
        const fallbackUserId = insertedUsers[0]?._id;
        const resolveUser = (ref) => userLookup.get(ref) || fallbackUserId;
        const fallbackUname = insertedUsers[0]?.uname || insertedUsers[0]?.username || 'player1';

        // courts
        const courtsData = readJSON('courts.json');
        const preparedCourts = courtsData.map((court, idx) => ({
            ...court,
            courtID: court.courtID || `court_${idx + 1}_${Date.now()}`
        }));
        const insertedCourts = await Court.insertMany(preparedCourts);
        console.log(`Inserted ${insertedCourts.length} courts.`);

        // communities
        const communitiesData = readJSON('communities.json');
        const preparedCommunities = communitiesData.map((community) => ({
            ...community,
            creator: community.creator ? resolveUser(community.creator) : fallbackUserId,
            members: Array.isArray(community.members)
                ? community.members.map((m) => {
                    if (m && typeof m === 'object' && m.uname) {
                        return {
                            uname: m.uname,
                            joinedAt: m.joinedAt ? new Date(m.joinedAt) : new Date(),
                            ...(m._id ? { _id: m._id } : {})
                        };
                    }
                    const unameStr = typeof m === 'string' ? m : fallbackUname;
                    return {
                        uname: unameStr,
                        joinedAt: new Date()
                    };
                })
                : fallbackUname
                    ? [{ uname: fallbackUname, joinedAt: new Date() }]
                    : [],
            joinRequests: Array.isArray(community.joinRequests)
                ? community.joinRequests.map((req) => {
                    if (req && typeof req === 'object' && req.uname) {
                        return {
                            uname: req.uname,
                            requestedAt: req.requestedAt ? new Date(req.requestedAt) : new Date(),
                            ...(req._id ? { _id: req._id } : {})
                        };
                    }
                    const unameStr = typeof req === 'string' ? req : fallbackUname;
                    return {
                        uname: unameStr,
                        requestedAt: new Date()
                    };
                })
                : []
        }));
        const insertedCommunities = await Community.insertMany(preparedCommunities);
        console.log(`Inserted ${insertedCommunities.length} communities.`);

        // posts
        const postsData = readJSON('posts.json');
        const preparedPosts = postsData.map((post) => ({
            ...post,
            ...(post.author !== undefined
                ? { author: mongoose.isValidObjectId(post.author) ? post.author : resolveUser(post.author) }
                : {})
        }));
        const insertedPosts = await Post.insertMany(preparedPosts);
        console.log(`Inserted ${insertedPosts.length} posts.`);

        // comments
        const commentsData = readJSON('comments.json');
        const preparedComments = commentsData
            .map((comment, idx) => ({
                ...comment,
                ...(comment.author !== undefined
                    ? { author: mongoose.isValidObjectId(comment.author) ? comment.author : resolveUser(comment.author) }
                    : {}),
                post: mongoose.isValidObjectId(comment.post)
                    ? comment.post
                    : insertedPosts[idx % insertedPosts.length]?._id
            }))
            .filter((c) => c.post);
        const insertedComments = await Comment.insertMany(preparedComments);
        console.log(`Inserted ${insertedComments.length} comments.`);

        // convos
        const convosData = readJSON('convos.json');
        const preparedConvos = convosData.map((convo) => ({
            ...convo,
            participants: Array.isArray(convo.participants)
                ? convo.participants.map((p) => (mongoose.isValidObjectId(p) ? p : resolveUser(p)))
                : insertedUsers.slice(0, 2).map((u) => u._id)
        }));
        const insertedConvos = await Convo.insertMany(preparedConvos);
        console.log(`Inserted ${insertedConvos.length} conversations.`);

        // messages
        const messagesData = readJSON('messages.json');
        const preparedMessages = messagesData
            .map((msg, idx) => ({
                ...msg,
                ...(msg.sender !== undefined
                    ? { sender: mongoose.isValidObjectId(msg.sender) ? msg.sender : resolveUser(msg.sender) }
                    : {}),
                convo: mongoose.isValidObjectId(msg.convo)
                    ? msg.convo
                    : insertedConvos[idx % insertedConvos.length]?._id
            }))
            .filter((m) => m.convo);
        const insertedMessages = await Message.insertMany(preparedMessages);
        console.log(`Inserted ${insertedMessages.length} messages.`);

        // matches
        const matchesData = readJSON('matches.json');
        const preparedMatches = matchesData.map((match) => ({
            ...(match._id ? { _id: match._id } : {}),
            uname: match.uname || fallbackUname,
            opponent: match.opponent,
            score: match.score,
            result: match.result,
            date: match.date ? new Date(match.date) : new Date()
        }));
        const insertedMatches = await Match.insertMany(preparedMatches);
        console.log(`Inserted ${insertedMatches.length} matches.`);

        // practices
        const practicesData = readJSON('practices.json');
        const preparedPractices = practicesData.map((practice) => ({
            ...(practice._id ? { _id: practice._id } : {}),
            uname: practice.uname || fallbackUname,
            drill: practice.drill,
            duration: Number(practice.duration),
            accuracy: Number(practice.accuracy),
            date: practice.date ? new Date(practice.date) : new Date()
        }));
        const insertedPractices = await Practice.insertMany(preparedPractices);
        console.log(`Inserted ${insertedPractices.length} practices.`);

        console.log('\nDatabase population complete! Run: node server.js');
    } catch (error) {
        console.error('Error populating database:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

populateDB();