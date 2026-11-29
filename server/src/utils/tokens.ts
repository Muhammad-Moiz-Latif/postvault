import jwt from 'jsonwebtoken';
import type { CookieOptions } from 'express';
import { isProduction } from '../config/env';

const ACCESS_TTL = '15m';
const REFRESH_TTL = '1d';

type TokenUser = { id: string; name: string };

export const signAccessToken = (user: TokenUser) =>
    jwt.sign({ id: user.id, name: user.name }, process.env.access_secret!, { expiresIn: ACCESS_TTL });

export const signRefreshToken = (user: TokenUser) =>
    jwt.sign({ id: user.id, name: user.name }, process.env.refresh_secret!, { expiresIn: REFRESH_TTL });

// Single source of truth for the refresh cookie so login, Google login and
// logout can never drift apart.
export const refreshCookieOptions: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
};

export const refreshCookieMaxAge = 24 * 60 * 60 * 1000;
