const db = require('../models/db.js');

const lessonsController = {

	/*
        getLessons
            - loads the lesson page
			- reads from user
    */

	getLessons: async function (request, response) {
		const uname = request.session && request.session.uname;

		// Default structure if visiting without ?uname
		const defaultProgress = {
			lesson1: 0,
			lesson2: 0,
			lesson3: 0,
			lesson4: 0,
			lesson5: 0
		};

		try {
			let user = null;
			if (uname) {
				user = await db.findOne('users', { uname: uname });
			}

			const rawProgress = (user && user.lessonProgress) ? user.lessonProgress : defaultProgress;

			// Helper to compute display values per lesson (4 chapters = 25% each)
			const buildLessonStats = (maxChapter) => {
				const safeChapter = Math.min(4, Math.max(0, Number(maxChapter) || 0));
				const percent = safeChapter * 25;
				return {
					maxChapter: safeChapter,
					percent: percent,
					isCompleted: percent === 100,
					isInProgress: percent > 0 && percent < 100,
					isNotStarted: percent === 0
				};
			};

			const lessons = {
				lesson1: buildLessonStats(rawProgress.lesson1),
				lesson2: buildLessonStats(rawProgress.lesson2),
				lesson3: buildLessonStats(rawProgress.lesson3),
				lesson4: buildLessonStats(rawProgress.lesson4),
				lesson5: buildLessonStats(rawProgress.lesson5)
			};

			const completedCount = Object.values(lessons).filter(l => l.isCompleted).length;

			response.render('lessons', {
				flag: Boolean(user),
				uname: user ? user.uname : '',
				fName: user ? user.fName : 'Guest',
				lName: user ? user.lName : '',
				pfp: (user && user.pfp) ? user.pfp : './img/pfps/jmat.jpg',
				lessons: lessons,
				completedCount: completedCount
			});
		} catch (err) {
			console.error('Error loading lessons page:', err);
			response.render('lessons');
		}
	},

	/*
        updateLessonProgress
            - changes a users progress on a certain lesson
			- updates lesson on user
    */

	updateLessonProgress: async function (request, response) {
		const uname = request.session && request.session.uname;
		const { lessonKey, chapter } = request.body;
		const validLessons = ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5'];
		const targetChapter = Number(chapter);

		if(!uname){
			return response.status(401).json({
				success: false,
				message: 'Unauthorized'
			});
		}

		if (!validLessons.includes(lessonKey) || isNaN(targetChapter) || targetChapter < 1 || targetChapter > 4) {
			return response.status(400).json({ success: false, message: 'Invalid lesson progress payload.' });
		}

		try {
			const user = await db.findOne('users', { uname: uname });
			if (!user) {
				return response.status(404).json({ success: false, message: 'User not found.' });
			}

			const currentProgress = user.lessonProgress || {
				lesson1: 0,
				lesson2: 0,
				lesson3: 0,
				lesson4: 0,
				lesson5: 0
			};

			const previousChapter = Number(currentProgress[lessonKey]) || 0;

			// Only advance progress if the user opened a chapter further than before
			if (targetChapter > previousChapter) {
				currentProgress[lessonKey] = targetChapter;
				await db.updateOne(
					'users',
					{ uname: uname },
					{ $set: { [`lessonProgress.${lessonKey}`]: targetChapter } }
				);
			}

			const newMaxChapter = Math.max(previousChapter, targetChapter);
			const completedCount = validLessons.filter(k => (Number(currentProgress[k]) || 0) >= 4).length;

			return response.status(200).json({
				success: true,
				lessonKey: lessonKey,
				maxChapter: newMaxChapter,
				percent: newMaxChapter * 25,
				completedCount: completedCount
			});
		} catch (err) {
			console.error('Error updating lesson progress:', err);
			return response.status(500).json({ success: false, message: 'Failed to update lesson progress.' });
		}
	}
};

module.exports = lessonsController;