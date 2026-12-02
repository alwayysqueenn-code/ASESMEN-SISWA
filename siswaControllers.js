
const db = require('../config/database');

async function dashboard(req, res) {
    try {
        const userId = req.session.user.id;

        const [rows] = await db.execute(
            'SELECT status, pesan_siswa FROM pengajuan WHERE user_id = ?',
            [userId]
        );

        // Mengambil notifikasi milik siswa
        const [notifikasi] = await db.execute(
            `SELECT id, judul, pesan, status_dibaca, created_at
             FROM notifikasi
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        res.render('siswa/dashboard', {
            user: req.session.user,
            pengajuan: rows[0] || null,
            notifikasi
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Terjadi kesalahan pada server.');
    }
}

async function tampilFormulir(req, res) {
    try {
        const userId = req.session.user.id;

        const [rows] = await db.execute(
            `SELECT alamat, status_tinggal, kondisi_hunian,
                    kondisi_keluarga, kendala, foto
             FROM pengajuan
             WHERE user_id = ?`,
            [userId]
        );

        res.render('siswa/formulir', {
            pengajuan: rows[0] || null
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Terjadi kesalahan pada server.');
    }
}

async function simpanFormulir(req, res) {
    try {
        const userId = req.session.user.id;

        const alamat = typeof req.body.alamat === 'string'
            ? req.body.alamat.trim()
            : '';

        const status_tinggal = req.body.status_tinggal;
        const kondisi_hunian = req.body.kondisi_hunian;
        const kondisi_keluarga = req.body.kondisi_keluarga;

        const kendala = typeof req.body.kendala === 'string'
            ? req.body.kendala.trim()
            : '';

        // Nama file gambar yang baru diupload
        const fotoBaru = req.file ? req.file.filename : null;

        const statusTinggalValid = [
            'bersama_orang_tua',
            'wali_keluarga',
            'kos',
            'lainnya',
            'tidak_ingin_menjawab'
        ];

        const kondisiHunianValid = [
            'layak',
            'cukup',
            'perlu_perbaikan',
            'tidak_ingin_menjawab'
        ];

        const kondisiKeluargaValid = [
            'tinggal_dengan_orang_tua',
            'salah_satu_orang_tua',
            'wali_keluarga',
            'lainnya',
            'tidak_ingin_menjawab'
        ];

        if (
            !alamat ||
            typeof status_tinggal !== 'string' ||
            !statusTinggalValid.includes(status_tinggal) ||
            typeof kondisi_hunian !== 'string' ||
            !kondisiHunianValid.includes(kondisi_hunian) ||
            typeof kondisi_keluarga !== 'string' ||
            !kondisiKeluargaValid.includes(kondisi_keluarga)
        ) {
            return res.status(400).send(
                'Mohon lengkapi formulir dengan benar.'
            );
        }

        // Mengambil data pengajuan dan foto lama
        const [existing] = await db.execute(
            'SELECT id, foto FROM pengajuan WHERE user_id = ?',
            [userId]
        );

        if (existing.length > 0) {
            // Jika tidak upload gambar baru, gunakan foto lama
            const foto = fotoBaru || existing[0].foto;

            await db.execute(
                `UPDATE pengajuan
                 SET alamat = ?, status_tinggal = ?, kondisi_hunian = ?,
                     kondisi_keluarga = ?, kendala = ?, foto = ?
                 WHERE user_id = ?`,
                [
                    alamat,
                    status_tinggal,
                    kondisi_hunian,
                    kondisi_keluarga,
                    kendala || null,
                    foto,
                    userId
                ]
            );

            await db.execute(
                'INSERT INTO audit_log (user_id, pengajuan_id, aksi) VALUES (?, ?, ?)',
                [userId, existing[0].id, 'ubah']
            );

        } else {
            await db.execute(
                `INSERT INTO pengajuan
                 (user_id, alamat, status_tinggal, kondisi_hunian,
                  kondisi_keluarga, kendala, foto)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    alamat,
                    status_tinggal,
                    kondisi_hunian,
                    kondisi_keluarga,
                    kendala || null,
                    fotoBaru
                ]
            );

            const [hasil] = await db.execute(
                'SELECT id FROM pengajuan WHERE user_id = ?',
                [userId]
            );

            await db.execute(
                'INSERT INTO audit_log (user_id, pengajuan_id, aksi) VALUES (?, ?, ?)',
                [userId, hasil[0].id, 'ubah']
            );
        }

        res.redirect('/siswa/dashboard');

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menyimpan formulir.');
    }
}

module.exports = {
    dashboard,
    tampilFormulir,
    simpanFormulir
};
