import { createClient } from 'redis';
import 'dotenv/config';

export const client = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT)
    }
});

client.on('connect', () => console.log('Redis Client is connecting...'));
client.on('ready', () => console.log('Redis Client is ready!'));
client.on('error', err => console.log('Redis Client Error', err));

export async function startClient() {
    try {
        await client.connect();
    } catch (error) {
        console.error('Redis connection failed with error: ', error);
    }
};

