# Task Management Application

Initial MERN project scaffold for the Frigga Cloud Software Developer Intern assessment.

## Requirements

- Node.js and npm
- MongoDB Atlas connection string for future database integration

## Getting started

Install dependencies in each application directory:

```powershell
cd client
npm install
npm run dev
```

In a second terminal:

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

The Vite development server serves the frontend. The Express server listens on
the port configured by `PORT` (default: `5000`) and exposes `GET /health`.
Database connection and application features are intentionally not implemented
in this scaffold.

## Project structure

```text
client/
  src/
    api/
    components/
    features/
      auth/
      dashboard/
      tasks/
    hooks/
    pages/
    routes/
    styles/
server/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    validators/
    app.js
    server.js
  tests/
```

## Key files

- `client/src/main.jsx` mounts the React application; `client/src/App.jsx` is
  the initial Vite React screen.
- `client/vite.config.js` configures the Vite development/build tooling.
- `server/src/app.js` configures the Express application and health endpoint.
- `server/src/server.js` loads environment settings and starts the HTTP server.
- `server/.env.example` documents the server's local environment variables.
- `.gitignore` excludes dependencies, generated output, and local environment
  files from version control.
