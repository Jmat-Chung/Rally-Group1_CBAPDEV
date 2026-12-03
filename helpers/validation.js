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
    }
};

module.exports = validation;
