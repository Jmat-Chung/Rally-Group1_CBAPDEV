const express = require('express');

const validation = require('../helpers/validation.js');


//const controller = require('../controllers/controller.js');
//const rallyController = require('../controllers/rallyController.js');
const loginController = require('../controllers/loginController.js');
const registerController = require('../controllers/registerController.js');
const successController = require('../controllers/successController.js');
const searchController = require('../controllers/searchController.js');
const messagesController = require('../controllers/messagesController.js');
const communityController = require('../controllers/communityController.js');
const lessonsController = require('../controllers/lessonsController.js');
const settingsController = require('../controllers/settingsController.js');
const profileController = require('../controllers/profileController.js');
const postController = require('../controllers/postController.js');
const editProfileController = require('../controllers/editProfileController.js');
const statisticsController = require('../controllers/statisticsController.js');
const logoutController = require('../controllers/logoutController.js');
const matchesController = require('../controllers/matchesController.js');
const practicesController = require('../controllers/practicesController.js');
const aboutController = require('../controllers/aboutController.js');

const app = express();

app.get('/', function (req, res) {res.redirect('/rally');});
app.get('/rally', function (req, res) {res.render('rally');});

app.get('/login', loginController.getLogin);
app.post('/login', validation.loginValidation(), loginController.postLogin);

app.post('/logout', logoutController.postLogout);

app.get('/password', loginController.getPassword);
app.post('/password', loginController.postPassword);

app.get('/register', registerController.getRegister);
app.post('/register', validation.registerValidation(), registerController.postRegister);

app.get('/success', successController.getIndex);
app.get('/about', aboutController.getAbout);

app.get('/search', searchController.getSearch);
app.get('/lessons', lessonsController.getLessons);
app.post('/lessons/progress', lessonsController.updateLessonProgress);


app.get('/settings', settingsController.getSettings);
app.post('/settings/apply-coach', settingsController.applyCoach);
app.post('/settings/delete-account', settingsController.deleteAccount);
app.get('/settings/about', settingsController.getAbout);

app.get('/profile', profileController.getProfile);
app.post('/update-pfp', profileController.updatePfp);
app.post('/delete-pfp', profileController.deletePfp);
app.post('/update-cover', profileController.updateCover);
app.post('/delete-cover', profileController.deleteCover);

// stats stuff
app.get('/statistics', statisticsController.getStatistics);
app.post('/statistics/match', matchesController.createMatch);
app.post('/statistics/practice', practicesController.createPractice);
app.post('/statistics/delete-match', matchesController.deleteMatch);
app.post('/statistics/delete-practice', practicesController.deletePractice);

// friend req stuff 
app.post('/connect', searchController.postConnect);
app.post('/accept-request', searchController.postAcceptRequest);


app.get('/edit-profile', editProfileController.getEditProfile);
app.post('/edit-profile', validation.editProfileValidation(), editProfileController.postEditProfile);

app.get('/profile/view', searchController.getViewProfile);

app.get('/messages', messagesController.getMessages);
app.post('/messages/send', messagesController.postSendMessage);
app.post('/messages/:messageID', messagesController.editMessage);
app.post('/messages/delete/:messageID', messagesController.deleteMessage);

app.get('/community', communityController.getCommunity);
app.post('/community/create', communityController.postCreateCommunity);
app.post('/community/join', communityController.postJoinCommunity);
app.post('/community/leave', communityController.postLeaveCommunity);
app.post('/community/edit', communityController.postEditCommunity);
app.post('/community/update-pfp', communityController.postUpdateCommunityPfp);

app.post('/community/accept', communityController.postAcceptMember);
app.post('/community/reject', communityController.postRejectMember);
app.post('/community/kick', communityController.postKickMember);
app.post('/community/delete', communityController.postDeleteCommunity);
app.post('/community/post/delete/:postID', communityController.deleteCommunityPost);

//posting stuffies
app.post('/index', postController.createPost);
app.get('/index', successController.getIndex);
app.get('/posts', postController.getPosts);

//edit, restore, and delete posts
app.post('/index/:postID', postController.editPost);
app.post('/index/:postID/restore', postController.restorePost);
app.post('/index/delete/:postID', postController.deletePost);

// likes, shares, and comments
app.post('/posts/:postID/like', postController.toggleLike);
app.post('/posts/:postID/share', postController.sharePost);
app.post('/posts/:postID/comments', postController.addComment);
app.post('/comments/:commentID', postController.editComment);
app.post('/comments/delete/:commentID', postController.deleteComment);

module.exports = app;