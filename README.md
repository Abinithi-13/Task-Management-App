# TaskFlow – MERN Task Management Application

A full-stack task management application built with the MERN stack for the **Frigga Cloud Software Developer Intern assessment**. TaskFlow allows authenticated users to manage their own tasks, track progress, and organize work using search, filters, sorting, and pagination.

## Features

- User registration and login.
- Secure password hashing and JWT authentication using an HttpOnly cookie.
- Protected frontend routes and authenticated backend APIs.
- Create, view, update, and delete personal tasks.
- Task priorities: `Low`, `Medium`, and `High`.
- Task statuses: `Pending`, `In Progress`, and `Completed`.
- Search tasks by title and description.
- Filter tasks by status and priority.
- Sort and paginate task results.
- Dashboard summary with owner-specific task counts.
- MongoDB Atlas persistence through Mongoose.
- Backend validation, centralized error handling, and authentication rate limiting.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, HttpOnly cookies, bcrypt |
| Testing / tooling | Node.js test runner, npm, ESLint, Vite |

> The table describes the technologies used by the project. Refer to `client/package.json` and `server/package.json` for the exact dependency versions.

## System Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[React + Vite Frontend]
    B -->|Credentialed HTTP requests| C[Express REST API]
    C --> D[Authentication Middleware]
    D --> E[Controllers and Services]
    E --> F[Mongoose Models]
    F --> G[(MongoDB Atlas)]
    C --> H[Health Endpoint]
```

The React frontend communicates with the Express API. The backend validates requests, authenticates users, and uses Mongoose to read and write data in MongoDB Atlas. Task ownership is derived from the authenticated session on the server.

## Project Structure

```text
Task-Management-App/
├── client/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   └── tasks/
│       ├── hooks/
│       ├── pages/
│       ├── routes/
│       └── styles/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
├── README.md
└── .gitignore
```

## Key Files

### Frontend

- `client/src/main.jsx` mounts the React application.
- `client/src/App.jsx` defines the application routes.
- `client/src/features/auth/` contains authentication forms, API calls, and session handling.
- `client/src/features/tasks/` contains the task dashboard, filters, editor, summary cards, list, and API integration.
- `client/vite.config.js` configures Vite.

### Backend

- `server/src/app.js` configures the Express application and health endpoint.
- `server/src/server.js` loads environment settings, validates JWT configuration, and starts the HTTP server after the database connection succeeds.
- `server/src/config/database.js` manages the Mongoose connection and database status.
- `server/src/models/Task.js` defines the task schema, including ownership, due dates, priority, status, and timestamps.
- `server/src/routes/taskRoutes.js` and `dashboardRoutes.js` expose authenticated task and dashboard APIs.
- `server/.env.example` documents the local server environment variables.
- `.gitignore` excludes dependencies, generated output, and local environment files from version control.

## Requirements

- Node.js and npm.
- A MongoDB Atlas cluster and database user.
- A private JWT signing secret for the backend.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Abinithi-13/Task-Management-App.git
cd Task-Management-App
```

### 2. Install frontend dependencies

```powershell
cd client
npm install
```

### 3. Configure the backend environment

Open a second terminal from the project root:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` and provide the required values. At minimum, configure:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
```

Use the actual variable names shown in `server/.env.example` if that file contains additional required settings.

### 4. Configure MongoDB Atlas and JWT

1. Create a MongoDB Atlas database user with only the permissions the application needs.
2. Restrict Atlas network access to your development IP or an appropriate private network.
3. Copy the Atlas connection URI into `MONGODB_URI` in `server/.env`.
4. Replace placeholders and URL-encode special characters in database credentials.
5. Set `JWT_SECRET` to a randomly generated value of at least 32 characters.

Keep `server/.env` private. Do not commit it, share its contents, or place secrets in frontend environment variables. The repository includes `server/.env.example` as a configuration template.

## Running the Application

Run the frontend and backend in separate terminals.

**Terminal 1 – Frontend**

```powershell
cd client
npm run dev
```

**Terminal 2 – Backend**

```powershell
cd server
npm run dev
```

Open the local frontend URL printed by Vite in the terminal. The backend must be configured and connected to MongoDB Atlas before it starts listening.

### Health Check

```http
GET /health
```

The health endpoint reports whether the server is running and whether the database is connected. It does not expose database connection details.

## API Documentation

The API base URL depends on the backend port configured in the project.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Register with `name`, `email`, and `password`. |
| `POST` | `/api/v1/auth/login` | Authenticate with `email` and `password`. |
| `GET` | `/api/v1/auth/me` | Return the current authenticated user. |
| `POST` | `/api/v1/auth/logout` | Clear the browser session cookie. |

Registration and login return safe user fields and set a short-lived JWT in an HttpOnly cookie. The frontend sends credentialed requests. Cookies use `SameSite=Lax` and `Secure` in production. Cross-site deployments require `SameSite=None`, HTTPS, and appropriate CSRF protection. State-changing authentication requests check the configured frontend origin, and login/registration requests are rate limited.

### Tasks

Tasks belong to the authenticated user. The server derives ownership from the verified session; client-supplied owner IDs are not accepted.

Task fields include:

