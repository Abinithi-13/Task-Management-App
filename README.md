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

  ## AI-Assisted Development – Code0 Experience

Code0 was used as an AI-assisted development tool during the development of TaskFlow. It helped with code analysis, implementation planning, debugging, and reviewing the application structure.

The generated implementations and suggestions were reviewed and tested independently.

### Development Activity 1: MongoDB Atlas Integration

- **Task:** Integrating MongoDB Atlas with the Express backend.
- **How Code0 helped:** Analysed the existing backend structure and planned the database connection using Mongoose. Helped implement reusable database configuration, environment variable handling, and database connection health checks.
- **Independent verification:** Checked the environment configuration and tested the health endpoint to verify the database connection.
- **Outcome:** Successfully established MongoDB Atlas connectivity and added database health monitoring.

### Development Activity 2: User Authentication

- **Task:** Implementing secure user registration and login.
- **How Code0 helped:** Assisted with backend authentication architecture, password hashing, JWT-based authentication, protected routes, and frontend authentication flow.
- **Independent verification:** Tested registration, login, session persistence after refresh, logout, invalid password handling, and protected dashboard access.
- **Outcome:** Implemented user authentication with protected application routes.

### Development Activity 3: Task Management Module

- **Task:** Developing the main task management functionality.
- **How Code0 helped:** Assisted with implementing task creation, viewing, updating, deletion, search, filtering, sorting, pagination, and dashboard statistics.
- **Independent verification:** Reviewed task API behavior, checked validation and authentication requirements, and ran backend tests.
- **Outcome:** Developed an authenticated task management module with user-specific task access.

### Development Activity 4: Testing and Debugging

- **Task:** Validating backend APIs and application workflows.
- **How Code0 helped:** Assisted in investigating test failures, reviewing API behavior, and identifying potential validation and security issues.
- **Independent verification:** Ran backend automated tests, checked frontend build and lint results, and manually tested the authentication workflow.
- **Outcome:** Improved application reliability and verified the major authentication and task management workflows.

### My Learning and Independent Contribution

Code0 helped accelerate development and provided implementation guidance. I reviewed the generated code, understood the application flow, configured the development environment, tested the features, and independently verified the major workflows. I also used the development and debugging process to improve my understanding of the MERN stack.

<img width="947" height="391" alt="image" src="https://github.com/user-attachments/assets/9a24a0ae-13b7-4e1a-9e8a-ac048b8ec9b9" />
<img width="1857" height="935" alt="image" src="https://github.com/user-attachments/assets/97856623-ced5-46e6-96ba-3b74e76cedb6" />

## Application Screenshots

### Dashboard
<img width="1899" height="908" alt="image" src="https://github.com/user-attachments/assets/7de8739a-b29b-4604-9182-98d5130a478f" /><br>
### Login
<img width="680" height="755" alt="image" src="https://github.com/user-attachments/assets/e7c65408-2e59-41ee-a6b4-ec7639eebdfd" /><br>
### Registration
<img width="624" height="863" alt="image" src="https://github.com/user-attachments/assets/f5234d5a-5497-4dc5-98a7-c670a7bd3db2" /><br>
### Create Task
<img width="664" height="669" alt="image" src="https://github.com/user-attachments/assets/a25f0365-fd5a-4975-b467-3865e648d27a" /><br>
### Search and Filters
<img width="1404" height="683" alt="image" src="https://github.com/user-attachments/assets/fb314231-a844-4ca3-9063-2b8599c57060" /><br>
### API Testing
<img width="1428" height="357" alt="image" src="https://github.com/user-attachments/assets/b95eb0de-b723-4f56-b430-91d7c45f755d" /><br>
### Automated Test Results
<img width="1426" height="345" alt="image" src="https://github.com/user-attachments/assets/88ad069d-f355-41cf-82d8-acb4c4d8f875" /><br>
### MongoDB Atlas
<img width="1804" height="702" alt="image" src="https://github.com/user-attachments/assets/689bf08b-233a-4ef9-8c25-c78079d30c5c" /><br>
