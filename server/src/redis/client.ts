import { createClient } from 'redis';
import 'dotenv/config';

const rawHost = process.env.REDIS_HOST || '';
const rawPort = process.env.REDIS_PORT || '';
const rawPass = process.env.REDIS_PASS || '';

const REDIS_HOST = rawHost.replace(/^['"]|['"]$/g, '').trim();
const REDIS_PORT = Number(rawPort.toString().replace(/^['"]|['"]$/g, '').trim()) || undefined;
const REDIS_PASS = rawPass.replace(/^['"]|['"]$/g, '').trim() || undefined;

export const client = createClient({
    username: 'default',
    password: REDIS_PASS,
    socket: {
        host: REDIS_HOST,
        port: REDIS_PORT
    }
});

client.on('connect', () => console.log('Redis Client is connecting...'));
client.on('ready', () => console.log('Redis Client is ready!'));
client.on('error', err => console.log('Redis Client Error', err));

export async function startClient() {
    if (!REDIS_HOST) {
        console.log('REDIS_HOST not set — skipping Redis connection (development).');
        return;
    }

    try {
        await client.connect();
    } catch (error) {
        console.error('Redis connection failed with error: ', error);
    }
};

