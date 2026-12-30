const mongoose = require('mongoose');
const slugify = require('slugify');
const db = require('../config/db');
const mockStore = require('../data/mockStore');

const Schema = mongoose.Schema;

const CategorySchema = new Schema({
    categoryName: {
        type: String,
        unique: true
    },
    categoryImage: String,
    categoryCreateAt: {
        type: Date,
        default: Date.now
    },
    categorySlug: {
        type: String,
        unique: true
    }
});

CategorySchema.pre('validate', function () {
    if (this.categoryName) {
        this.categorySlug = slugify(this.categoryName, {
            lower: true,
            strict: true
        });
    }
});

const MongooseCategory = mongoose.model('Category', CategorySchema);

module.exports = db.createModelProxy(MongooseCategory, mockStore.Category);
