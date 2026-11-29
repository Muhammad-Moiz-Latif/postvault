import multer from 'multer'

const storage = multer.memoryStorage();

export const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB - matches the limit enforced by the client forms
    },
    fileFilter(req, file, callback) {
        if (file.mimetype.startsWith("image/")) {
            callback(null, true);
        } else {
            callback(new Error("only image file types are allowed"))
        }
    },
});