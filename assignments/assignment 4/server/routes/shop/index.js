const express = require('express');
const router = express.Router();
const Product = require('../../models/Product');
const Category = require('../../models/Category');
const { escapeRegex } = require('../../utils/shop');

// Products shown per page on /shop and on category pages
const PAGE_SIZE = 12;

const SORTS = {
  featured: '-featured createdAt',
  'price-asc': 'price name',
  'price-desc': '-price name',
  name: 'name color'
};

// One function for /shop and /shop/category/:slug: filter, sort and paginate
async function listProducts(req, res, filter, extra) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const sort = SORTS[req.query.sort] ? req.query.sort : 'featured';

  const totalProducts = await Product.countDocuments(filter);
  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);
  // A page number past the end goes to the last page instead of an empty list
  if (totalPages > 0 && page > totalPages) {
    const query = new URLSearchParams({ ...req.query, page: totalPages });
    return res.redirect(req.baseUrl + req.path + '?' + query);
  }

  const products = await Product.find(filter)
    .populate('category')
    .sort(SORTS[sort])
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  res.render('shop/index', {
    products,
    totalProducts,
    currentPage: page,
    totalPages,
    sort,
    search: '',
    category: null,
    ...extra
  });
}

// Shop page (all products), with ?q= search, ?sort= and ?page=
router.get('/shop', async (req, res, next) => {
  try {
    const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
    const filter = {};
    if (search) {
      // escape regex characters so the search text is treated as plain text
      const text = escapeRegex(search);
      filter.$or = [{ name: { $regex: text, $options: 'i' } }, { color: { $regex: text, $options: 'i' } }];
    }
    await listProducts(req, res, filter, {
      title: search ? `Search: ${search}` : 'Shop all',
      heading: search ? `Results for "${search}"` : 'Shop all',
      search
    });
  } catch (err) {
    next(err);
  }
});

// Category page
router.get('/shop/category/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/shop');
    }
    await listProducts(req, res, { category: category._id }, {
      title: category.name,
      heading: category.name,
      category
    });
  } catch (err) {
    next(err);
  }
});

// Product details page
router.get('/product/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate('category');
    if (!product) {
      return res.status(404).render('404', {
        title: 'Product not found',
        message: 'The product you are looking for does not exist or is no longer available.'
      });
    }
    // "You may also like": other products from the same category
    const related = await Product.find({ category: product.category && product.category._id, _id: { $ne: product._id } })
      .sort('-featured createdAt')
      .limit(4);

    const inCart = res.locals.cart.lines
      .filter((line) => line.product.id === product.id)
      .reduce((sum, line) => sum + line.quantity, 0);

    res.render('shop/product', { title: `${product.name} - ${product.color}`, product, related, inCart });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
