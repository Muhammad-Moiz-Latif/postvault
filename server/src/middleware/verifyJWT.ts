import "dotenv/config";
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
    // header = Bearer ${token}
    const header = req.header('Authorization');

    if (!header) {
        return res.status(401).json({
            success: false,
            message: 'No authorization header'
        });
    }

    const [scheme, token] = header.split(" ");

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({
            success: false,
            message: 'Malformed authorization header'
        });
    }

    jwt.verify(token, process.env.access_secret!, { algorithms: ['HS256'] }, (err, decoded) => {
        if (err || !decoded || typeof decoded === "string") {
            return res.status(401).json({
                success: false,
                message: 'Token invalid or expired'
            });
        }

        req.user = {
            id: decoded.id,
            name: decoded.name,
        };

        next();
    });
};
