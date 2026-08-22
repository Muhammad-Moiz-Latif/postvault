<div align="center">

# 📝 PostVault

### A full-stack social publishing platform — write, discover, and connect.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Express%205-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-lightgrey?style=flat-square)](#-license)

</div>

---

## ✨ What is PostVault?

PostVault is a social publishing and community platform where users can create, discover, save, like, comment on, and follow authors. It pairs a modern React frontend with a secure Express + PostgreSQL backend — a solid foundation for a social blogging app or content-driven network.

<table>
<tr>
<td width="50%" valign="top">

### ✍️ Publishing
- Draft and published post states
- Rich content with tags, media, and author metadata
- Personalized dashboard for managing your work

</td>
<td width="50%" valign="top">

### 👥 Community
- Like, comment, and save posts
- Follow / unfollow authors
- Discovery pages and tag-based browsing

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🔐 Authentication
- Email/password signup and login
- Email verification flow
- Password reset / forgot-password
- Google OAuth sign-in

</td>
<td width="50%" valign="top">

### 🛡️ Security
- JWT access + refresh tokens
- Secure cookie-based refresh handling
- CORS restricted to trusted origins
- Protected, route-level access control

</td>
</tr>
</table>

---

## 🧰 Tech Stack

<table>
<tr><th>Frontend</th><th>Backend</th></tr>
<tr valign="top">
<td>

- React 19
- Vite
- TypeScript
- Tailwind CSS
- React Query
- React Router
- Axios
- Sonner (notifications)

</td>
<td>

- Node.js
- Express 5
- TypeScript
- PostgreSQL
- Drizzle ORM
- JWT authentication
- Passport.js + Google OAuth
- Cloudinary (media uploads)
- Nodemailer (email delivery)

</td>
</tr>
</table>

---

## 📂 Project Structure

```text
PostVault/
├── client/                 React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── server/                 Express backend
│   ├── src/
│   ├── drizzle/
│   ├── package.json
│   ├── drizzle.config.ts
│   └── tsconfig.json
├── .gitignore
├── README.md
└── package.json            (optional — root workspace scripts)
```

---

## ✅ Prerequisites

| Requirement | Notes |
|---|---|
| **Node.js** | 18+ and npm |
| **PostgreSQL** | Running database instance |
| **Cloudinary account** | For media uploads |
| **Gmail / SMTP account** | For email verification & password reset |
| **Google OAuth app** | For Google sign-in |

---

## ⚙️ Environment Setup

### 1 · Frontend

Create `client/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
```

### 2 · Backend

Create `server/.env`:

```env
PORT=4000
DATABASE_URL=postgresql://username:password@localhost:5432/postvault
FRONTEND_URL=http://localhost:5173

access_secret=your_access_secret
refresh_secret=your_refresh_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:4000/api/auth/google/callback

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

cloud_name=your_cloudinary_cloud_name
api_key=your_cloudinary_api_key
api_secret=your_cloudinary_api_secret
```

> ⚠️ For production deployments, use secured environment variables and set `NODE_ENV=production` when needed.

---

## 🚀 Installation

```bash
# Frontend
cd client
npm install

# Backend
cd server
npm install
```

---

## 🗄️ Database Setup

This project uses **Drizzle ORM** with PostgreSQL. After configuring `DATABASE_URL`, initialize the schema:

```bash
cd server
npx drizzle-kit generate
npx drizzle-kit migrate
```

For local development, you can push directly instead:

```bash
npx drizzle-kit push
```

---

## ▶️ Running the App

```bash
# terminal 1 — backend
cd server && npm run dev

# terminal 2 — frontend
cd client && npm run dev
```

| Service | URL |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:4000` |

---

## 📜 Available Scripts

<table>
<tr><th colspan="2">Client</th></tr>
<tr><td><code>npm run dev</code></td><td>Start the Vite dev server</td></tr>
<tr><td><code>npm run build</code></td><td>Build production bundle</td></tr>
<tr><td><code>npm run preview</code></td><td>Preview the built app</td></tr>
<tr><td><code>npm run lint</code></td><td>Run ESLint</td></tr>
</table>

<table>
<tr><th colspan="2">Server</th></tr>
<tr><td><code>npm run dev</code></td><td>Start backend in development mode</td></tr>
<tr><td><code>npm run build</code></td><td>Compile TypeScript</td></tr>
<tr><td><code>npm run start</code></td><td>Run the compiled server</td></tr>
</table>

---

## 🔌 API Overview

| Base Endpoint | Covers |
|---|---|
| `/api/auth` | Signup, login, logout, verification, Google OAuth, password reset |
| `/api/user` | User profiles, followers, saved posts, user-related actions |
| `/api/post` | Create, edit, delete, like, comment, and fetch posts |

---

## 🧭 Core User Flows

- Sign up and verify account email
- Log in and receive a JWT access token
- Create draft or published content
- Publish and view posts on the home feed
- Like and comment on content
- Save interesting posts for later
- Follow other creators and browse public profiles
- Manage personal posts and settings from the dashboard

---

## 🔒 Security Notes

- JWT-based access and refresh tokens are used for authenticated requests
- Cookies are configured for secure refresh-token handling
- CORS is restricted to trusted frontend origins
- OAuth and password flows make use of environment-backed secrets

---

## ☁️ Deployment

This project is structured for easy deployment as two separate services:

```text
Frontend  →  Vercel / Netlify        (root directory: client)
Backend   →  Render / Railway / VPS  (root directory: server)
```

Set all environment variables in the deployment environment and point the frontend to the deployed backend URL.

---

## 🔭 Future Improvements

- [ ] Real-time notifications
- [ ] Improved moderation and admin tools
- [ ] Richer post editing experience
- [ ] Advanced search and recommendations
- [ ] Mobile-first UI refinements

---

## 🤝 Contributing

Contributions are welcome! To improve PostVault:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

---

## 📄 License

This project is licensed under the **ISC** license.

## 📬 Contact

If you want to work on or extend this project, use the repository owner or your team's preferred contact method.

<div align="center">

---

Built with passion for creators, communities, and expressive writing. ✍️

</div>
