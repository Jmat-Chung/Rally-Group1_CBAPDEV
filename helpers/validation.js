const { check } = require('express-validator');

const validation = {

    registerValidation: function () {

        var validation = [

            check('email', 'Please enter a valid email address.')
                .isEmail(),

            check('password', 'Password should contain at least 8 characters.')
                .isLength({ min: 8 }),

            check('cpassword', 'Passwords do not match.')
                .custom((value, { req }) => value === req.body.password),

            check('fName', 'First name should not be empty.')
                .notEmpty(),

            check('lName', 'Last name should not be empty.')
                .notEmpty(),

            check('birthday', 'Please enter a valid birthday.')
                .notEmpty()
                .isISO8601()
                .custom((value) => {
                    const birthDate = new Date(value);
                    const today = new Date();

                    let age = today.getFullYear() - birthDate.getFullYear();

                    const monthDifference = today.getMonth() - birthDate.getMonth();

                    if (
                        monthDifference < 0 ||
                        (monthDifference === 0 && today.getDate() < birthDate.getDate())
                    ) {
                        age--;
                    }

                    return age >= 13;
                })
                .withMessage('You must be at least 13 years old to register.'),

            check('username', 'Username should contain 3 to 20 characters.')
                .isLength({ min: 3, max: 20 })
                .notEmpty()
        ];

        return validation;
    },

    editProfileValidation: function () {

        var validation = [

            check('fName', 'First name should not be empty.')
                .trim()
                .notEmpty()
                .matches(/^[a-zA-Z ]+$/)
                .withMessage('First name should only contain letters.'),

            check('lName', 'Last name should not be empty.')
                .trim()
                .notEmpty()
                .matches(/^[a-zA-Z ]+$/)
                .withMessage('Last name should only contain letters.'),

            check('newUname', 'Username should contain 3 to 20 characters.')
                .trim()
                .isLength({ min: 3, max: 20 })
                .matches(/^[a-zA-Z0-9_]+$/)
                .withMessage('Username can only contain letters, numbers, and underscores.'),

            check('rating', 'DUPR Rating must be between 2.0 and 8.0.')
                .optional({ values: 'falsy' })
                .isFloat({ min: 2.0, max: 8.0 }),

            check('location', 'Location must not exceed 100 characters.')
                .optional({ values: 'falsy' })
                .isLength({ max: 100 }),

            check('playingLevel', 'Please select a valid playing level.')
                .isIn(['Beginner', 'Intermediate', 'Advanced']),

            check('playingStyle', 'Playing Style must not exceed 50 characters.')
                .optional({ values: 'falsy' })
                .isLength({ max: 50 }),

            check('favoriteShot', 'Favorite Shot must not exceed 50 characters.')
                .optional({ values: 'falsy' })
                .isLength({ max: 50 }),

            check('bio', 'Bio must not exceed 250 characters.')
                .optional({ values: 'falsy' })
                .isLength({ max: 250 })

        ];

        return validation;
    },

    loginValidation: function () {

        var validation = [

            check('email', 'Please enter a valid email address.')
                .trim()
                .notEmpty()
                .isEmail(),

            check('password', 'Password should not be empty.')
                .notEmpty()

        ];

        return validation;
    }
};

module.exports = validation;
