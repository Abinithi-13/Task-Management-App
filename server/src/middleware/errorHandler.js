function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

function errorHandler(error, _req, res, _next) {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : 500;
  const response = { error: status === 500 ? 'Internal server error' : error.message };
  if (error.details && status === 422) response.details = error.details;
  if (status === 500) console.error('Request failed:', error.name || 'Error');
  res.status(status).json(response);
}

module.exports = { errorHandler, notFound };
