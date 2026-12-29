const User = require('../models/User.js');

exports.login = async (req, res) => {
    try {
        const users = await User.find();

        if (users && users[0] && users[0].userName == req.body.userName && users[0].userPass == req.body.userPass) {
            req.session.userID = users[0]._id;
            return res.redirect('/admin');
        }

        res.redirect('/');
    } catch (error) {
        res.redirect('/');
    }
};

exports.logoutUser = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
};
