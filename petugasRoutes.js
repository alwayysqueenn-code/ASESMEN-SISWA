const express = require('express');
const router = express.Router();

const petugasController = require('../controllers/petugasControllers');
const { ensureRole } = require('../middleware/auth');

router.get('/dashboard', ensureRole('petugas'), petugasController.dashboard);

router.get('/pengajuan', ensureRole('petugas'), petugasController.daftarPengajuan);

router.get('/pengajuan/:id', ensureRole('petugas'), petugasController.detailPengajuan);

router.post('/pengajuan/:id', ensureRole('petugas'), petugasController.ubahPengajuan);

router.get('/audit', ensureRole('petugas'), petugasController.auditLog);

router.get('/ekspor', ensureRole('petugas'), petugasController.eksporPDF);

module.exports = router;