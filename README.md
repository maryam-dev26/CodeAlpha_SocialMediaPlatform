# Vynkverse

Vynkverse is a developer learning and peer-support community platform. Members share learning journeys, ask for help, showcase projects, and recommend useful resources. The app is split into a React single-page frontend and an Express/MongoDB REST API.

> Built as part of the CodeAlpha Full Stack Development Internship (Social Media Platform project).

## Live demo

- Frontend: `<https://code-alpha-social-media-platform-gamma.vercel.app/>` 
- API: `<https://codealpha-socialmediaplatform-m99d.onrender.com>` 

## Features

- Account registration, login, logout, and automatic session refresh.
- Four post types: `journey`, `help`, `showcase`, and `resource`.
- Feed with type filtering and pagination.
- Create, edit, and delete your own posts.
- Likes with one like per user and idempotent like/unlike requests.
- Comments, with deletion allowed for the comment author or the post owner.
- "Solved" status on help posts, editable only by the post author.
- Responsive three-column layout with a mobile navigation bar.
- Profile page showing the signed-in user's details, skills, and interests.

## Screenshots

### Desktop & Mobile Views

| Feed | Post Composer |
|:---:|:---:|
| ![Vynkverse Feed](docs/screenshots/feed.png) | ![Post Composer](docs/screenshots/composer.png) |
| **Help Post & Comments** | **Mobile Responsive Layout** |
| ![Help Post and Comments](docs/screenshots/help-comments.png) | ![Mobile Layout](docs/screenshots/mobile.png) |

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, oxlint.
- **Backend:** Node.js, Express 5, Mongoose 9, MongoDB, zod, JSON Web Tokens, bcryptjs, helmet, express-rate-limit, cookie-parser, cors.
- **Tests:** Node.js built-in test runner with `mongodb-memory-server`.

## Project structure

```
social-media-platform/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── comment/       # CommentSection, CommentItem, CommentForm
│   │   │   ├── common/        # Avatar, FormField
│   │   │   ├── layout/        # LeftSidebar, MobileNavigation, RightSidebar
│   │   │   └── post/          # PostCard, PostComposer, PostForm, PostEditForm
│   │   ├── context/           # AuthContext, AuthProvider
│   │   ├── hooks/             # useAuth
│   │   ├── layouts/           # AppLayout, AuthLayout
│   │   ├── pages/             # FeedPage, LoginPage, RegisterPage, ProfilePage
│   │   ├── routes/            # GuestRoute, ProtectedRoute
│   │   ├── services/          # api client and feature services
│   │   ├── types/             # Shared TypeScript interfaces
│   │   ├── utils/             # Helpers for errors, redirects, post types
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── vercel.json            # API rewrite and SPA fallback
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── config/            # MongoDB connection
│   │   ├── controllers/       # Auth, post, comment, like handlers
│   │   ├── middleware/        # Auth, Origin validation, rate limiters
│   │   ├── models/            # User, Post, Comment, Like, RefreshToken
│   │   ├── routes/            # Auth and post routes
│   │   ├── utils/             # Tokens, password hashing, user mapping
│   │   ├── validators/        # zod request schemas
│   │   ├── app.js             # Express app setup
│   │   └── server.js          # Env loading and startup
│   ├── tests/                 # API integration and validation tests
│   └── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Local setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

On Windows Command Prompt, use `copy .env.example .env` instead.

Fill in `backend/.env`, then start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `GET /api/health`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

In development the Vite dev server proxies `/api` requests to `http://localhost:5000` (see `vite.config.ts`). Alternatively, set `VITE_API_URL=http://localhost:5000` in `frontend/.env.development`.

`frontend/.env.development` and `frontend/.env.production` are git-ignored. Do not commit real environment files.

## Environment variables

Create `backend/.env` from `backend/.env.example`:

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | Port the Express server listens on | `5000` |
| `NODE_ENV` | Runtime mode; production enables `Secure` cookies | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/vynkverse` |
| `JWT_ACCESS_SECRET` | Secret used to sign access tokens | long random string |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens | long random string |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin for CORS and Origin validation | `http://localhost:5173` |

