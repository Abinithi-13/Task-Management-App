require('dotenv').config();

const app = require('./app');
const { getAuthConfig } = require('./config/auth');
const { connectToDatabase } = require('./config/database');

const port = process.env.PORT || 5000;

async function startServer() {
  getAuthConfig();
  await connectToDatabase();
  app.listen(port, () => console.log(`Server listening on port ${port}`));
}

startServer().catch((error) => {
  const message = error.message === 'MONGODB_URI is required'
    || error.message.startsWith('JWT_SECRET')
    || error.message.startsWith('JWT_EXPIRES_IN_SECONDS')
    ? error.message
    : 'Unable to connect to MongoDB. Check MONGODB_URI and Atlas network access.';
  console.error(message);
  process.exit(1);
});
