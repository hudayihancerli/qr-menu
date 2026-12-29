const Category = require('../models/Category.js');
const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

function safeUnlinkUploadedFile(relativePath) {
    if (!relativePath || !relativePath.startsWith('/uploads/')) {
        return Promise.resolve();
    }
    const fullPath = path.join(__dirname, '..', 'public', relativePath);
    return fs.promises.unlink(fullPath).catch(() => {});
}

exports.createCategory = async (req, res) => {
    try {
        let categoryImage = '/img/mock/sicak-icecekler.svg';

        if (req.files && req.files.categoryImage) {
            const date = Date.now();
            const uploadDir = path.join(__dirname, '..', 'public', 'uploads');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const uploadImage = req.files.categoryImage;
            const fileName = date + '_Category_' + uploadImage.name;
            const uploadPath = path.join(uploadDir, fileName);

            await new Promise((resolve, reject) => {
                uploadImage.mv(uploadPath, (err) => (err ? reject(err) : resolve()));
            });

            categoryImage = '/uploads/' + fileName;
        }

        await Category.create({
            ...req.body,
            categoryImage
        });

        res.redirect('/admin');
    } catch (error) {
        res.status(200).render('404');
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const category = await Category.findById({ _id: req.params.id });
        if (!category) {
            return res.redirect('/admin');
        }

        category.categoryName = req.body.categoryName;
        await category.save();

        res.redirect('/admin');
    } catch (error) {
        res.status(200).render('404');
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const categoryD = await Category.findOneAndRemove({ categorySlug: req.params.categorySlug });
        if (!categoryD) {
            return res.redirect('/admin');
        }

        const products = await Product.find({ productCategory: categoryD.id });
        await Product.deleteMany({ productCategory: categoryD.id });

        await safeUnlinkUploadedFile(categoryD.categoryImage);
        await Promise.all(products.map((product) => safeUnlinkUploadedFile(product.productImage)));

        res.redirect('/admin');
    } catch (error) {
        res.status(200).render('404');
    }
};
