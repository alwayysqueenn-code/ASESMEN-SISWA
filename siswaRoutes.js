
const express = require('express');
const router = express.Router();

const siswaController = require('../controllers/siswaControllers');
const { ensureRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/dashboard', ensureRole('siswa'), siswaController.dashboard);

router.get('/formulir', ensureRole('siswa'), siswaController.tampilFormulir);

// Proses formulir sekaligus upload gambar
router.post(
    '/formulir',
    ensureRole('siswa'),
    upload.single('foto'),
    siswaController.simpanFormulir
);

module.exports = router;
