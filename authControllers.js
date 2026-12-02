
const db = require('../config/database');
const bcrypt = require('bcrypt');

// ================= LOGIN =================
async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.send('Username dan password wajib diisi.');
        }

        const [users] = await db.execute(
            'SELECT id, username, password, nama, kelas, role FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.send('Username atau password salah.');
        }

        const user = users[0];
        const cocok = await bcrypt.compare(password, user.password);

        if (!cocok) {
            return res.send('Username atau password salah.');
        }

        if (!['siswa', 'petugas'].includes(user.role)) {
            return res.status(403).send('Role pengguna tidak valid.');
        }

        req.session.regenerate(async (err) => {
            if (err) {
                console.error('SESSION ERROR:', err);
                return res.status(500).send('Gagal membuat session.');
            }

            req.session.user = {
                id: user.id,
                username: user.username,
                nama: user.nama,
                kelas: user.kelas,
                role: user.role
            };

            try {
                await db.execute(
                    'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
                    [user.id, 'login']
                );
            } catch (error) {
                console.error('AUDIT LOGIN ERROR:', error.sqlMessage || error.message);
                return res.status(500).send('Gagal mencatat aktivitas login.');
            }

            if (user.role === 'petugas') {
                return res.redirect('/petugas/dashboard');
            }

            return res.redirect('/siswa/dashboard');
        });

    } catch (error) {
        console.error('LOGIN ERROR:', error.sqlMessage || error.message);
        return res.status(500).send('Terjadi kesalahan pada server.');
    }
}

// ================= REGISTER =================
async function register(req, res) {
    try {
        const nama = (req.body.nama || '').trim();
        const kelas = (req.body.kelas || '').trim();
        const username = (req.body.username || '').trim();
        const password = req.body.password || '';

        if (!nama || !kelas || !username || !password) {
            return res.status(400).render('register', {
                error: 'Semua data wajib diisi.'
            });
        }

        if (nama.length > 100 || kelas.length > 30 || username.length > 50) {
            return res.status(400).render('register', {
                error: 'Ada data yang melebihi batas karakter.'
            });
        }

        if (password.length < 8) {
            return res.status(400).render('register', {
                error: 'Password minimal 8 karakter.'
            });
        }

        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).render('register', {
                error: 'Password terlalu panjang.'
            });
        }

        // Cek username
        const [users] = await db.execute(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );

        if (users.length > 0) {
            return res.status(409).render('register', {
                error: 'Username sudah digunakan.'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Simpan akun dengan role otomatis siswa
        await db.execute(
            `INSERT INTO users (username, password, nama, kelas, role)
             VALUES (?, ?, ?, ?, ?)`,
            [username, passwordHash, nama, kelas, 'siswa']
        );

        return res.redirect('/login');

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).render('register', {
                error: 'Username sudah digunakan.'
            });
        }

        console.error('REGISTER ERROR:', error.sqlMessage || error.message);
        return res.status(500).send('Terjadi kesalahan saat mendaftar.');
    }
}

// ================= LOGOUT =================
function logout(req, res) {
    req.session.destroy((err) => {
        if (err) {
            console.error('LOGOUT ERROR:', err);
            return res.status(500).send('Gagal logout.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
}

module.exports = {
    login,
    register,
    logout
};
