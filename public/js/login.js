
$(document).ready(function () {

    function isFilled() {
        var email = validator.trim($('#email').val());
        var password = validator.trim($('#password').val());

        var emailEmpty = validator.isEmpty(email);
        var passwordEmpty = validator.isEmpty(password);

        return !emailEmpty && !passwordEmpty;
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

    function isValidPassword(field) {

        var validPassword = false;

        var password = validator.trim($('#password').val());

        if (validator.isEmpty(password)) {
            if (field.is($('#password')))
                $('#passwordError').text('Password should not be empty.');

            return false;
        }

        if (password.length > 0) {

            if (field.is($('#password')))
                $('#passwordError').text('');

            validPassword = true;
        }

        return validPassword;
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
        var validEmail = isValidEmail(field);
        var validPassword = isValidPassword(field);

        if (filled && validEmail && validPassword) {
            $('#login-btn').prop('disabled', false);
        }
        else {
            $('#login-btn').prop('disabled', true);
        }
    }

    $('#email').keyup(function () {
        validateField($('#email'), 'Email', $('#emailError'));
    });

    $('#password').keyup(function () {
        validateField($('#password'), 'Password', $('#passwordError'));
    });

    $('#login-form').submit(function (event) {

        if (!isFilled() ||
            !isValidEmail($('#email')) ||
            !isValidPassword($('#password'))) {

            event.preventDefault();
        }
    });

});
