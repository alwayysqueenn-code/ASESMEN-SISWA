
const db = require('../config/database');

const statusValid = [
    'belum_ditinjau',
    'perlu_komunikasi',
    'dirujuk_bk',
    'dalam_pendampingan',
    'selesai'
];

function validasiId(id) {
    return /^\d+$/.test(id) && Number(id) > 0;
}

function teksOpsional(value) {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    if (typeof value !== 'string') {
        return undefined;
    }

    const hasil = value.trim();

    return hasil || null;
}

async function dashboard(req, res) {
    try {
        const [rows] = await db.execute(
            `SELECT status, COUNT(*) AS jumlah
             FROM pengajuan
             GROUP BY status`
        );

        await db.execute(
            'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
            [req.session.user.id, 'lihat']
        );

        res.render('petugas/dashboard', {
            dataStatus: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal memuat dashboard.');
    }
}

async function daftarPengajuan(req, res) {
    try {
        const [rows] = await db.execute(
            `SELECT pengajuan.id, users.nama, users.kelas,
                    pengajuan.status, pengajuan.updated_at
             FROM pengajuan
             JOIN users ON pengajuan.user_id = users.id
             ORDER BY pengajuan.updated_at DESC`
        );

        await db.execute(
            'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
            [req.session.user.id, 'lihat']
        );

        res.render('petugas/daftar', {
            pengajuan: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal memuat daftar pengajuan.');
    }
}

async function detailPengajuan(req, res) {
    try {
        const id = req.params.id;

        if (!validasiId(id)) {
            return res.status(400).send('ID pengajuan tidak valid.');
        }

        const [rows] = await db.execute(
            `SELECT pengajuan.*, users.nama, users.username, users.kelas
             FROM pengajuan
             JOIN users ON pengajuan.user_id = users.id
             WHERE pengajuan.id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).send('Pengajuan tidak ditemukan.');
        }

        await db.execute(
            'INSERT INTO audit_log (user_id, pengajuan_id, aksi) VALUES (?, ?, ?)',
            [req.session.user.id, id, 'lihat']
        );

        res.render('petugas/detail', {
            data: rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal memuat detail pengajuan.');
    }
}

async function ubahPengajuan(req, res) {
    try {
        const id = req.params.id;

        if (!validasiId(id)) {
            return res.status(400).send('ID pengajuan tidak valid.');
        }

        const {
            status,
            pesan_siswa,
            catatan_internal
        } = req.body;

        if (
            typeof status !== 'string' ||
            !statusValid.includes(status)
        ) {
            return res.status(400).send('Status tidak valid.');
        }

        const pesan = teksOpsional(pesan_siswa);
        const catatan = teksOpsional(catatan_internal);

        if (pesan === undefined || catatan === undefined) {
            return res.status(400).send('Format input tidak valid.');
        }

        // Mengambil data pengajuan sebelumnya
        const [rows] = await db.execute(
            'SELECT id, user_id, status FROM pengajuan WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).send('Pengajuan tidak ditemukan.');
        }

        const pengajuan = rows[0];

        // Memperbarui data pengajuan
        await db.execute(
            `UPDATE pengajuan
             SET status = ?, pesan_siswa = ?, catatan_internal = ?
             WHERE id = ?`,
            [status, pesan, catatan, id]
        );

        // Membuat notifikasi jika status berubah
        if (pengajuan.status !== status) {
            await db.execute(
                `INSERT INTO notifikasi
                 (user_id, pengajuan_id, judul, pesan)
                 VALUES (?, ?, ?, ?)`,
                [
                    pengajuan.user_id,
                    id,
                    'Pembaruan Status Pengajuan',
                    pesan || `Status pengajuan kamu sekarang: ${status.replace(/_/g, ' ')}.`
                ]
            );
        }

        // Mencatat aktivitas petugas
        await db.execute(
            'INSERT INTO audit_log (user_id, pengajuan_id, aksi) VALUES (?, ?, ?)',
            [req.session.user.id, id, 'ubah']
        );

        res.redirect(`/petugas/pengajuan/${id}`);

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal mengubah pengajuan.');
    }
}

async function auditLog(req, res) {
    try {
        await db.execute(
            'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
            [req.session.user.id, 'lihat']
        );

        const [rows] = await db.execute(
            `SELECT audit_log.aksi, audit_log.waktu,
                    users.nama, pengajuan.id AS pengajuan_id
             FROM audit_log
             JOIN users ON audit_log.user_id = users.id
             LEFT JOIN pengajuan ON audit_log.pengajuan_id = pengajuan.id
             ORDER BY audit_log.waktu DESC`
        );

        res.render('petugas/audit', {
            dataAudit: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal memuat audit log.');
    }
}

// Ekspor dashboard ke PDF melalui fitur cetak browser
async function eksporPDF(req, res) {
    try {
        const [rows] = await db.execute(
            `SELECT status, COUNT(*) AS jumlah
             FROM pengajuan
             GROUP BY status`
        );

        const dataStatus = statusValid.map(status => {
            const ditemukan = rows.find(row => row.status === status);

            return {
                status,
                jumlah: ditemukan ? ditemukan.jumlah : 0
            };
        });

        await db.execute(
            'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
            [req.session.user.id, 'ekspor']
        );

        res.render('petugas/ekspor', {
            dataStatus
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal mengekspor laporan.');
    }
}

module.exports = {
    dashboard,
    daftarPengajuan,
    detailPengajuan,
    ubahPengajuan,
    auditLog,
    eksporPDF
};
