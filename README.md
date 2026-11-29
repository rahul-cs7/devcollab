# DevCollab

A MERN collaboration workspace inspired by the supplied dark purple design. React is the view layer; Express controllers and routes implement business operations; Mongoose models persist users and projects.

## Run locally

Requires Node.js 20.19+ and MongoDB (local or Atlas).

```sh
npm install
cp .env.example .env
# Set a strong JWT_SECRET in .env and your MONGODB_URI
npm run dev
```

Open http://localhost:5173. The API runs on port 5001. Start your local MongoDB service first, or supply an Atlas URI. Never commit `.env`.

For a UI-only preview without MongoDB: `npm run dev -w client`. The demo workspace can be browsed without an account. Saving changes requires signup/login and writes to MongoDB. Demo data is separate from signed-in records and is not automatically imported.

## Included

- Signup/login, hashed passwords, JWT sessions, profile editing, logout and rate limits.
- Project creation/search, stack tags, activity feeds and notifications.
- Project teams: owners can add existing registered users by email.
- Task board with persistent status changes and a saved shared-code workspace (last save wins; refresh before editing).
- Code review history and optional AI suggestions.
- Manually recorded test outcomes, release URLs, and team feedback.
- Responsive dashboard, forms, validation, empty states, and error messages.

AI requests require `AI_API_KEY`; `AI_BASE_URL` and `AI_MODEL` are optional. Without a key, the app explains configuration rather than generating a contextual review. User code is sent to the configured AI provider. AI suggestions must be reviewed by a person.

Testing and deployment screens record results from external runners/hosts. They do not execute user code or deploy repositories. Collaboration uses shared project records; live cursors in the homepage illustration are decorative. There is no WebSocket co-editing service. Notifications summarize project activity rather than sending email or push messages.

## Structure

```
client/src/main.jsx          React views and UI state
client/src/style.css         Responsive styling
server/models/              Mongoose models
server/controllers/         Authentication and project operations
server/routes/              API endpoints
server/middleware/          JWT authorization
server/services/            Optional AI provider integration
server/tests/               API integration checks
```

## Build and verify

```sh
npm run build
npm test
# Include database integration tests against a disposable test database:
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/devcollab_test npm test
npm start
```

Production Express serves `client/dist` and the API from one origin. Configure TLS at your reverse proxy and supply environment variables through your hosting provider. This project needs a Node.js server and MongoDB; static hosting alone cannot run the backend.

## API

Public: `GET /api/health`, `POST /api/auth/signup`, `POST /api/auth/login`.
Authenticated: `GET/PATCH /api/auth/me`, `GET/POST /api/projects`, `PATCH /api/projects/:id`, `POST /api/assistant`.

Project PATCH operations use an `action`: `code`, `task`, `taskStatus`, `member`, `review`, `test`, `deploy`, or `feedback`. Project access is restricted to owner/members. Only the owner can add members. Successful sessions return a bearer token; the browser stores it locally. For a hardened public deployment, consider HttpOnly cookie sessions, account verification, password recovery and organization-level audit logs.

If Docker is available, `docker compose up -d` starts the included local MongoDB service with a persistent volume.

## Connected database

`MONGODB_URI` supplies your cluster credentials; `MONGODB_DB_NAME=devcollab` explicitly selects the application database even when the URI defaults to `test`. `npm run db:setup` initializes the `users` and `projects` collections and the unique email index. Startup performs the same initialization before serving requests. Passwords are bcrypt hashes; tokens authenticate subsequent requests. Projects contain team members, tasks, shared code, reviews, test results, deployment records, feedback and activity.

Run `npm run test:persistence` to create a temporary user and project, verify signup and hashed password storage, reconnect to MongoDB, log in again, and verify the saved project content. The script removes only its temporary records afterwards.

After configuring `.env`, start both services with `npm run dev`, open http://localhost:5173, choose **Log in / Sign up**, and create your own account. Your real account and projects remain in MongoDB across logout, browser refresh and server restart. Existing records in another database such as `test` are not moved automatically.
# devcollab
