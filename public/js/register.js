$(document).ready(function () {

    function isFilled() {
        var email = validator.trim($('#email').val());
        var password = validator.trim($('#password').val());
        var cpassword = validator.trim($('#cpassword').val());
        var fName = validator.trim($('#fName').val());
        var lName = validator.trim($('#lName').val());
        var birthday = validator.trim($('#birthday').val());
        var username = validator.trim($('#username').val());

        var emailEmpty = validator.isEmpty(email);
        var passwordEmpty = validator.isEmpty(password);
        var cpasswordEmpty = validator.isEmpty(cpassword);
        var fNameEmpty = validator.isEmpty(fName);
        var lNameEmpty = validator.isEmpty(lName);
        var birthdayEmpty = validator.isEmpty(birthday);
        var usernameEmpty = validator.isEmpty(username);

        return !emailEmpty && !passwordEmpty && !cpasswordEmpty &&
            !fNameEmpty && !lNameEmpty && !birthdayEmpty &&
            !usernameEmpty;
    }

    function isValidPassword(field) {

        var validPassword = false;

        var password = validator.trim($('#password').val());
        var isValidLength = validator.isLength(password, { min: 8 });

        if (isValidLength) {

            if (field.is($('#password')))
                $('#passwordError').text('');

            validPassword = true;
        }
        else {

            if (field.is($('#password')))
                $('#passwordError').text('Password should contain at least 8 characters.');
        }

        return validPassword;
    }
    function isValidConfirmPassword(field) {

        var validCpassword = false;

        var password = validator.trim($('#password').val());
        var cpassword = validator.trim($('#cpassword').val());

        if (password === cpassword && cpassword !== '') {

            if (field.is($('#cpassword')))
                $('#cpasswordError').text('');

            validCpassword = true;
        }
        else {

            if (field.is($('#cpassword')))
                $('#cpasswordError').text('Passwords do not match.');
        }

        return validCpassword;
    }

    function isValidEmail(field) {

        var validEmail = false;

        var email = validator.trim($('#email').val());

        if (validator.isEmpty(email)) {
            if (field.is($('#email')))
                $('#emailError').text('Email should not be empty.');

            return false;
        }

        var isValidFormat = validator.isEmail(email);

        if (isValidFormat) {

            if (field.is($('#email')))
                $('#emailError').text('');

            validEmail = true;
        }
        else {

            if (field.is($('#email')))
                $('#emailError').text('Please enter a valid email address.');
        }

        return validEmail;
    }

    function isValidUsername(field) {

        var validUsername = false;

        var username = validator.trim($('#username').val());

        if (validator.isEmpty(username)) {
            if (field.is($('#username')))
                $('#usernameError').text('Username should not be empty.');

            return false;
        }

        var isValidLength = validator.isLength(username, { min: 3, max: 20 });

        if (isValidLength) {

            if (field.is($('#username')))
                $('#usernameError').text('');

            validUsername = true;
        }
        else {

            if (field.is($('#username')))
                $('#usernameError').text('Username must be between 3 and 20 characters.');
        }

        return validUsername;
    }

    function isValidBirthday(field) {

        var validBirthday = false;

        var birthday = validator.trim($('#birthday').val());

        if (validator.isEmpty(birthday)) {
            if (field.is($('#birthday')))
                $('#birthdayError').text('Birthday should not be empty.');

            return false;
        }

        if (validator.isDate(birthday, { format: 'YYYY-MM-DD' })) {

            var birthDate = new Date(birthday + 'T00:00:00');
            var today = new Date();

            var age = today.getFullYear() - birthDate.getFullYear();

            var monthDifference = today.getMonth() - birthDate.getMonth();

            if (monthDifference < 0 ||
                (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            if (age >= 13) {

                if (field.is($('#birthday')))
                    $('#birthdayError').text('');

                validBirthday = true;
            }
            else {

                if (field.is($('#birthday')))
                    $('#birthdayError').text('You must be at least 13 years old.');
            }
        }
        else {

            if (field.is($('#birthday')))
                $('#birthdayError').text('Please enter a valid birthday.');
        }

        return validBirthday;
    }

    function validateField(field, fieldName, error) {

        var value = validator.trim(field.val());
        var empty = validator.isEmpty(value);

        if (empty) {
            field.prop('value', '');
            error.text(fieldName + ' should not be empty.');
        }
        else {
            error.text('');
        }

        var filled = isFilled();
        var validPassword = isValidPassword(field);
        var validCpassword = isValidConfirmPassword(field);
        var validEmail = isValidEmail(field);
        var validUsername = isValidUsername(field);
        var validBirthday = isValidBirthday(field);

        if (filled && validPassword && validCpassword &&
            validEmail && validUsername && validBirthday) {
            $('#reg-btn').prop('disabled', false);
        }
        else {
            $('#reg-btn').prop('disabled', true);
        }
    }

    $('#fName').keyup(function () {
        validateField($('#fName'), 'First name', $('#fNameError'));
    });

    $('#lName').keyup(function () {
        validateField($('#lName'), 'Last name', $('#lNameError'));
    });

    $('#email').keyup(function () {
        validateField($('#email'), 'Email', $('#emailError'));
    });

    $('#password').keyup(function () {
        validateField($('#password'), 'Password', $('#passwordError'));
    });

    $('#cpassword').keyup(function () {
        validateField($('#cpassword'), 'Confirm password', $('#cpasswordError'));
    });

    $('#birthday').keyup(function () {
        validateField($('#birthday'), 'Birthday', $('#birthdayError'));
    });

    $('#username').keyup(function () {
        validateField($('#username'), 'Username', $('#usernameError'));
    });

    $('#birthday').change(function () {
        validateField($('#birthday'), 'Birthday', $('#birthdayError'));
    });

    $('#reg-form').submit(function (event) {
        if (!isFilled() ||
            !isValidPassword($('#password')) ||
            !isValidConfirmPassword($('#cpassword')) ||
            !isValidEmail($('#email')) ||
            !isValidUsername($('#username')) ||
            !isValidBirthday($('#birthday'))) {

            event.preventDefault();
        }
    });
});