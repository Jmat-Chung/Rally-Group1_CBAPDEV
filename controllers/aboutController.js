const aboutController = {

    /*
        getAbout
            - loads the About Us page
            - displays information about Rally and NPM packages used
    */

    getAbout: function (request, response) {
        response.redirect('about');
    }
};

module.exports = aboutController;