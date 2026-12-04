# Rally-Group1_CBAPDEV

CBAPDEV
Rally
Group # 1
Members:
Chung, Josh Matthew A.
Nomoto, Shintaroh
Ricalde, Jhobert Alfonso V.
Vasco, Victor Gerald N.



Rally is a web-based pickleball learning, progress-tracking, and community platform designed to help beginners build fundamentals at their own pace while giving experienced players a place to log matches and drills, discover nearby courts, and connect with other players and coaches.



SETUP & LOCAL RUN INSTRUCTIONS

1. Install dependencies
	
	npm install

2. Configure environment variables
	Create a .env file in the project root with your server, session, and MongoDB Atlas credentials:

	PORT = 3000
	SECRET = <your session secret>
	DB_USER = <your mongodb atlas username>
	DB_PW = = <your mongodb atlas password>
	DB_CLUSTER = = <your mongodb cluster>
	DB_NAME = = <your database name>

3. Start the server
	Deploy your web server through Render.

4. Open the application
	Visit http://localhost:3000 in your browser.


MongoDB Atlas + Render DEPLOYMENT INSTRUCTIONS

1. Setup MongoDB Atlas
	- Create a cluster and database user in MongoDB Atlas.
	- Under Network Access, allow connections from your Render service (or 0.0.0.0/0 if needed for dynamic outbound IPs).

2. Create a Web Service on Render
	- Connect your public GitHub repository to Render.
	- Set the Build Command to:

		npm install

	- Set the Start Command to: 
	
		node server.js

3. Add Environment Variables on Render
	Under Environment tab, configure
	- PORT
	- SECRET
	- DB_USER
	- DB_PW
	- DB_CLUSTER
	- DB_NAME

4. Deploy
	Deploy the service and observe the Render logs.



PROJECT OVERVIEW



Challenge
Beginners often have difficulties with practicing new sports. They would have to pay for classes, play with experienced people or watch tutorials online. While these options are available, it is difficult to learn just from watching videos as most people need an interactive medium or need to experience the sport first-hand to learn. It is also a challenge to practice against experienced players as not everyone learns the sport at the same pace. To counter these problems, an application for pickleball will be developed which will allow players to learn different lessons, track their progress, and socialize with other pickleball players whether new or experienced.

Users, Stakeholders, Beneficiaries
Individuals who are interested in learning the basic concepts and rules of pickleball and/or those who are experienced and looking to track progress and socialize with fellow players.

Importance
Beginners need an interactive way to learn pickleball at their own pace. A learning application can provide practice lessons, progress tracking, and a socializing platform  without requiring users to pay for classes or play against experienced players. Beginners might feel discouraged and struggle to understand the rules or techniques of the sport.



Current Practices & Existing Solutions
Currently, there are existing pickleball applications that focus on court finding, booking reservations, scheduling games, or analyzing competitive match footage. However, the social media and educational aspects of pickleball is still in its early stages at the moment due to players not having a singular app to learn the sport, show their progress and connect with the community. This leaves us with an opportunity for improvement because existing apps lack features such as post sharing, posting personal statistics, direct messaging, and community progress, leading to players not having a singular place to connect and show their progress. The table below showcases the existing applications, their features, and differences with our proposed application. 

Appropriateness of a Web-Based Solution
A web-based system can help address the social aspect of this challenge by providing a centralized learning and social-media & learning application for the pickleball community. By using this platform, it eliminates the need for switching to different applications for each purpose. In this system, it will include social media features such as user profiles, activity feeds, posting of pictures/videos, direct messaging, skill progression/statistics, and a VR learning tab. This allows players to track their progress, gain insight from the community, socialize with other players, and learn more in the process.

Description of the Web Application
The proposed web application is a one-stop pickleball related application. The application has a social or community aspect, while also able to track progress in skill development and consistency. The social aspect of the application works similar to how other social media platforms do. Users can add friends, create groups, publish photos, videos, or just text, and join communities. However, each profile is not just limited to these features. Users can also track progress from the lessons feature which demonstrates techniques and basic skills using VR videos to be able to simulate the lessons despite not being on court. 

Specifically, some of the features included are as follows:
User Account - The proposed application will allow the users to have a personal account, which grants them access to create, view and interact with other posts.
User Profile - The proposed application will allow the users to create a user profile, wherein they can customize their information such as profile picture, name, location (optional), and bio for other users to see.
Log-in - The proposed application will allow the users to log in their accounts from any device.
Log-out - The proposed application will allow the users to log out of their accounts from any device.
Register - The proposed application will allow the users to create their personal accounts. 
Search - The proposed application will allow the users to search for other users’ accounts, communities to join, available nearby pickleball courts, and coaches to hire. 
Lessons - The proposed application will have a selection of different lessons wherein it shows detailed information on how to perform a certain skill. Furthermore to enhance the immersion into the lesson, VR videos will be implemented so users may experience an experienced player's POV of how to perform the said skill.
Statistics - The proposed application will allow users to log their statistics in both matches (scores, opponents, etc.) and training (wall drills time performed, serving practice accuracy, etc.).

CRUD Operations (Create - Read - Update - Delete)

USER ACCOUNT
Create Account - Users can register a personal account using email.
Read Account (Log-in/Log-out) - Registered users can securely log-in and log-out of their account.
Delete - Users can permanently delete their account and all existing data from the platform.

PROFILE
Create Profile - User can create a personal profile
Read/View Profile - Users can view their own profile such as personal details, statistics, and rating.
Update Profile - Users can update their personal information in their profile.
Delete Profile - Users can permanently delete their profile from the application.

POST
Create Post - Users can create a draft and publish public posts containing text, images, and video clips showcasing game/practice highlights.
Read/View Post - Users can view their own posts as well as other people’s posts through scrolling down the social tab. 
Update Post - Users can edit their existing posts by changing the content, adding media, or removing information. 
Delete Post - Users can permanently or temporarily delete existing posts from their profile. 

VR LESSONS & SKILL PROGRESS
Read/View Lesson - Users can view available lessons in the lesson tab.
Update Progress - As users complete lessons and record drills, the application updates their mastery status, lesson completion time, and skill proficiency. 

SEARCH
Read - Users can search for other players and community groups.

GROUP/COMMUNITY
Create Group - Users can create groups.
Read Group - Users can view their own and other groups.
Update Group - Users can accept other people into their group. Users can also join other groups.
Delete Group - Users can remove people from their own groups, be removed from other groups, leave other groups, and delete their own group.

MESSAGING & COMMUNICATION
Create Message - Users can make direct message conversations or group chats with connected friends
Read Message - Users can view chat history and inbox conversations in the messaging tab.
Update Message - Users can edit recently sent messages.
Delete - Users can delete messages or chat threads from their private inbox.

STATISTICS
Create Stats - Users can publish their stats from the lessons or drills they have accomplished.
Read Stats - Users can view their stats and the stats of other users that were published.
Delete Stats - Users can remove stats from their profile.