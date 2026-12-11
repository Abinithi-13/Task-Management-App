# Task Management Application

MERN task management application for the Frigga Cloud Software Developer Intern assessment.

## Requirements

- Node.js and npm
- MongoDB Atlas cluster and database user
- A private JWT signing secret in `server/.env`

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

The Express API validates JWT configuration and connects to MongoDB Atlas
before listening. `GET /health` reports database connectivity without revealing
connection details.

### Configure Atlas and JWT

Create a least-privilege Atlas database user, restrict network access to your
development IP or an appropriate private network, and add the application URI
to `server/.env` as `MONGODB_URI`. Replace placeholders and URL-encode special
characters in the credentials. Set `JWT_SECRET` to a random value of at least
32 characters. Keep both values private and out of frontend variables and
version control.

### Authentication endpoints

- `POST /api/v1/auth/register`: accepts `name`, `email`, and `password`.
- `POST /api/v1/auth/login`: accepts `email` and `password`.
- `GET /api/v1/auth/me`: returns the current authenticated user.
- `POST /api/v1/auth/logout`: clears the browser session cookie.

Registration/login return safe user fields and set a short-lived JWT in an
HttpOnly cookie. The client sends credentialed requests. Cookies use
`SameSite=Lax` and `Secure` in production; cross-site deployments require
`SameSite=None`, HTTPS, and CSRF protection. State-changing auth requests check
the configured frontend origin; login and registration are rate limited.

### Task management API

Tasks belong to the authenticated user and store `title`, optional
`description`, `priority` (`Low`, `Medium`, `High`), `status` (`Pending`,
`In Progress`, `Completed`), optional UTC `dueDate`, and creation/update
timestamps. The server always derives task ownership from the verified session;
client-supplied owner ids are not accepted.

- `GET /api/v1/tasks`: list with optional `q`, `status`, `priority`, `sortBy`,
  `order`, `page`, and `limit` parameters.
- `POST /api/v1/tasks`: create an owned task.
- `GET /api/v1/tasks/:id`: read an owned task.
- `PATCH /api/v1/tasks/:id`: update allowed task fields.
- `DELETE /api/v1/tasks/:id`: delete an owned task.
- `GET /api/v1/dashboard/summary`: return owner-scoped total and status counts.

Date-only due dates use `YYYY-MM-DD` and are stored as UTC midnight. Task list
search is literal text over title and description; sort fields are allowlisted,
and pagination is limited to 100 items per page.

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
      Task.js
    routes/
    services/
    validators/
    app.js
    server.js
  tests/
```

## Key files

- `client/src/main.jsx` mounts the React application; `client/src/App.jsx`
  defines login, registration, and protected routes.
- `client/src/features/auth/` contains the forms, API calls, and auth session.
- `client/src/features/tasks/` contains the task dashboard, filters, editor,
  summary cards, list, and API integration.
- `client/vite.config.js` configures the Vite development/build tooling.
- `server/src/app.js` configures the Express application and health endpoint.
- `server/src/server.js` loads environment settings, validates JWT config, and
  starts HTTP only after Atlas connects.
- `server/src/config/database.js` manages the Mongoose connection/status.
- `server/src/models/Task.js` stores owner-scoped tasks with due dates,
  priority, status, and timestamps.
- `server/src/routes/taskRoutes.js` and `dashboardRoutes.js` expose authenticated
  task and per-user summary APIs.
- `server/.env.example` documents the server's local environment variables.
- `.gitignore` excludes dependencies, generated output, and local environment
  files from version control.
