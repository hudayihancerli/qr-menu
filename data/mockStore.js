const slugify = require('slugify');

let idSequence = 100;

const categories = [
    {
        _id: 'cat-1',
        id: 'cat-1',
        categoryName: 'Sıcak İçecekler',
        categoryImage: '/img/mock/sicak-icecekler.svg',
        categorySlug: 'sicak-icecekler',
        categoryCreateAt: new Date('2026-01-04T10:00:00Z')
    },
    {
        _id: 'cat-2',
        id: 'cat-2',
        categoryName: 'Soğuk İçecekler',
        categoryImage: '/img/mock/soguk-icecekler.svg',
        categorySlug: 'soguk-icecekler',
        categoryCreateAt: new Date('2026-01-03T10:00:00Z')
    },
    {
        _id: 'cat-3',
        id: 'cat-3',
        categoryName: 'Ana Yemekler',
        categoryImage: '/img/mock/ana-yemekler.svg',
        categorySlug: 'ana-yemekler',
        categoryCreateAt: new Date('2026-01-02T10:00:00Z')
    },
    {
        _id: 'cat-4',
        id: 'cat-4',
        categoryName: 'Tatlılar',
        categoryImage: '/img/mock/tatlilar.svg',
        categorySlug: 'tatlilar',
        categoryCreateAt: new Date('2026-01-01T10:00:00Z')
    }
];

const products = [
    {
        _id: 'prod-1',
        id: 'prod-1',
        productName: 'Türk Kahvesi',
        productDescription: 'Çifte kavrulmuş geleneksel Türk kahvesi, lokum ikramıyla',
        productPrice: 85,
        productImage: '/img/mock/sicak-icecekler.svg',
        productCategory: 'cat-1',
        productCreateAt: new Date('2026-01-08T10:00:00Z')
    },
    {
        _id: 'prod-2',
        id: 'prod-2',
        productName: 'Filtre Kahve',
        productDescription: 'Taze çekilmiş %100 Arabica çekirdeklerinden demleme',
        productPrice: 95,
        productImage: '/img/mock/sicak-icecekler.svg',
        productCategory: 'cat-1',
        productCreateAt: new Date('2026-01-07T10:00:00Z')
    },
    {
        _id: 'prod-3',
        id: 'prod-3',
        productName: 'Rize Çayı',
        productDescription: 'İnce belli bardakta taze demlenmiş yaprak çay',
        productPrice: 35,
        productImage: '/img/mock/sicak-icecekler.svg',
        productCategory: 'cat-1',
        productCreateAt: new Date('2026-01-06T10:00:00Z')
    },
    {
        _id: 'prod-4',
        id: 'prod-4',
        productName: 'Ev Yapımı Limonata',
        productDescription: 'Taze nane yaprakları ve doğal sıkma limon ile',
        productPrice: 90,
        productImage: '/img/mock/soguk-icecekler.svg',
        productCategory: 'cat-2',
        productCreateAt: new Date('2026-01-05T10:00:00Z')
    },
    {
        _id: 'prod-5',
        id: 'prod-5',
        productName: 'Buzlu Latte',
        productDescription: 'Çift shot espresso, soğuk süt ve buz',
        productPrice: 115,
        productImage: '/img/mock/soguk-icecekler.svg',
        productCategory: 'cat-2',
        productCreateAt: new Date('2026-01-04T10:00:00Z')
    },
    {
        _id: 'prod-6',
        id: 'prod-6',
        productName: 'Izgara Kasap Köfte',
        productDescription: 'Közlenmiş biber, domates ve baharatlı patates eşliğinde',
        productPrice: 280,
        productImage: '/img/mock/ana-yemekler.svg',
        productCategory: 'cat-3',
        productCreateAt: new Date('2026-01-03T10:00:00Z')
    },
    {
        _id: 'prod-7',
        id: 'prod-7',
        productName: 'Tavuklu Sezar Salata',
        productDescription: 'Izgara tavuk göğsü, kruton, parmesan ve Sezar sos',
        productPrice: 230,
        productImage: '/img/mock/ana-yemekler.svg',
        productCategory: 'cat-3',
        productCreateAt: new Date('2026-01-02T10:00:00Z')
    },
    {
        _id: 'prod-8',
        id: 'prod-8',
        productName: 'San Sebastian Cheesecake',
        productDescription: 'Belçika çikolatası sosu ile akışkan kıvamlı cheesecake',
        productPrice: 165,
        productImage: '/img/mock/tatlilar.svg',
        productCategory: 'cat-4',
        productCreateAt: new Date('2026-01-01T10:00:00Z')
    }
];

const users = [
    {
        _id: 'user-1',
        id: 'user-1',
        userName: 'admin',
        userPass: 'admin123'
    }
];

function extractId(idOrObj) {
    if (typeof idOrObj === 'object' && idOrObj !== null) {
        return idOrObj._id !== undefined ? idOrObj._id : idOrObj.id;
    }
    return idOrObj;
}

function matchesFilter(item, filter) {
    if (!filter || typeof filter !== 'object') {
        return true;
    }
    return Object.entries(filter).every(([key, value]) => {
        if (value === undefined) {
            return true;
        }
        if (key === '_id' || key === 'id') {
            return String(item._id) === String(value);
        }
        return String(item[key]) === String(value);
    });
}

class MockQuery {
    constructor(resolver) {
        this._resolver = resolver;
        this._sortSpec = null;
        this._populateFields = [];
    }

    sort(spec) {
        this._sortSpec = spec;
        return this;
    }

