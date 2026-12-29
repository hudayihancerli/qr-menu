const mongoose = require('mongoose');
const db = require('../config/db');
const mockStore = require('../data/mockStore');

const Schema = mongoose.Schema;

const ProductSchema = new Schema({
    productName: {
        type: String,
        required: true
    },
    productDescription: {
        type: String,
        require: true,
        trim: true
    },
    productPrice: {
        type: Number
    },
    productImage: {
        type: String
    },
    productCreateAt: {
        type: Date,
        default: Date.now
    },
    productCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    }
});

const MongooseProduct = mongoose.model('Product', ProductSchema);

module.exports = db.createModelProxy(MongooseProduct, mockStore.Product);
