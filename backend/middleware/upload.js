import multer from 'multer';
import fs from 'fs';
import crypto from 'crypto';

// Only these raster formats are accepted (never SVG/HTML/executables).
const EXT_BY_MIME = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

const storage = multer.diskStorage({
    destination: 'uploads',
    // Random safe filename — never derived from the user-supplied name.
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomUUID()}${EXT_BY_MIME[file.mimetype] || '.img'}`),
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (EXT_BY_MIME[file.mimetype]) cb(null, true);
        else cb(new Error('Only JPG, PNG or WebP images are allowed'));
    },
});

// Verify magic bytes match an allowed image type; delete + reject otherwise.
const checkMagicBytes = (req, res, next) => {
    if (!req.file) return next();
    const path = req.file.path;
    const buf = Buffer.alloc(12);
    const fd = fs.openSync(path, 'r');
    fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    const isJpeg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
    const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    const mimeMatches = (req.file.mimetype === 'image/jpeg' && isJpeg)
        || (req.file.mimetype === 'image/png' && isPng)
        || (req.file.mimetype === 'image/webp' && isWebp);
    if (!mimeMatches) {
        fs.unlink(path, () => { });
        return res.status(400).json({ success: false, message: 'Uploaded file is not a valid image' });
    }
    next();
};

// Usage: [uploadImage, checkMagicBytes] in a route chain.
export const uploadImage = upload.single('image');
export const verifyImageContent = checkMagicBytes;
