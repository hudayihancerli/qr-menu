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

function buildSitemapXml(urls, lastmod) {
    const entries = urls
        .map(
            (loc) =>
                `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
        )
        .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

async function buildStaticSite() {
    const basePath = normalizeBasePath(process.env.BASE_PATH);
    const siteOrigin = (process.env.SITE_ORIGIN || 'https://hudayihancerli.github.io').replace(/\/+$/, '');
    const lastUpdated = '2026-12-30';
    const dateYear = new Date().getFullYear();

    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    fs.mkdirSync(DIST_DIR, { recursive: true });
    fs.cpSync(PUBLIC_DIR, DIST_DIR, { recursive: true });
    fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

    const categories = await Category.find({}).sort('-categoryCreateAt');
    const products = await Product.find({}).sort('-productCreateAt').populate('productCategory');

    const indexHtml = await ejs.renderFile(path.join(VIEWS_DIR, 'index.ejs'), {
        basePath,
        siteOrigin,
        lastUpdated,
        categorySort: categories,
        product: products,
        dateYear
    });
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexHtml, 'utf8');

    const sitemapUrls = [`${siteOrigin}${basePath}/`];

    for (const cat of categories) {
        const categoryProducts = products.filter(
            (item) => item.productCategory && item.productCategory.categorySlug === cat.categorySlug
        );
        const categoryDir = path.join(DIST_DIR, 'category', cat.categorySlug);
        fs.mkdirSync(categoryDir, { recursive: true });

        const categoryHtml = await ejs.renderFile(path.join(VIEWS_DIR, 'category.ejs'), {
            basePath,
            siteOrigin,
            lastUpdated,
            categorySort: categories,
            CategoryInProduct: categoryProducts,
            dateYear,
            activeSlug: cat.categorySlug,
            activeCategoryName: cat.categoryName
        });
        fs.writeFileSync(path.join(categoryDir, 'index.html'), categoryHtml, 'utf8');
        sitemapUrls.push(`${siteOrigin}${basePath}/category/${cat.categorySlug}/`);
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

    // GEO & crawler metadata inside dist/
    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(sitemapUrls, lastUpdated), 'utf8');
    fs.writeFileSync(
        path.join(DIST_DIR, 'robots.txt'),
        `User-agent: *\nAllow: /\nDisallow: ${basePath}/admin/\nDisallow: ${basePath}/login/\n\nSitemap: ${siteOrigin}${basePath}/sitemap.xml\n`,
        'utf8'
    );
    const llmsLines = [
        '# Cafe Menü — Dijital QR Menü',
        '',
        'Cafe Menü, kafe ve restoran ürünleri için Türkçe dijital QR menü uygulamasıdır.',
        `Son güncelleme: ${lastUpdated}`,
        '',
        '## Ana Sayfalar',
        `- [Tüm Ürünler](${siteOrigin}${basePath}/): ${products.length} ürün ve ${categories.length} kategori`,
        ...categories.map(
            (cat) => `- [${cat.categoryName}](${siteOrigin}${basePath}/category/${cat.categorySlug}/)`
        ),
        ''
    ];
    fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8');

    console.log(
        `Statik site oluşturuldu -> dist/ (basePath="${basePath}", ${categories.length} kategori, ${products.length} ürün)`
    );
}

buildStaticSite().catch((err) => {
    console.error('Statik site derleme hatası:', err);
    process.exit(1);
});