    populate(field) {
        this._populateFields.push(field);
        return this;
    }

    async exec() {
        let items = this._resolver();

        if (this._sortSpec && typeof this._sortSpec === 'string') {
            const desc = this._sortSpec.startsWith('-');
            const field = desc ? this._sortSpec.slice(1) : this._sortSpec;
            items.sort((a, b) => {
                const av = a[field] instanceof Date ? a[field].getTime() : a[field];
                const bv = b[field] instanceof Date ? b[field].getTime() : b[field];
                if (av < bv) return desc ? 1 : -1;
                if (av > bv) return desc ? -1 : 1;
                return 0;
            });
        }

        if (this._populateFields.includes('productCategory')) {
            items = items.map((item) => {
                const cat = categories.find((c) => String(c._id) === String(item.productCategory));
                return {
                    ...item,
                    id: item._id,
                    productCategory: cat
                        ? { ...cat, id: cat._id }
                        : { _id: '', id: '', categoryName: 'Diğer', categorySlug: 'diger' }
                };
            });
        }

        return items;
    }

    then(onFulfilled, onRejected) {
        return this.exec().then(onFulfilled, onRejected);
    }

    catch(onRejected) {
        return this.exec().catch(onRejected);
    }
}

function wrapCategoryDoc(record) {
    if (!record) return null;
    const doc = {
        ...record,
        id: record._id,
        async save() {
            record.categoryName = doc.categoryName;
            record.categoryImage = doc.categoryImage;
            record.categorySlug = slugify(doc.categoryName || '', { lower: true, strict: true });
            doc.categorySlug = record.categorySlug;
            return doc;
        }
    };
    return doc;
}

function wrapProductDoc(record) {
    if (!record) return null;
    const doc = {
        ...record,
        id: record._id,
        async save() {
            record.productName = doc.productName;
            record.productDescription = doc.productDescription;
            record.productPrice = Number(doc.productPrice) || 0;
            record.productImage = doc.productImage;
            record.productCategory = doc.productCategory;
            doc.productPrice = record.productPrice;
            return doc;
        }
    };
    return doc;
}

const Category = {
    find(filter = {}) {
        return new MockQuery(() =>
            categories
                .filter((c) => matchesFilter(c, filter))
                .map((c) => ({ ...c, id: c._id }))
        );
    },

    async findById(idOrObj) {
        const targetId = extractId(idOrObj);
        const record = categories.find((c) => String(c._id) === String(targetId));
        return wrapCategoryDoc(record);
    },

    async create(data) {
        idSequence += 1;
        const _id = `cat-${idSequence}`;
        const name = (data.categoryName || '').trim();
        const record = {
            _id,
            id: _id,
            categoryName: name,
            categoryImage: data.categoryImage || '/img/mock/sicak-icecekler.svg',
            categorySlug: slugify(name, { lower: true, strict: true }),
            categoryCreateAt: new Date()
        };
        categories.push(record);
        return wrapCategoryDoc(record);
    },

    async findOneAndRemove(filter = {}) {
        const idx = categories.findIndex((c) => matchesFilter(c, filter));
        if (idx === -1) return null;
        const [removed] = categories.splice(idx, 1);
        return { ...removed, id: removed._id };
    },

    async deleteMany(filter = {}) {
        let deletedCount = 0;
        for (let i = categories.length - 1; i >= 0; i -= 1) {
            if (matchesFilter(categories[i], filter)) {
                categories.splice(i, 1);
                deletedCount += 1;
            }
        }
        return { deletedCount };
    }
};

const Product = {
    find(filter = {}) {
        return new MockQuery(() =>
            products
                .filter((p) => matchesFilter(p, filter))
                .map((p) => ({ ...p, id: p._id }))
        );
    },

    async findById(idOrObj) {
        const targetId = extractId(idOrObj);
        const record = products.find((p) => String(p._id) === String(targetId));
        return wrapProductDoc(record);
    },

    async create(data) {
        idSequence += 1;
        const _id = `prod-${idSequence}`;
        const record = {
            _id,
            id: _id,
            productName: (data.productName || '').trim(),
            productDescription: (data.productDescription || '').trim(),
            productPrice: Number(data.productPrice) || 0,
            productImage: data.productImage || '/img/mock/sicak-icecekler.svg',
            productCategory: data.productCategory,
            productCreateAt: new Date()
        };
        products.push(record);
        return wrapProductDoc(record);
    },

    async findOneAndRemove(filter = {}) {
        const idx = products.findIndex((p) => matchesFilter(p, filter));
        if (idx === -1) return null;
        const [removed] = products.splice(idx, 1);
        return { ...removed, id: removed._id };
    },

    async deleteMany(filter = {}) {
        let deletedCount = 0;
        for (let i = products.length - 1; i >= 0; i -= 1) {
            if (matchesFilter(products[i], filter)) {
                products.splice(i, 1);
                deletedCount += 1;
            }
        }
        return { deletedCount };
    }
};

const User = {
    find(filter = {}) {
        return new MockQuery(() =>
            users
                .filter((u) => matchesFilter(u, filter))
                .map((u) => ({ ...u, id: u._id }))
        );
    },

    findById(idOrObj, callback) {
        const targetId = extractId(idOrObj);
        const record = users.find((u) => String(u._id) === String(targetId)) || null;
        const result = record ? { ...record, id: record._id } : null;
        if (typeof callback === 'function') {
            callback(null, result);
            return;
        }
        return Promise.resolve(result);
    }
};

module.exports = {
    Category,
    Product,
    User
};
