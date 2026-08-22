# PostVault

PostVault is a full-stack social publishing and community platform where users can create, discover, save, like, comment on, and follow authors. It combines a modern React frontend with a secure Express + PostgreSQL backend, making it a solid foundation for a social blogging app or content-driven network.

## Features

- User authentication with email/password signup and login
- Email verification flow
- Password reset and forgot-password support
- Google OAuth login
- Post creation with draft and published states
- Rich post content with tags, media upload, and author metadata
- Like, comment, and save post interactions
- Follow/unfollow user profiles
- Post discovery pages and tag-based browsing
- Personalized user profile dashboard
- Protected routes and JWT-based session handling

## Tech Stack

### Frontend
- React 19
- Vite
- TypeScript
- Tailwind CSS
- React Query
- React Router
- Axios
- Sonner for notifications

### Backend
- Node.js
- Express 5
- TypeScript
- PostgreSQL
- Drizzle ORM
- JWT authentication
- Passport.js with Google OAuth
- Cloudinary for media uploads
- Nodemailer for email delivery

## Project Structure

```bash
PostVault/
├── client/                 # React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── server/                 # Express backend
│   ├── src/
│   ├── drizzle/
│   ├── package.json
│   ├── drizzle.config.ts
│   └── tsconfig.json
├── .gitignore
├── README.md
└── package.json (optional at root if you choose to add workspace scripts)
```

## Prerequisites

Before running the project, make sure you have:

- Node.js 18+ and npm
- PostgreSQL database running
- A Cloudinary account
- A Gmail/SMTP account for email verification and password reset
- A Google OAuth app configured for Google sign-in

## Environment Setup

### 1) Frontend Environment

Create a `.env` file inside the `client` folder:

```env
VITE_BACKEND_URL=http://localhost:4000
```

### 2) Backend Environment

Create a `.env` file inside the `server` folder:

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

> Note: For production deployments, use secured environment variables and set `NODE_ENV=production` when needed.

## Installation

### Install frontend dependencies

```bash
cd client
npm install
```

### Install backend dependencies

```bash
cd server
npm install
```

## Database Setup

This project uses Drizzle ORM with PostgreSQL. After configuring `DATABASE_URL`, initialize the schema:

```bash
cd server
npx drizzle-kit generate
npx drizzle-kit migrate
```

If your workflow prefers pushing directly for local development, you can also use:

```bash
npx drizzle-kit push
```

## Running the App

### Start the backend

```bash
cd server
npm run dev
```

### Start the frontend

```bash
cd client
npm run dev
```

The frontend usually runs at:

- `http://localhost:5173`

The backend API usually runs at:

- `http://localhost:4000`

## Available Scripts

### Client

```bash
npm run dev      # start Vite dev server
npm run build    # build production bundle
npm run preview  # preview built app
npm run lint     # run ESLint
```

### Server

```bash
npm run dev      # start backend in development mode
npm run build    # compile TypeScript
npm run start    # run compiled server
```

## API Overview

The backend exposes routes under the following base endpoints:

- `/api/auth` — signup, login, logout, verification, Google OAuth, password reset
- `/api/user` — user profiles, followers, saved posts, and user-related actions
- `/api/post` — create, edit, delete, like, comment, and fetch posts

## Core User Flows

- Sign up and verify account email
- Log in and receive JWT access token
- Create draft or published content
- Publish and view posts on the home feed
- Like and comment on content
- Save interesting posts for later
- Follow other creators and browse public profiles
- Manage personal posts and settings from the dashboard

## Security Notes

- JWT-based access and refresh tokens are used for authenticated requests
- Cookies are configured for secure refresh-token handling
- CORS is restricted to trusted frontend origins
- OAuth and password flows make use of environment-backed secrets

## Deployment

This project is structured for easy deployment as two separate services:

1. Frontend: deploy the `client` app to Vercel or Netlify
2. Backend: deploy the `server` app to Render, Railway, or a VPS

Make sure to set all environment variables in the deployment environment and point the frontend to the deployed backend URL.

## License

This project is licensed under the ISC license.

## Future Improvements

- real-time notifications
- improved moderation and admin tools
- richer post editing experience
- advanced search and recommendations
- mobile-first UI refinements

## Contributing

Contributions are welcome. If you want to improve PostVault:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

## Contact

If you want to work on or extend this project, use the repository owner or your team’s preferred contact method.

---

Built with passion for creators, communities, and expressive writing.
