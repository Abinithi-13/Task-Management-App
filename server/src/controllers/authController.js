const authService = require('../services/authService');
const { getClearCookieOptions, getCookieOptions } = require('../config/auth');

async function register(req, res) {
  const result = await authService.register(req.body);
  res.cookie('accessToken', result.token, getCookieOptions());
  res.status(201).json({ user: result.user });
}

async function login(req, res) {
  const result = await authService.login(req.body);
  res.cookie('accessToken', result.token, getCookieOptions());
  res.status(200).json({ user: result.user });
}

function logout(_req, res) {
  res.clearCookie('accessToken', getClearCookieOptions());
  res.status(200).json({ message: 'Logged out' });
}

function me(req, res) {
  res.status(200).json({ user: req.user });
}

module.exports = { login, logout, me, register };
