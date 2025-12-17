const Product = require('../models/Product');

exports.index = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const filter = {};

    if (q) {
      filter.name = { $regex: q, $options: 'i' };
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.render('products/list', {
      products,
      q,
      page,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Could not load products.');
    res.redirect('/');
  }
};

exports.show = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect('/products');
    }
    res.render('products/show', { product });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error retrieving product.');
    res.redirect('/products');
  }
};

exports.newForm = (req, res) => {
  res.render('products/new');
};

exports.create = async (req, res) => {
  try {
    const { name, description, price, inStock } = req.body;
    const product = new Product({ name, description, price: Number(price || 0), inStock: inStock === 'on' });
    await product.save();
    req.flash('success', 'Product created.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error creating product.');
    res.redirect('/products/new');
  }
};

exports.editForm = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect('/products');
    }
    res.render('products/edit', { product });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error loading edit form.');
    res.redirect('/products');
  }
};

exports.update = async (req, res) => {
  try {
    const { name, description, price, inStock } = req.body;
    await Product.findByIdAndUpdate(req.params.id, {
      name, description, price: Number(price || 0), inStock: inStock === 'on'
    }, { runValidators: true });
    req.flash('success', 'Product updated.');
    res.redirect(`/products/${req.params.id}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error updating product.');
    res.redirect(`/products/${req.params.id}/edit`);
  }
};

exports.delete = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    req.flash('success', 'Product deleted.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error deleting product.');
    res.redirect('/products');
  }
};
