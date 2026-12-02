
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../public/uploads'));
    },

    filename: (req, file, cb) => {
        const namaFile = Date.now() + path.extname(file.originalname);
        cb(null, namaFile);
    }
});

const fileFilter = (req, file, cb) => {
    const tipeValid = ['image/jpeg', 'image/png', 'image/webp'];

    if (tipeValid.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('File harus berupa JPG, PNG, atau WEBP.'));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

module.exports = upload;
