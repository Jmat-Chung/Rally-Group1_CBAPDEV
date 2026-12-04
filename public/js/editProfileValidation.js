$(document).ready(function () {

    function isFilled() {

        var fName = validator.trim($('#fName').val());
        var lName = validator.trim($('#lName').val());
        var newUname = validator.trim($('#newUname').val());

        var fNameEmpty = validator.isEmpty(fName);
        var lNameEmpty = validator.isEmpty(lName);
        var newUnameEmpty = validator.isEmpty(newUname);

        return !fNameEmpty && !lNameEmpty && !newUnameEmpty;
    }

    function isValidFName(field) {

        var validFName = false;

        var fName = validator.trim($('#fName').val());

        if (validator.isEmpty(fName)) {

            if (field.is($('#fName')))
                $('#fNameError').text('First name should not be empty.');

            return false;
        }

        var isValidFormat = validator.matches(fName, /^[a-zA-Z ]+$/);

        if (isValidFormat) {

            if (field.is($('#fName')))
                $('#fNameError').text('');

            validFName = true;
        }
        else {

            if (field.is($('#fName')))
                $('#fNameError').text('First name should only contain letters.');
        }

        return validFName;
    }

    function isValidLName(field) {

        var validLName = false;

        var lName = validator.trim($('#lName').val());

        if (validator.isEmpty(lName)) {

            if (field.is($('#lName')))
                $('#lNameError').text('Last name should not be empty.');

            return false;
        }

        var isValidFormat = validator.matches(lName, /^[a-zA-Z ]+$/);

        if (isValidFormat) {

            if (field.is($('#lName')))
                $('#lNameError').text('');

            validLName = true;
        }
        else {

            if (field.is($('#lName')))
                $('#lNameError').text('Last name should only contain letters.');
        }

        return validLName;
    }

    function isValidUsername(field) {

        var validUsername = false;

        var newUname = validator.trim($('#newUname').val());

        if (validator.isEmpty(newUname)) {

            if (field.is($('#newUname')))
                $('#newUnameError').text('Username should not be empty.');

            return false;
        }

        var isValidLength = validator.isLength(newUname, { min: 3, max: 20 });

        var isValidFormat = validator.matches(newUname, /^[a-zA-Z0-9_]+$/);

        if (isValidLength && isValidFormat) {

            if (field.is($('#newUname')))
                $('#newUnameError').text('');

            validUsername = true;
        }
        else if (!isValidLength) {

            if (field.is($('#newUname')))
                $('#newUnameError').text('Username must be between 3 and 20 characters.');
        }
        else {

            if (field.is($('#newUname')))
                $('#newUnameError').text('Username can only contain letters, numbers, and underscores.');
        }

        return validUsername;
    }

    function isValidRating(field) {

        var validRating = false;

        var rating = validator.trim($('#rating').val());

        // Rating is optional
        if (validator.isEmpty(rating)) {

            if (field.is($('#rating')))
                $('#ratingError').text('');

            return true;
        }

        var isValidNumber = validator.isFloat(rating, { min: 2.0, max: 8.0 });

        if (isValidNumber) {

            if (field.is($('#rating')))
                $('#ratingError').text('');

            validRating = true;
        }
        else {

            if (field.is($('#rating')))
                $('#ratingError').text('DUPR Rating must be between 2.0 and 8.0.');
        }

        return validRating;
    }

    function isValidLocation(field) {

        var location = validator.trim($('#location').val());

        if (validator.isEmpty(location)) {
            if (field.is($('#location')))
                $('#locationError').text('');

            return true;
        }

        var isValidLength = validator.isLength(location, { max: 100 });

        if (isValidLength) {
            if (field.is($('#location')))
                $('#locationError').text('');

            return true;
        }
        else {
            if (field.is($('#location')))
                $('#locationError').text('Location must not exceed 100 characters.');
        }

        return false;
    }

    function isValidPlayingStyle(field) {

        var playingStyle = validator.trim($('#playingStyle').val());

        if (validator.isEmpty(playingStyle)) {
            if (field.is($('#playingStyle')))
                $('#playingStyleError').text('');

            return true;
        }

        var isValidLength = validator.isLength(playingStyle, { max: 50 });

        if (isValidLength) {
            if (field.is($('#playingStyle')))
                $('#playingStyleError').text('');

            return true;
        }
        else {
            if (field.is($('#playingStyle')))
                $('#playingStyleError').text('Playing Style must not exceed 50 characters.');
        }

        return false;
    }

    function isValidFavoriteShot(field) {

        var favoriteShot = validator.trim($('#favoriteShot').val());

        if (validator.isEmpty(favoriteShot)) {
            if (field.is($('#favoriteShot')))
                $('#favoriteShotError').text('');

            return true;
        }

        var isValidLength = validator.isLength(favoriteShot, { max: 50 });

        if (isValidLength) {
            if (field.is($('#favoriteShot')))
                $('#favoriteShotError').text('');

            return true;
        }
        else {
            if (field.is($('#favoriteShot')))
                $('#favoriteShotError').text('Favorite Shot must not exceed 50 characters.');
        }

        return false;
    }

    function isValidBio(field) {

        var bio = validator.trim($('#bio').val());

        if (validator.isEmpty(bio)) {
            if (field.is($('#bio')))
                $('#bioError').text('');

            return true;
        }

        var isValidLength = validator.isLength(bio, { max: 250 });

        if (isValidLength) {
            if (field.is($('#bio')))
                $('#bioError').text('');

            return true;
        }
        else {
            if (field.is($('#bio')))
                $('#bioError').text('Bio must not exceed 250 characters.');
        }

        return false;
    }

    function validateField(field, fieldName, error) {

        var value = validator.trim(field.val());
        var empty = validator.isEmpty(value);

        if (empty) {
            field.prop('value', '');
        }

        var filled = isFilled();
        var validFName = isValidFName(field);
        var validLName = isValidLName(field);
        var validUsername = isValidUsername(field);
        var validRating = isValidRating(field);
        var validLocation = isValidLocation(field);
        var validPlayingStyle = isValidPlayingStyle(field);
        var validFavoriteShot = isValidFavoriteShot(field);
        var validBio = isValidBio(field);

        if (filled && validFName && validLName && validUsername &&
            validRating && validLocation && validPlayingStyle &&
            validFavoriteShot && validBio) {
            $('#save-btn').prop('disabled', false);
        }
        else {
            $('#save-btn').prop('disabled', true);
        }
    }

    $('#fName').keyup(function () {
        validateField($('#fName'), 'First name', $('#fNameError'));
    });

    $('#lName').keyup(function () {
        validateField($('#lName'), 'Last name', $('#lNameError'));
    });

    $('#newUname').keyup(function () {
        validateField($('#newUname'), 'Username', $('#newUnameError'));
    });

    $('#rating').keyup(function () {
        validateField($('#rating'), 'DUPR Rating', $('#ratingError'));
    });

    $('#location').keyup(function () {
        validateField($('#location'), 'Location', $('#locationError'));
    });

    $('#playingStyle').keyup(function () {
        validateField($('#playingStyle'), 'Playing Style', $('#playingStyleError'));
    });

    $('#favoriteShot').keyup(function () {
        validateField($('#favoriteShot'), 'Favorite Shot', $('#favoriteShotError'));
    });

    $('#bio').on('input', function () {
        validateField($('#bio'), 'Bio', $('#bioError'));
    });

    $('#editProfileForm').submit(function (event) {

        if (!isFilled() ||
            !isValidFName($('#fName')) ||
            !isValidLName($('#lName')) ||
            !isValidUsername($('#newUname')) ||
            !isValidRating($('#rating')) ||
            !isValidLocation($('#location')) ||
            !isValidPlayingStyle($('#playingStyle')) ||
            !isValidFavoriteShot($('#favoriteShot')) ||
            !isValidBio($('#bio'))) {

            event.preventDefault();
        }
    });

    validateField($('#fName'), 'First name', $('#fNameError'));

});