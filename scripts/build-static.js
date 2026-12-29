const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const { Category, Product } = require('../data/mockStore');

const ROOT_DIR = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const VIEWS_DIR = path.join(ROOT_DIR, 'views');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function normalizeBasePath(value) {
    let base = value !== undefined ? String(value).trim() : '/qr-menu';
    if (base === '/') return '';
    if (base && !base.startsWith('/')) {
        base = '/' + base;
    }
    return base.replace(/\/+$/, '');
}

async function buildStaticSite() {
    const basePath = normalizeBasePath(process.env.BASE_PATH);
    const dateYear = new Date().getFullYear();

    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    fs.mkdirSync(DIST_DIR, { recursive: true });
    fs.cpSync(PUBLIC_DIR, DIST_DIR, { recursive: true });
    fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

    const categories = await Category.find({}).sort('-categoryCreateAt');
    const products = await Product.find({}).sort('-productCreateAt').populate('productCategory');

    const indexHtml = await ejs.renderFile(path.join(VIEWS_DIR, 'index.ejs'), {
        basePath,
        categorySort: categories,
        product: products,
        dateYear
    });
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexHtml, 'utf8');

    for (const cat of categories) {
        const categoryProducts = products.filter(
            (item) => item.productCategory && item.productCategory.categorySlug === cat.categorySlug
        );
        const categoryDir = path.join(DIST_DIR, 'category', cat.categorySlug);
        fs.mkdirSync(categoryDir, { recursive: true });

        const categoryHtml = await ejs.renderFile(path.join(VIEWS_DIR, 'category.ejs'), {
            basePath,
            categorySort: categories,
            CategoryInProduct: categoryProducts,
            dateYear,
            activeSlug: cat.categorySlug,
            activeCategoryName: cat.categoryName
        });
        fs.writeFileSync(path.join(categoryDir, 'index.html'), categoryHtml, 'utf8');
    }

    const loginDir = path.join(DIST_DIR, 'login');
    fs.mkdirSync(loginDir, { recursive: true });
    const loginHtml = await ejs.renderFile(path.join(VIEWS_DIR, 'login.ejs'), {
        basePath,
        isStaticDemo: true,
        users: []
    });
    fs.writeFileSync(path.join(loginDir, 'index.html'), loginHtml, 'utf8');

    const adminDir = path.join(DIST_DIR, 'admin');
    fs.mkdirSync(adminDir, { recursive: true });
    const adminHtml = await ejs.renderFile(path.join(VIEWS_DIR, 'admin.ejs'), {
        basePath,
        isStaticDemo: true,
        categorySort: categories,
        productSort: products,
        users: [{ _id: 'user-1', userName: 'admin' }],
        sessionUserID: 'user-1'
    });
    fs.writeFileSync(path.join(adminDir, 'index.html'), adminHtml, 'utf8');

    const notFoundHtml = await ejs.renderFile(path.join(VIEWS_DIR, '404.ejs'), {
        basePath
    });
    fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');

    console.log(
        `Statik site oluşturuldu -> dist/ (basePath="${basePath}", ${categories.length} kategori, ${products.length} ürün)`
    );
}

buildStaticSite().catch((err) => {
    console.error('Statik site derleme hatası:', err);
    process.exit(1);
});
