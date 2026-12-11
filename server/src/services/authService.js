const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getAuthConfig } = require('../config/auth');

const SALT_ROUNDS = 12;

class AuthError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function publicUser(user) {
  return { id: user.id || String(user._id), name: user.name, email: user.email };
}

function issueToken(user) {
  const { secret, expiresInSeconds, issuer, audience } = getAuthConfig();
  return jwt.sign({ sub: String(user._id) }, secret, {
    algorithm: 'HS256',
    expiresIn: expiresInSeconds,
    issuer,
    audience,
  });
}

async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    throw new AuthError(409, 'Registration could not be completed with the provided information');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    return { user: publicUser(user), token: issueToken(user) };
  } catch (error) {
    if (error?.code === 11000) {
      throw new AuthError(409, 'Registration could not be completed with the provided information');
    }
    throw error;
  }
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AuthError(401, 'Invalid email or password');
  }
  return { user: publicUser(user), token: issueToken(user) };
}

module.exports = { AuthError, issueToken, login, publicUser, register };
