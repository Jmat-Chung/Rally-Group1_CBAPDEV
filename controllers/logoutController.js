const logoutController = {
    postLogout: function (request, response) {
        if (!request.session) {
            response.clearCookie('connect.sid');
            return response.status(200).json({
                success: true,
                message: 'Logged out successfully.'
            });
        }

        request.session.destroy(function (err) {
            if (err) {
                console.error('Error destroying session on logout:', err);
                return response.status(500).json({
                    success: false,
                    message: 'Failed to log out.'
                });
            }

            response.clearCookie('connect.sid');
            return response.status(200).json({
                success: true,
                message: 'Logged out successfully.'
            });
        });
    }
};

module.exports = logoutController;