const Category = require('../models/Category.js');
const Product = require('../models/Product.js');
const fs = require('fs');
const path = require('path');

function safeUnlinkUploadedFile(relativePath) {
    if (!relativePath || !relativePath.startsWith('/uploads/')) {
        return Promise.resolve();
    }
    const fullPath = path.join(__dirname, '..', 'public', relativePath);
    return fs.promises.unlink(fullPath).catch(() => {});
}

exports.createProduct = async (req, res) => {
    try {
        let productImage = '/img/menu/turk-kahvesi.webp';

        if (req.files && req.files.productImage) {
            const date = Date.now();
            const uploadDir = path.join(__dirname, '..', 'public', 'uploads');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const uploadImage = req.files.productImage;
            const fileName = date + '_Product_' + uploadImage.name;
            const uploadPath = path.join(uploadDir, fileName);

            await new Promise((resolve, reject) => {
                uploadImage.mv(uploadPath, (err) => (err ? reject(err) : resolve()));
            });

            productImage = '/uploads/' + fileName;
        }

        await Product.create({
            ...req.body,
            productImage
        });

        res.redirect('/admin');
    } catch (error) {
        res.status(200).render('404');
    }
};

exports.getProductInCategory = async (req, res) => {
    try {
        const categorySort = await Category.find().sort('-categoryCreateAt');
        const product = await Product.find().populate('productCategory');
        const dateYear = new Date().getFullYear();
        const CategoryInProduct = [];

        product.forEach((item) => {
            if (item.productCategory && item.productCategory.categorySlug === req.params.categorySlug) {
                CategoryInProduct.push(item);
            }
        });

        const matchedCategory = categorySort.find((c) => c.categorySlug === req.params.categorySlug);

        res.status(200).render('category', {
            categorySort,
            CategoryInProduct,
            dateYear,
            activeSlug: req.params.categorySlug,
            activeCategoryName: matchedCategory ? matchedCategory.categoryName : ''
        });
    } catch (error) {
        res.status(200).render('404');
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const productDelete = await Product.findOneAndRemove({ _id: req.params.id });
        if (!productDelete) {
            return res.redirect('/admin');
        }

        await safeUnlinkUploadedFile(productDelete.productImage);

        res.redirect('/admin');
    } catch (error) {
        res.status(200).render('404');
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findById({ _id: req.params.id });
        if (!product) {
            return res.redirect('/admin');
        }

        product.productName = req.body.productName;
        product.productDescription = req.body.productDescription;
        product.productPrice = req.body.productPrice;
        product.productCategory = req.body.productCategory;

        await product.save();

        res.redirect('/admin');
    } catch (error) {
        res.status(200).render('404');
    }
};
