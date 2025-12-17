const bcrypt = require('bcrypt');
const User = require('../models/User');

const SALT_ROUNDS = 10;

exports.getRegister = (req, res) => {
  res.render('auth/register');
};

exports.postRegister = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    req.flash('error', 'Provide both username and password.');
    return res.redirect('/auth/register');
  }
  try {
    const exists = await User.findOne({ username });
    if (exists) {
      req.flash('error', 'Username already taken.');
      return res.redirect('/auth/register');
    }
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({ username, passwordHash: hash });
    await user.save();
    req.session.user = { id: user._id, username: user.username };
    req.flash('success', 'Registration successful. You are logged in.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Registration failed.');
    res.redirect('/auth/register');
  }
};

exports.getLogin = (req, res) => {
  res.render('auth/login');
};

exports.postLogin = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    req.flash('error', 'Provide both username and password.');
    return res.redirect('/auth/login');
  }
  try {
    const user = await User.findOne({ username });
    if (!user) {
      req.flash('error', 'Invalid credentials.');
      return res.redirect('/auth/login');
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      req.flash('error', 'Invalid credentials.');
      return res.redirect('/auth/login');
    }
    req.session.user = { id: user._id, username: user.username };
    req.flash('success', 'Logged in successfully.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Login failed.');
    res.redirect('/auth/login');
  }
};

exports.logout = (req, res) => {
  req.session.destroy(err => {
    if (err) console.error('Session destroy error:', err);
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
};
