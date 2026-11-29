import 'dotenv/config';

// Variables the server cannot work without. Failing at boot is far easier to
// debug than a 500 on the first login request.
const required = ['DATABASE_URL', 'access_secret', 'refresh_secret', 'FRONTEND_URL'] as const;

// Variables that only disable one feature when missing.
const optional = [
    'cloud_name',
    'api_key',
    'api_secret',
    'EMAIL_USER',
    'EMAIL_PASS',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_CALLBACK_URL',
] as const;

export function validateEnv() {
    const missing = required.filter((key) => !process.env[key]?.trim());

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    const missingOptional = optional.filter((key) => !process.env[key]?.trim());

    if (missingOptional.length > 0) {
        console.warn(`Optional environment variables not set (related features will fail): ${missingOptional.join(', ')}`);
    }
}

export const isProduction = process.env.NODE_ENV === 'production';
