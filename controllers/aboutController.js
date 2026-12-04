const aboutController = {

    /*
        getAbout
            - loads the About Us page
            - displays information about Rally and NPM packages used
    */

    getAbout: function (request, response) {
        response.render('about');
    }
};

module.exports = aboutController;