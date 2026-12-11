const TOKEN_ISSUER = 'task-management-api';
const TOKEN_AUDIENCE = 'task-management-app';

function getAuthConfig() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters');
  }

  const expiresInSeconds = Number(process.env.JWT_EXPIRES_IN_SECONDS || 900);
  if (!Number.isInteger(expiresInSeconds) || expiresInSeconds < 60 || expiresInSeconds > 604800) {
    throw new Error('JWT_EXPIRES_IN_SECONDS must be between 60 and 604800');
  }

  return { secret, expiresInSeconds, issuer: TOKEN_ISSUER, audience: TOKEN_AUDIENCE };
}

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: getAuthConfig().expiresInSeconds * 1000,
  };
}

function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

module.exports = { getAuthConfig, getClearCookieOptions, getCookieOptions };