Use different, long, random values for the two JWT secrets. Never commit `.env`.

**Frontend:** `VITE_API_URL` is optional.

- Leave it empty or unset to call the API at the same origin (`/api/...`). This is what production uses together with the `vercel.json` rewrite.
- Set it to `http://localhost:5000` to call the development API directly.

## API overview

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Start a session |
| `POST` | `/api/auth/refresh` | Refresh cookie | Rotate the refresh token |
| `POST` | `/api/auth/logout` | Public | Revoke the refresh token and clear cookies |
| `GET` | `/api/auth/me` | Authenticated | Return the current user |
| `GET` | `/api/posts` | Public | List posts with `page`, `limit`, and optional `type` |
| `POST` | `/api/posts` | Authenticated | Create a post |
| `PATCH` | `/api/posts/:id` | Post author | Update a post and help-post solved status |
| `DELETE` | `/api/posts/:id` | Post author | Delete a post with its comments and likes |
| `GET` | `/api/posts/:postId/comments` | Public | List a post's comments |
| `POST` | `/api/posts/:postId/comments` | Authenticated | Add a comment |
| `DELETE` | `/api/posts/:postId/comments/:commentId` | Comment author or post author | Delete a comment |
| `POST` | `/api/posts/:postId/like` | Authenticated | Like a post (idempotent) |
| `DELETE` | `/api/posts/:postId/like` | Authenticated | Unlike a post (idempotent) |
| `GET` | `/api/health` | Public | Server and database health |

## Security measures

- Passwords are hashed with bcryptjs and never returned by the API.
- Access and refresh tokens are signed JWTs and checked for their expected `type` claim.
- Refresh tokens are stored only as SHA-256 hashes, are single-use, rotate on refresh, and expire automatically through a TTL index.
- Auth cookies are `httpOnly`, use `SameSite=Lax`, are `Secure` in production, and are scoped to `/` (access) and `/api/auth` (refresh).
- State-changing requests must come from the exact `CLIENT_URL` origin.
- Helmet sets security headers on API responses.
- Login and registration are rate limited; refresh is rate limited only when a refresh cookie is present, so guests are not throttled.
- Request bodies are validated with strict zod schemas, and Mongoose enforces additional model constraints.
- Post and comment responses expose only public author fields (`name`, `username`, `avatarUrl`), never email.

## Testing and quality checks

Run the backend test suite:

```bash
cd backend
npm test
```

The tests use `mongodb-memory-server`, so they do not need a running MongoDB instance.

Build and lint the frontend:

```bash
cd frontend
npm run build
npm run lint
```

## Deployment

### Database

Create a MongoDB Atlas cluster and copy its connection string into the Render service's `MONGO_URI`.

### Backend on Render

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `CLIENT_URL`.
- Set `CLIENT_URL` to the exact deployed frontend origin (scheme and host, no trailing slash).

### Frontend on Vercel

- Root directory: `frontend`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Leave `VITE_API_URL` empty or unset so the browser calls the same-origin `/api` path.
- `frontend/vercel.json` rewrites `/api/*` to the deployed Render API and falls back to `/index.html` for client-side routes.
- Update the rewrite destination in `frontend/vercel.json` if the Render service URL changes.
- Because the browser sees the Vercel origin for API calls, auth cookies flow through the rewrite as same-origin cookies.

### Post-deploy checks

- `GET <api>/api/health` returns `200` with `database` set to `connected`.
- Register, log in, refresh the page, and confirm the session persists.
- Create, edit, delete, like, comment, and mark a help post solved.
- Confirm `CLIENT_URL` matches the frontend origin exactly, otherwise state-changing requests return `403`.

## Future work

- Follow/unfollow between members.
- Explore and search across posts and people.
- Public user profiles.
- Profile editing (name, bio, avatar, skills, interests).
- Image uploads for posts and avatars.
- Nested comment replies.
- Notifications for likes, comments, and answers.
- Redis-backed rate limiting for multi-instance deployments.

## Status

Active development. The core social features and authentication flow are implemented.