- `title`
- Optional `description`
- `priority`: `Low`, `Medium`, or `High`
- `status`: `Pending`, `In Progress`, or `Completed`
- Optional UTC `dueDate`
- Creation and update timestamps

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/tasks` | List the authenticated user's tasks. |
| `POST` | `/api/v1/tasks` | Create a task for the authenticated user. |
| `GET` | `/api/v1/tasks/:id` | Read an owned task. |
| `PATCH` | `/api/v1/tasks/:id` | Update allowed fields of an owned task. |
| `DELETE` | `/api/v1/tasks/:id` | Delete an owned task. |
| `GET` | `/api/v1/dashboard/summary` | Return owner-scoped total and status counts. |

The task list endpoint supports optional `q`, `status`, `priority`, `sortBy`, `order`, `page`, and `limit` query parameters. Search is literal text over title and description, sort fields are allowlisted, and pagination is limited to 100 items per page. Date-only due dates use `YYYY-MM-DD` and are stored as UTC midnight.

## Application Screenshots

### Dashboard

![TaskFlow dashboard](https://github.com/user-attachments/assets/7de8739a-b29b-4604-9182-98d5130a478f)

### Login

![TaskFlow login page](https://github.com/user-attachments/assets/e7c65408-2e59-41ee-a6b4-ec7639eebdfd)

### Registration

![TaskFlow registration page](https://github.com/user-attachments/assets/f5234d5a-5497-4dc5-98a7-c670a7bd3db2)

### Create Task

![Create task form](https://github.com/user-attachments/assets/a25f0365-fd5a-4975-b467-3865e648d27a)

### Search and Filters

![Task search and filters](https://github.com/user-attachments/assets/fb314231-a844-4ca3-9063-2b8599c57060)

## API Testing

The following screenshot shows API testing evidence captured during development. Ensure that cookies, authorization headers, tokens, and personal data are not exposed in public screenshots.

![API testing evidence](https://github.com/user-attachments/assets/b95eb0de-b723-4f56-b430-91d7c45f755d)

## Automated Test Results

Backend automated test evidence:

![Automated test results](https://github.com/user-attachments/assets/88ad069d-f355-41cf-82d8-acb4c4d8f875)

Frontend build and lint checks were also run during verification. Test results can vary with subsequent code changes; rerun the commands before relying on them:

```bash
# From the project root
npm --prefix server test

# From the client directory
npm run build
npm run lint
```

## MongoDB Atlas

The screenshot below shows the MongoDB Atlas database view used during development. Before publishing, ensure that database names, email addresses, document contents, and other personal or sensitive information are hidden where appropriate. Never include connection strings or credentials.

![MongoDB Atlas database evidence](https://github.com/user-attachments/assets/689bf08b-233a-4ef9-8c25-c78079d30c5c)

## Code0 AI-Assisted Development Experience

Code0 was used as an AI-assisted development tool during the development of TaskFlow for repository analysis, implementation planning, coding assistance, and review. The following activities summarize the workstreams recorded during development. The descriptions of independent verification refer to the checks performed during the project; they do not imply that every line of code was written manually.

### Activity 1: MongoDB Atlas Integration

- **Task:** Integrate MongoDB Atlas with the Express backend.
- **Code0 assistance:** Helped analyse the backend structure and plan the Mongoose connection, environment configuration, reusable database setup, and database health reporting.
- **Independent verification:** Tested the health endpoint and checked that the application reported database connectivity.
- **Outcome:** Added reusable MongoDB connection handling and a health endpoint that reports database status without exposing connection details.

### Activity 2: User Authentication

- **Task:** Implement user registration, login, logout, and protected access.
- **Code0 assistance:** Assisted with authentication architecture and implementation planning for password hashing, JWT-based sessions, protected backend routes, and frontend authentication flow.
- **Independent verification:** Manually tested registration, login, session persistence after refresh, logout, incorrect-password rejection, and dashboard protection after logout.
- **Outcome:** Implemented an authentication flow with an HttpOnly session cookie and protected routes.

### Activity 3: Task Management

- **Task:** Build the task management functionality.
- **Code0 assistance:** Assisted with planning and implementation of the task API, data model, frontend task views, and dashboard functionality.
- **Independent verification:** Reviewed the task workflows and ran the backend automated tests.
- **Outcome:** Implemented task creation, viewing, updating, deletion, user-specific access, search, filtering, sorting, pagination, and dashboard summary counts.

### Activity 4: Testing and Debugging

- **Task:** Validate major application workflows and investigate development issues.
- **Code0 assistance:** Assisted with reviewing implementation and investigating test and API issues.
- **Independent verification:** Ran backend automated tests and frontend build/lint checks, and manually tested the authentication workflow.
- **Outcome:** Identified and checked issues during development and verified the major authentication and task-management workflows.

### Learning and Independent Contribution

Code0 provided development assistance and implementation guidance. I reviewed the resulting changes, configured the local environment, ran the application, tested important user workflows, and checked the backend tests and frontend build/lint results. This process helped me understand the React frontend, Express APIs, MongoDB integration, authentication flow, and the importance of independently verifying AI-assisted code.

## Known Limitations

- No deployed application URL is currently documented in this repository; the setup instructions describe local development.
- The application requires a reachable MongoDB Atlas database and valid backend environment variables to start.
- Cross-site production deployments need appropriate cookie, HTTPS, and CSRF configuration.

## Future Improvements

The following are possible future enhancements and are not claims about currently implemented functionality:

- Add automated frontend component and end-to-end tests.
- Add a deployed demo environment with secure environment-variable management.
- Add task reminders and notifications.
- Add optional task labels and more advanced reporting.
- Add CI checks for tests, linting, and production builds.

## Security Notes

- Never commit `server/.env` or publish database credentials, JWT secrets, cookies, or access tokens.
- Use a least-privilege MongoDB Atlas database user.
- Restrict database network access.
- Use HTTPS and secure cookie settings in production.
- Do not expose password hashes or private user information in screenshots or documentation.
