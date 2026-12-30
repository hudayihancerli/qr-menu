const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const fileUpload = require('express-fileupload');
const methodOverride = require('method-override');
const MongoStoreModule = require('connect-mongo');
const MongoStore = MongoStoreModule.default || MongoStoreModule;

global.userIN = null;

// dotenv
require('dotenv').config();

const db = require('./config/db');

// MongoDB bağlantısı: false iken kapalıdır ve yerleşik mock veri kullanılır.
// Gerçek MongoDB ile çalıştırmak için true yapın (veya .env içine USE_MONGODB=true ekleyin).
const USE_MONGODB = process.env.USE_MONGODB !== undefined
    ? process.env.USE_MONGODB.toLowerCase() === 'true'
    : false;

db.setUseMongo(USE_MONGODB);

// controllers
const pageController = require('./controllers/pageController.js');
const categoryController = require('./controllers/categoryController');
const userController = require('./controllers/userController');
const productController = require('./controllers/productController');

const app = express();

if (USE_MONGODB) {
    mongoose.connect(process.env.MONGO_URL);
} else {
    console.log('MongoDB devre disi (USE_MONGODB=false) - Mock veri kullaniliyor.');
}

// template engine
app.set('view engine', 'ejs');
app.locals.basePath = '';
app.locals.siteOrigin = process.env.SITE_ORIGIN || 'https://hudayihancerli.github.io';
app.locals.lastUpdated = '2026-12-30';

// middlewares
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(fileUpload());

const sessionOptions = {
    secret: process.env.SESSION_SECRET || 'my_keyboard_cat',
    resave: false,
    saveUninitialized: true
};

if (USE_MONGODB) {
    sessionOptions.store = MongoStore.create({ mongoUrl: process.env.MONGO_URL });
}

app.use(session(sessionOptions));
app.use(methodOverride('_method', {
    methods: ['POST', 'GET']
}));
app.use('*', (req, res, next) => {
    userIN = req.session.userID;
    next();
});

// Real local stats persistence (visits & shares)
const STATS_FILE = path.join(__dirname, 'data', 'stats.json');

function readStats() {
    try {
        if (fs.existsSync(STATS_FILE)) {
            const parsed = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
            return {
                visits: Number(parsed.visits) || 0,
                shares: Number(parsed.shares) || 0
            };
        }
    } catch {
        // ignore read error
    }
    return { visits: 0, shares: 0 };
}

function writeStats(stats) {
    try {
        fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), 'utf8');
    } catch {
        // ignore write error
    }
}

app.get('/api/stats', (req, res) => {
    res.json(readStats());
});

app.post('/api/stats/visit', (req, res) => {
    const stats = readStats();
    stats.visits += 1;
    writeStats(stats);
    res.json(stats);
});

app.post('/api/stats/share', (req, res) => {
    const stats = readStats();
    stats.shares += 1;
    writeStats(stats);
    res.json(stats);
});

// router
// get
app.get('/', pageController.getIndexPage);
app.get('/admin', pageController.getAdminPage);
app.get('/login', pageController.getLoginPage);

app.get('/admin/createCategory', pageController.getCreateCategoryPage);
app.get('/admin/createProduct', pageController.getCreateProductPage);

app.get('/category/:categorySlug', productController.getProductInCategory);

app.get('/admin/updateProduct/:id', pageController.getUpdateProductPage);
app.get('/admin/updateCategory/:id', pageController.getUpdateCategoryPage);

app.get('/logout', userController.logoutUser);

// post
app.post('/admin/createCategory', categoryController.createCategory);
app.post('/admin/createProduct', productController.createProduct);
app.post('/login', userController.login);

// put
app.put('/admin/updateProduct/:id', productController.updateProduct);
app.put('/admin/updateCategory/:id', categoryController.updateCategory);

// delete
app.delete('/admin/deletecategory/:categorySlug', categoryController.deleteCategory);
app.delete('/admin/deleteProduct/:id', productController.deleteProduct);

const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`App -> http://localhost:${port}`);
});
