import express from 'express';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import passport from 'passport';
import { validateEnv, isProduction } from './config/env';
import { configurePassport } from './config/passport';
import { router as authRoutes } from './modules/auth/auth.route';
import { router as postRoutes } from './modules/post/post.routes';
import { router as userRoutes } from './modules/user/user.route';
import { apiLimiter } from './middleware/rateLimit';
import { errorHandler, notFound } from './middleware/errorHandler';

validateEnv();
configurePassport();

const app = express();

// In production the API sits behind a reverse proxy; without this every
// request would appear to come from the proxy's IP and share one rate limit.
if (isProduction) {
    app.set('trust proxy', 1);
}

// Sensible security headers. The API only returns JSON, and the frontend lives
// on another origin, so cross-origin resource sharing stays permissive for it.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const allowedOrigins = [
    process.env.FRONTEND_URL?.trim(),
    'http://localhost:5173',
    'https://v0-postvault.vercel.app'
].filter((origin): origin is string => Boolean(origin));

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }

        callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
}));

// Parses JSON bodies into req.body (small limit: real payloads are tiny, and
// images arrive as multipart through multer instead).
app.use(express.json({ limit: '100kb' }));

// parses application/x-www-form-urlencoded bodies
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

//middleware for cookies
app.use(cookieParser());

// Initialize Passport
app.use(passport.initialize());

app.use('/api', apiLimiter);

app.use("/api/auth", authRoutes);

app.use("/api/user", userRoutes);

app.use("/api/post", postRoutes);

app.use(notFound);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
