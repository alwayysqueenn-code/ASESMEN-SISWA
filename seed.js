const db = require('../config/database');
const bcrypt = require('bcrypt');

async function seed() {
    try {
        const akun = [
            {
                username: 'siswa1',
                password: 'siswa123',
                nama: 'Siswa Dummy 1',
                kelas: 'XI RPL C',
                role: 'siswa'
            },
            {
                username: 'siswa2',
                password: 'siswa123',
                nama: 'Siswa Dummy 2',
                kelas: 'XI RPL C',
                role: 'siswa'
            },
            {
                username: 'petugas1',
                password: 'petugas123',
                nama: 'Petugas Dummy',
                kelas: null,
                role: 'petugas'
            }
        ];

        for (const user of akun) {
            const hash = await bcrypt.hash(user.password, 10);

            await db.execute(
                `INSERT INTO users (username, password, nama, kelas, role)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                 password = VALUES(password),
                 nama = VALUES(nama),
                 kelas = VALUES(kelas),
                 role = VALUES(role)`,
                [
                    user.username,
                    hash,
                    user.nama,
                    user.kelas,
                    user.role
                ]
            );
        }

        console.log('Akun dummy berhasil dibuat!');

    } catch (error) {
        console.error('Gagal membuat akun:', error);
    } finally {
        await db.end();
    }
}

seed();