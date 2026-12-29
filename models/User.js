const mongoose = require('mongoose');
const db = require('../config/db');
const mockStore = require('../data/mockStore');

const Schema = mongoose.Schema;

const UserSchema = new Schema({
    userName: {
        type: String,
        unique: true
    },
    userPass: {
        type: String
    }
});

const MongooseUser = mongoose.model('User', UserSchema);

module.exports = db.createModelProxy(MongooseUser, mockStore.User);
